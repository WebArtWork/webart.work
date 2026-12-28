// wawCode: the GitHub organizations of an account or an organization, and the names of a project's sessions.
import { readFile } from 'node:fs/promises';
import test, { after, before, beforeEach } from 'node:test';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { arrayRemove, arrayUnion, deleteField, doc, FieldPath, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';

const ORG = 'agentApps/waw-code/orgs/o1';
const ANN = 'agentApps/waw-code/users/ann';
const OWN = `${ANN}/projects/p1`;
const SHARED = `${ORG}/projects/p1`;
let env;
const as = (uid) => env.authenticatedContext(uid, { email: `${uid}@example.com`, email_verified: true, firebase: { sign_in_provider: 'google.com' } }).firestore();
const profile = (uid, githubAccounts) => setDoc(doc(as(uid), ANN), { githubAccounts, updatedAt: serverTimestamp() }, { merge: true });
const organization = (uid, change) => updateDoc(doc(as(uid), ORG), { ...change, updatedAt: serverTimestamp() });
const name = (uid, path, id, value) => updateDoc(doc(as(uid), path), new FieldPath('sessionNames', id), value, 'updatedAt', serverTimestamp());

before(async () => {
	env = await initializeTestEnvironment({ projectId: 'demo-names', firestore: { rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8') } });
});
after(() => env.cleanup());
beforeEach(async () => {
	await env.clearFirestore();
	await env.withSecurityRulesDisabled(async (context) => {
		const db = context.firestore();
		await setDoc(doc(db, ORG), { name: 'Org', ownerUid: 'boss', ownerEmail: 'boss@example.com', members: ['boss@example.com', 'ann@example.com', 'bob@example.com'], createdAt: new Date() });
		await setDoc(doc(db, OWN), { name: 'Mine', agentUrl: 'http://localhost', sessionIds: ['s_1'], createdAt: new Date(), updatedAt: new Date() });
		await setDoc(doc(db, SHARED), { name: 'Shop', sessionIds: ['s_1'], createdAt: new Date(), updatedAt: new Date() });
	});
});

test('an account keeps its own GitHub organizations beside its settings', async () => {
	await assertSucceeds(profile('ann', arrayUnion('WebArtWork')));
	await assertSucceeds(setDoc(doc(as('ann'), ANN), { theme: 'dark', updatedAt: serverTimestamp() }, { merge: true }));
	await assertSucceeds(profile('ann', arrayRemove('WebArtWork')));
	await assertFails(profile('bob', arrayUnion('WebArtWork')));
});

test('every member changes the GitHub organizations of an organization, and nothing else in it', async () => {
	for (const uid of ['boss', 'ann', 'bob']) await assertSucceeds(organization(uid, { githubAccounts: arrayUnion(`Org-${uid}`) }));
	await assertFails(organization('stranger', { githubAccounts: arrayUnion('x') }));
	await assertFails(organization('ann', { githubAccounts: arrayUnion('x'), name: 'Mine now' }));
	await assertFails(organization('ann', { name: 'Mine now' }));
	await assertFails(organization('ann', { members: arrayUnion('eve@example.com') }));
	await assertSucceeds(organization('ann', { members: arrayRemove('ann@example.com') }));
});

test('a GitHub organization is a name, at most 50 of them', async () => {
	const many = (count) => Array.from({ length: count }, (_, index) => `name-${index}`);
	for (const save of [(list) => profile('ann', list), (list) => organization('ann', { githubAccounts: list })]) {
		await assertSucceeds(save(many(50)));
		await assertSucceeds(save([]));
		for (const wrong of [many(51), [''], ['a/b'], ['a,b'], ['a b'], ['x'.repeat(40)], [1], 'name', null]) await assertFails(save(wrong));
	}
});

test('the owner and every member name a session, one at a time', async () => {
	for (const [uid, path] of [['ann', OWN], ['ann', SHARED], ['bob', SHARED], ['boss', SHARED]]) {
		await assertSucceeds(name(uid, path, 's_1', `Named by ${uid}`));
		await assertSucceeds(name(uid, path, 's_2', 'Other'));
		await assertSucceeds(updateDoc(doc(as(uid), path), { sessionIds: arrayUnion('s_3'), updatedAt: serverTimestamp() }));
	}
	for (const [uid, path] of [['bob', OWN], ['stranger', SHARED]]) await assertFails(name(uid, path, 's_1', 'Mine'));
	await assertFails(updateDoc(doc(as('ann'), SHARED), { sessionNames: { s_1: 'a', s_2: 'b', s_3: 'c' }, updatedAt: serverTimestamp() }));
	await assertFails(updateDoc(doc(as('ann'), SHARED), { sessionNames: 'text', updatedAt: serverTimestamp() }));
	for (const wrong of [42, '', null, ['a'], { a: 'b' }, 'x'.repeat(121), 'two\nlines']) await assertFails(name('ann', SHARED, 's_1', wrong));
	await assertSucceeds(name('ann', SHARED, 's_1', 'Кошик: знижка, "2 + 1" '.padEnd(120, 'x')));
	// Not all the names at once either, by leaving the field out.
	await assertFails(updateDoc(doc(as('ann'), SHARED), { sessionNames: deleteField(), updatedAt: serverTimestamp() }));
	await assertSucceeds(name('ann', SHARED, 's_1', deleteField()));
});
