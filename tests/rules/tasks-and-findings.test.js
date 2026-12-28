// wawCode: the tasks of an issue and the review findings marked as wrong, in own projects and in those of an organization.
import { readFile } from 'node:fs/promises';
import test, { after, before, beforeEach } from 'node:test';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { collection, collectionGroup, deleteDoc, doc, getDoc, getDocs, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';

const ORG = 'agentApps/waw-code/orgs/o1';
const OWN = 'agentApps/waw-code/users/ann/projects/p1';
const SHARED = `${ORG}/projects/p1`;
let env;
const as = (uid, claims = {}) =>
	env.authenticatedContext(uid, { email: `${uid}@example.com`, email_verified: true, firebase: { sign_in_provider: 'google.com' }, ...claims }).firestore();
const worker = (extra = {}) => ({ id: 'machine:qwen', agent: 'wawCode', model: 'waw-llm-qwen:3.5-4b', device: 'PC', ...extra });
const task = (extra = {}) => ({ title: 'Add a test', text: 'For the cart', order: 1, state: 'open', worker: null, createdAt: serverTimestamp(), updatedAt: serverTimestamp(), ...extra });
const finding = (uid, extra = {}) => ({ worker: worker(), pullUrl: 'https://github.com/o/r/pull/1', path: 'src/cart.ts', line: 40, text: 'Missing import', reason: 'It is imported in line 2', byUid: uid, createdAt: serverTimestamp(), ...extra });

before(async () => {
	env = await initializeTestEnvironment({ projectId: 'demo-tasks', firestore: { rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8') } });
});
after(() => env.cleanup());
beforeEach(async () => {
	await env.clearFirestore();
	await env.withSecurityRulesDisabled(async (context) => {
		const db = context.firestore();
		await setDoc(doc(db, ORG), { name: 'Org', ownerUid: 'boss', ownerEmail: 'boss@example.com', members: ['boss@example.com', 'ann@example.com', 'bob@example.com'], createdAt: new Date() });
		for (const project of [OWN, SHARED]) {
			await setDoc(doc(db, `${project}/issues/i1/tasks/open`), task());
			await setDoc(doc(db, `${project}/issues/i1/tasks/started`), task({ state: 'working', worker: worker(), sessionId: 's1' }));
			await setDoc(doc(db, `${project}/findings/f1`), finding('bob'));
		}
	});
});

test('the owner of a project and the members of an organization write tasks, nobody else does', async () => {
	for (const [uid, project] of [['ann', OWN], ['ann', SHARED], ['bob', SHARED], ['boss', SHARED]]) {
		const path = `${project}/issues/i1/tasks/${uid}`;
		await assertSucceeds(setDoc(doc(as(uid), path), task()));
		await assertSucceeds(updateDoc(doc(as(uid), path), { state: 'working', worker: worker(), sessionId: 's1', updatedAt: serverTimestamp() }));
		await assertSucceeds(updateDoc(doc(as(uid), path), { state: 'review', pullUrl: 'https://github.com/o/r/pull/1', updatedAt: serverTimestamp() }));
		await assertSucceeds(getDocs(collection(as(uid), `${project}/issues/i1/tasks`)));
		// The pull request says whose work it is, so the task stays while it is linked.
		await assertFails(deleteDoc(doc(as(uid), path)));
		await assertSucceeds(updateDoc(doc(as(uid), path), { pullUrl: '', updatedAt: serverTimestamp() }));
		await assertSucceeds(deleteDoc(doc(as(uid), path)));
	}
	for (const [uid, project] of [['bob', OWN], ['stranger', OWN], ['stranger', SHARED]]) {
		await assertFails(setDoc(doc(as(uid), `${project}/issues/i1/tasks/new`), task()));
		await assertFails(getDoc(doc(as(uid), `${project}/issues/i1/tasks/open`)));
		await assertFails(updateDoc(doc(as(uid), `${project}/issues/i1/tasks/open`), { state: 'done', updatedAt: serverTimestamp() }));
		await assertFails(deleteDoc(doc(as(uid), `${project}/issues/i1/tasks/open`)));
	}
	await assertFails(setDoc(doc(as('ann', { email_verified: false }), `${SHARED}/issues/i1/tasks/new`), task()));
	await assertFails(getDocs(collectionGroup(as('ann'), 'tasks')));
});

test('a task has only its fields, in their sizes', async () => {
	const path = `${OWN}/issues/i1/tasks/new`;
	await assertSucceeds(setDoc(doc(as('ann'), path), task({ title: 'x'.repeat(200), text: 'x'.repeat(4000) })));
	await deleteDoc(doc(as('ann'), path));
	const wrong = [{ title: '' }, { title: 'x'.repeat(201) }, { text: 'x'.repeat(4001) }, { order: '1' }, { state: 'approved' }, { token: 'secret' }, { sessionId: 'x'.repeat(201) }, { pullUrl: 'x'.repeat(301) }, { createdAt: new Date(0) }, { updatedAt: new Date(0) }];
	const workers = [worker({ id: '' }), worker({ id: 'x'.repeat(201) }), worker({ model: 'x'.repeat(201) }), worker({ address: 'http://127.0.0.1' }), worker({ device: null }), { id: 'only' }, 'text'];
	for (const extra of [...wrong, ...workers.map((one) => ({ worker: one }))]) await assertFails(setDoc(doc(as('ann'), path), task(extra)));
});

test('who did a task does not change', async () => {
	for (const project of [OWN, SHARED]) {
		const started = doc(as('ann'), `${project}/issues/i1/tasks/started`);
		await assertSucceeds(updateDoc(started, { state: 'done', updatedAt: serverTimestamp() }));
		await assertFails(updateDoc(started, { worker: worker({ id: 'other' }), updatedAt: serverTimestamp() }));
		await assertFails(updateDoc(started, { worker: null, updatedAt: serverTimestamp() }));
		await assertFails(updateDoc(started, { createdAt: serverTimestamp(), updatedAt: serverTimestamp() }));
	}
});

test('a finding is written in the own name, never changed, and read by the members', async () => {
	for (const project of [OWN, SHARED]) {
		const path = `${project}/findings/new`;
		await assertSucceeds(setDoc(doc(as('ann'), path), finding('ann', { line: null })));
		await assertSucceeds(getDocs(collection(as('ann'), `${project}/findings`)));
		await assertFails(updateDoc(doc(as('ann'), path), { reason: 'Another one' }));
		await assertFails(setDoc(doc(as('ann'), path), finding('ann')));
		await assertSucceeds(deleteDoc(doc(as('ann'), path)));
		await assertFails(setDoc(doc(as('ann'), path), finding('bob')));
		await assertFails(setDoc(doc(as('stranger'), path), finding('stranger')));
		await assertFails(getDoc(doc(as('stranger'), `${project}/findings/f1`)));
		await assertFails(deleteDoc(doc(as('stranger'), `${project}/findings/f1`)));
	}
	await assertSucceeds(getDoc(doc(as('bob'), `${SHARED}/findings/f1`)));
	await assertFails(getDoc(doc(as('bob'), `${OWN}/findings/f1`)));
});

test('a linked device may say its model', async () => {
	const path = 'agentApps/waw-code/users/ann/devices/d1';
	const device = (extra) => ({ name: 'PC', platform: 'win32', agentName: 'Codex: Work', allowRemoteApprovals: false, lastSeen: serverTimestamp(), ...extra });
	await assertSucceeds(setDoc(doc(as('ann'), path), device({})));
	await assertSucceeds(setDoc(doc(as('ann'), path), device({ model: 'x'.repeat(200) })));
	for (const model of ['x'.repeat(201), 5]) await assertFails(setDoc(doc(as('ann'), path), device({ model })));
	await assertFails(setDoc(doc(as('bob'), path), device({ model: 'm' })));
});

test('a finding has only its fields, in their sizes', async () => {
	const path = `${OWN}/findings/new`;
	for (const extra of [{ text: '' }, { text: 'x'.repeat(2001) }, { reason: '' }, { reason: 'x'.repeat(1001) }, { line: '40' }, { path: 'x'.repeat(501) }, { pullUrl: '' }, { worker: null }, { worker: worker({ token: 'x' }) }, { title: 'x' }, { createdAt: new Date(0) }]) {
		await assertFails(setDoc(doc(as('ann'), path), finding('ann', extra)));
	}
	await assertSucceeds(setDoc(doc(as('ann'), path), finding('ann', { text: 'x'.repeat(2000), reason: 'x'.repeat(1000) })));
	const { line: _, ...withoutLine } = finding('ann');
	await assertSucceeds(setDoc(doc(as('ann'), `${OWN}/findings/other`), withoutLine));
});
