// wawCode: a message to a device names its project and the repositories of it.
import { readFile } from 'node:fs/promises';
import test, { after, before, beforeEach } from 'node:test';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';

const PROJECT = { id: 'p1', name: 'Shop', repositories: ['WebArtWork/shop.work', 'o/r_1-x'] };
let env;
let count = 0;
const send = (uid, data) =>
	setDoc(doc(env.authenticatedContext(uid, { email: `${uid}@example.com`, email_verified: true, firebase: { sign_in_provider: 'google.com' } }).firestore(), `agentApps/waw-code/users/ann/devices/d1/commands/c${count++}`), {
		type: 'message',
		status: 'pending',
		sessionId: 's_1',
		text: 'go',
		createdAt: serverTimestamp(),
		expireAt: new Date(),
		...data,
	});

before(async () => {
	env = await initializeTestEnvironment({ projectId: 'demo-message-project', firestore: { rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8') } });
});
after(() => env.cleanup());
beforeEach(() => env.clearFirestore());

test('a message may carry its project, and works without one', async () => {
	await assertSucceeds(send('ann', {}));
	await assertSucceeds(send('ann', { project: PROJECT }));
	await assertSucceeds(send('ann', { project: { ...PROJECT, name: '', repositories: [] } }));
	await assertFails(send('bob', { project: PROJECT }));
});

test('only a message has a project, with these fields and plain repositories', async () => {
	await assertFails(send('ann', { type: 'createSession', project: PROJECT }));
	for (const wrong of [
		null,
		'p1',
		{},
		{ id: 'p1', name: 'Shop' },
		{ ...PROJECT, token: 'x' },
		{ ...PROJECT, id: '' },
		{ ...PROJECT, id: 'x'.repeat(65) },
		{ ...PROJECT, name: 'x'.repeat(81) },
		{ ...PROJECT, repositories: ['https://github.com/o/r'] },
		{ ...PROJECT, repositories: ['o/r,--upload-pack=x'] },
		{ ...PROJECT, repositories: Array.from({ length: 101 }, (_, index) => `o/r${index}`) },
	]) {
		await assertFails(send('ann', { project: wrong }));
	}
});
