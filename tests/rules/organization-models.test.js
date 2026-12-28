// wawCode: members of an organization use the local models a member shares from a computer, and nothing more.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test, { after, before, beforeEach } from 'node:test';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { collection, deleteDoc, doc, getDoc, getDocs, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore';

const ORG = 'agentApps/waw-code/orgs/o1';
const DEVICE = `${ORG}/devices/host_d1`;
const later = () => new Date(Date.now() + 86_400_000);
let env;
const as = (uid, claims = {}) =>
	env.authenticatedContext(uid, { email: `${uid}@example.com`, email_verified: true, firebase: { sign_in_provider: 'google.com' }, ...claims }).firestore();
const device = (extra = {}) => ({ name: 'PC', agents: ['waw-llm-phi:4-mini'], ownerUid: 'host', ownerEmail: 'host@example.com', shareModels: true, sharedAt: new Date(), maxPrompt: 24000, updatedAt: serverTimestamp(), ...extra });
const command = (uid, extra) => ({ status: 'pending', uid, createdAt: serverTimestamp(), expireAt: later(), ...extra });
const create = (uid, extra) => command(uid, { type: 'createSession', model: 'waw-llm-phi:4-mini', ...extra });

before(async () => {
	env = await initializeTestEnvironment({ projectId: 'demo-rules', firestore: { rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8') } });
});
after(() => env.cleanup());
beforeEach(async () => {
	await env.clearFirestore();
	await env.withSecurityRulesDisabled(async (context) => {
		const db = context.firestore();
		await setDoc(doc(db, ORG), { name: 'Org', ownerUid: 'boss', ownerEmail: 'boss@example.com', members: ['boss@example.com', 'host@example.com', 'ann@example.com', 'bob@example.com'], createdAt: new Date(Date.now() - 60_000) });
		await setDoc(doc(db, DEVICE), device({ updatedAt: new Date() }));
		await setDoc(doc(db, `${DEVICE}/sessions/s1`), { uid: 'ann', title: 'Hi', updatedAt: new Date(), expireAt: later() });
		await setDoc(doc(db, `${DEVICE}/sessions/s1/log/e1`), { n: 1, kind: 'user', text: 'Hi', expireAt: later() });
		await setDoc(doc(db, `${DEVICE}/commands/c1`), { type: 'message', status: 'pending', uid: 'ann', sessionId: 's1', text: 'Hi', createdAt: new Date(), expireAt: later() });
	});
});

test('a member shares only their own computer', async () => {
	await assertSucceeds(setDoc(doc(as('host'), DEVICE), device()));
	await assertSucceeds(updateDoc(doc(as('host'), DEVICE), { name: 'PC 2', agents: [], maxPrompt: 24000, updatedAt: serverTimestamp() }));
	await assertFails(updateDoc(doc(as('host'), DEVICE), { sharedAt: later(), updatedAt: serverTimestamp() }));
	await assertFails(setDoc(doc(as('ann'), DEVICE), device()));
	await assertFails(setDoc(doc(as('ann'), `${ORG}/devices/host_d2`), device({ ownerUid: 'ann', ownerEmail: 'ann@example.com' })));
	await assertFails(updateDoc(doc(as('ann'), DEVICE), { shareModels: true, updatedAt: serverTimestamp() }));
});

test('a member starts a session and writes into it', async () => {
	await assertSucceeds(setDoc(doc(as('ann'), `${DEVICE}/commands/c2`), create('ann')));
	await assertSucceeds(setDoc(doc(as('ann'), `${DEVICE}/commands/c3`), command('ann', { type: 'message', sessionId: 's1', text: 'x'.repeat(24000) })));
	await assertSucceeds(setDoc(doc(as('ann'), `${DEVICE}/commands/c4`), command('ann', { type: 'cancel', sessionId: 's1' })));
	await assertFails(setDoc(doc(as('ann'), `${DEVICE}/commands/c5`), command('ann', { type: 'message', sessionId: 's1', text: 'x'.repeat(24001) })));
});

test('nobody writes for another person, into their session, or asks for more than a chat', async () => {
	await assertFails(setDoc(doc(as('bob'), `${DEVICE}/commands/c2`), create('ann')));
	await assertFails(setDoc(doc(as('bob'), `${DEVICE}/commands/c3`), command('bob', { type: 'message', sessionId: 's1', text: 'Hi' })));
	await assertFails(setDoc(doc(as('ann'), `${DEVICE}/commands/c4`), command('ann', { type: 'message', sessionId: 'none', text: 'Hi' })));
	await assertFails(setDoc(doc(as('ann'), `${DEVICE}/commands/c5`), command('ann', { type: 'approval', sessionId: 's1' })));
	await assertFails(setDoc(doc(as('ann'), `${DEVICE}/commands/c6`), create('ann', { decision: 'approve' })));
	await assertFails(setDoc(doc(as('ann'), `${DEVICE}/commands/c7`), command('ann', { type: 'createSession' })));
	await assertFails(setDoc(doc(as('ann'), `${DEVICE}/commands/c8`), create('ann', { model: 'llama3' })));
	await assertFails(setDoc(doc(as('ann'), `${DEVICE}/commands/c9`), create('ann', { sessionId: 's1' })));
	await assertFails(setDoc(doc(as('ann'), `${DEVICE}/commands/c10`), command('ann', { type: 'message', sessionId: 's1', text: 'Hi', model: 'waw-llm-phi:4-mini' })));
});

test('a computer that is only listed, or not shared any more, takes nothing', async () => {
	await updateDoc(doc(as('host'), DEVICE), { shareModels: false, updatedAt: serverTimestamp() });
	await assertFails(setDoc(doc(as('ann'), `${DEVICE}/commands/c2`), create('ann')));
	for (const path of ['commands/c1', 'sessions/s1', 'sessions/s1/log/e1']) await assertFails(getDoc(doc(as('ann'), `${DEVICE}/${path}`)));
	await deleteDoc(doc(as('host'), DEVICE));
	await assertFails(setDoc(doc(as('ann'), `${DEVICE}/commands/c3`), create('ann')));
	for (const path of ['commands/c1', 'sessions/s1', 'sessions/s1/log/e1']) await assertFails(getDoc(doc(as('ann'), `${DEVICE}/${path}`)));
});

test('sharing ends when its owner leaves, and does not pass to a new organization with the same id', async () => {
	const change = (data) => env.withSecurityRulesDisabled((context) => updateDoc(doc(context.firestore(), ORG), data));
	await change({ createdAt: new Date(Date.now() + 60_000) });
	await assertFails(setDoc(doc(as('ann'), `${DEVICE}/commands/c2`), create('ann')));
	await change({ createdAt: new Date(Date.now() - 60_000) });
	await assertSucceeds(setDoc(doc(as('ann'), `${DEVICE}/commands/c2`), create('ann')));
	await change({ members: ['boss@example.com', 'ann@example.com'] });
	await assertFails(setDoc(doc(as('ann'), `${DEVICE}/commands/c3`), create('ann')));
});

test('a conversation is read by its member and by the computer, not by the others', async () => {
	for (const uid of ['ann', 'host']) {
		await assertSucceeds(getDoc(doc(as(uid), `${DEVICE}/commands/c1`)));
		await assertSucceeds(getDoc(doc(as(uid), `${DEVICE}/sessions/s1`)));
		await assertSucceeds(getDocs(collection(as(uid), `${DEVICE}/sessions/s1/log`)));
	}
	for (const uid of ['bob', 'boss', 'stranger']) {
		await assertFails(getDoc(doc(as(uid), `${DEVICE}/commands/c1`)));
		await assertFails(getDoc(doc(as(uid), `${DEVICE}/sessions/s1`)));
		await assertFails(getDocs(collection(as(uid), `${DEVICE}/sessions/s1/log`)));
	}
	const own = await assertSucceeds(getDocs(query(collection(as('ann'), `${DEVICE}/sessions`), where('uid', '==', 'ann'))));
	assert.equal(own.size, 1);
	await assertFails(getDocs(collection(as('ann'), `${DEVICE}/sessions`)));
});

test('only the computer answers', async () => {
	const host = as('host');
	const waiting = await assertSucceeds(getDocs(query(collection(host, `${DEVICE}/commands`), where('status', 'in', ['pending', 'running']))));
	assert.equal(waiting.size, 1);
	await assertSucceeds(updateDoc(doc(host, `${DEVICE}/commands/c1`), { status: 'running' }));
	await assertSucceeds(setDoc(doc(host, `${DEVICE}/sessions/s2`), { uid: 'bob', updatedAt: serverTimestamp(), expireAt: later() }, { merge: true }));
	await assertSucceeds(setDoc(doc(host, `${DEVICE}/sessions/s2/log/e1`), { n: 1, kind: 'event', type: 'text', json: '{}', expireAt: later() }));
	await assertFails(setDoc(doc(host, `${DEVICE}/sessions/s1`), { uid: 'bob', updatedAt: serverTimestamp(), expireAt: later() }, { merge: true }));
	await assertFails(updateDoc(doc(as('ann'), `${DEVICE}/commands/c1`), { status: 'done' }));
	await assertFails(setDoc(doc(as('ann'), `${DEVICE}/sessions/s3`), { uid: 'ann', updatedAt: serverTimestamp(), expireAt: later() }));
	await assertFails(setDoc(doc(as('ann'), `${DEVICE}/sessions/s1/log/e2`), { n: 2, kind: 'event', expireAt: later() }));
});

test('strangers and people who left have no access', async () => {
	await assertFails(setDoc(doc(as('stranger'), `${DEVICE}/commands/c2`), create('stranger')));
	await assertFails(setDoc(doc(as('ann', { email_verified: false }), `${DEVICE}/commands/c3`), create('ann')));
	await env.withSecurityRulesDisabled((context) => updateDoc(doc(context.firestore(), ORG), { members: ['boss@example.com', 'bob@example.com'] }));
	await assertFails(setDoc(doc(as('ann'), `${DEVICE}/commands/c4`), create('ann')));
	await assertFails(getDoc(doc(as('ann'), `${DEVICE}/sessions/s1`)));
	await assertFails(getDoc(doc(as('host'), `${DEVICE}/commands/c1`)));
});

test('the own devices of an account stay closed to the organization', async () => {
	const path = 'agentApps/waw-code/users/host/devices/d1-claude';
	await env.withSecurityRulesDisabled((context) => setDoc(doc(context.firestore(), path), { name: 'PC', agentName: 'Claude: Main' }));
	await assertSucceeds(getDoc(doc(as('host'), path)));
	await assertFails(getDoc(doc(as('ann'), path)));
	await assertFails(setDoc(doc(as('ann'), `${path}/commands/c1`), { type: 'createSession', status: 'pending', createdAt: serverTimestamp(), expireAt: later() }));
});
