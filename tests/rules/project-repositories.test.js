// wawCode: the GitHub repositories of a project, the same for every member and on every device.
import { readFile } from 'node:fs/promises';
import test, { after, before, beforeEach } from 'node:test';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { arrayRemove, arrayUnion, doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';

const ORG = 'agentApps/waw-code/orgs/o1';
const OWN = 'agentApps/waw-code/users/ann/projects/p1';
const SHARED = `${ORG}/projects/p1`;
let env;
const as = (uid) => env.authenticatedContext(uid, { email: `${uid}@example.com`, email_verified: true, firebase: { sign_in_provider: 'google.com' } }).firestore();
const save = (uid, path, repositories) => updateDoc(doc(as(uid), path), { repositories, updatedAt: serverTimestamp() });

before(async () => {
	env = await initializeTestEnvironment({ projectId: 'demo-repositories', firestore: { rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8') } });
});
after(() => env.cleanup());
beforeEach(async () => {
	await env.clearFirestore();
	await env.withSecurityRulesDisabled(async (context) => {
		const db = context.firestore();
		await setDoc(doc(db, ORG), { name: 'Org', ownerUid: 'boss', ownerEmail: 'boss@example.com', members: ['boss@example.com', 'ann@example.com', 'bob@example.com'], createdAt: new Date() });
		// As they were saved before: without repositories.
		await setDoc(doc(db, OWN), { name: 'Mine', agentUrl: 'http://localhost', sessionIds: [], createdAt: new Date(), updatedAt: new Date() });
		await setDoc(doc(db, SHARED), { name: 'Shop', sessionIds: [], createdAt: new Date(), updatedAt: new Date() });
	});
});

test('the owner and every member add and remove repositories, nobody else does', async () => {
	for (const [uid, path] of [['ann', OWN], ['ann', SHARED], ['bob', SHARED], ['boss', SHARED]]) {
		await assertSucceeds(save(uid, path, arrayUnion(`WebArtWork/${uid}.work`, 'o/r_1-x')));
		await assertSucceeds(save(uid, path, arrayRemove(`WebArtWork/${uid}.work`)));
	}
	await assertSucceeds(getDoc(doc(as('bob'), SHARED)));
	for (const [uid, path] of [['bob', OWN], ['stranger', OWN], ['stranger', SHARED]]) await assertFails(save(uid, path, arrayUnion('o/r')));
});

test('a project still changes without repositories, and may have none', async () => {
	for (const path of [OWN, SHARED]) {
		await assertSucceeds(updateDoc(doc(as('ann'), path), { name: 'New name', updatedAt: serverTimestamp() }));
		await assertSucceeds(save('ann', path, []));
	}
});

test('a repository is an owner and a name, at most 100 of them', async () => {
	const many = (count) => Array.from({ length: count }, (_, index) => `owner/name-${index}`);
	for (const path of [OWN, SHARED]) {
		await assertSucceeds(save('ann', path, many(100)));
		for (const wrong of [many(101), ['name'], [''], ['o/r', ''], ['https://github.com/o/r'], ['o/r/issues'], ['o/r?x=1'], ['o/r,o/s'], ['o/r,o/s x'], [`o/${'x'.repeat(101)}`], [1], [{ name: 'o/r' }], 'o/r', null]) {
			await assertFails(save('ann', path, wrong));
		}
	}
});
