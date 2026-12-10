import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { createApi } from './api.mjs';

let running;
async function start() {
  if (running) return running;
  running = (async () => {
    const directory = await mkdtemp(join(tmpdir(), 'daymark-api-'));
    const outbox = join(directory, 'outbox.jsonl');
    const api = createApi({ development: true, DAYMARK_DB: ':memory:', DAYMARK_DEV_OUTBOX: outbox });
    const server = createServer((req, res) => api(req, res, () => res.writeHead(404).end()));
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(0, '127.0.0.1', resolve);
    });
    return { server, directory, outbox, origin: `http://127.0.0.1:${server.address().port}` };
  })();
  return running;
}

function client(origin) {
  let cookie = '';
  let account = '';
  return async (path, method = 'GET', body, options = {}) => {
    const response = await fetch(origin + '/api' + path, {
      method,
      headers: {
        ...(cookie ? { Cookie: cookie } : {}),
        ...(account ? { 'X-Workspace-Id': account } : {}),
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...options,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const header = response.headers.get('set-cookie');
    if (header) cookie = header.split(';')[0];
    const json = await response.json();
    if (json.user) account = json.user.id;
    return { status: response.status, json, header };
  };
}

test('Daymark account and workspace flows', async (t) => {
  const { server, directory, outbox, origin } = await start();
  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await rm(directory, { recursive: true });
  });
  const alice = client(origin);
  const bob = client(origin);
  const credentials = { name: 'Alice', email: 'alice@example.test', password: 'Sample-only!42', remember: true };
  async function verified(client, details) {
    const response = await client('/auth/signup/code', 'POST', { email: details.email });
    assert.equal(response.status, 200);
    assert.equal(response.json.code, undefined);
    const mail = (await readFile(outbox, 'utf8')).trim().split('\n').map(JSON.parse).at(-1);
    assert.equal(mail.email, details.email);
    return { ...details, challenge: response.json.challenge, code: mail.code };
  }
  await t.test('protects private routes and validates sign-up', async () => {
    assert.equal((await alice('/session')).json.user, null);
    assert.equal((await alice('/workspace/notes', 'PUT', { value: [], revision: 0 })).status, 401);
    assert.equal((await alice('/auth/signup', 'POST', { ...credentials, password: 'short' })).status, 400);
    assert.equal((await alice('/auth/signup', 'POST', credentials)).status, 400);
  });
  let guestId;
  await t.test('persists guest data and transfers it to the new account', async () => {
    const guest = await alice('/auth/guest', 'POST');
    guestId = guest.json.user.id;
    assert.ok(guest.json.user.isGuest);
    assert.match(guest.header, /HttpOnly; SameSite=Lax; Max-Age=/);
    assert.equal((await alice('/workspace/notes', 'PUT', { value: [{ title: 'Private note' }], revision: 0 })).json.revision, 1);
    const proof = await verified(alice, { ...credentials, transferGuest: true });
    assert.equal((await alice('/auth/signup', 'POST', { ...proof, code: proof.code === '000000' ? '000001' : '000000' })).status, 400);
    assert.equal((await alice('/auth/signup', 'POST', { ...proof, email: 'other@example.test' })).status, 400);
    const signup = await alice('/auth/signup', 'POST', proof);
    assert.equal(signup.json.user.isGuest, false);
    assert.equal(signup.json.user.id, guestId);
    assert.equal(signup.json.resources.notes.value[0].title, 'Private note');
    assert.equal((await bob('/auth/signup', 'POST', { ...proof, transferGuest: false })).status, 400);
  });
  await t.test('starts fresh even when signup begins in a guest workspace', async () => {
    const visitor = client(origin);
    const guest = await visitor('/auth/guest', 'POST');
    for (const resource of ['habits', 'logs', 'notes', 'journal']) {
      assert.equal((await visitor('/workspace/' + resource, 'PUT', { value: [{ sample: true }], revision: 0 })).status, 200);
    }
    const signup = await visitor('/auth/signup', 'POST', await verified(visitor, { ...credentials, email: 'fresh@example.test' }));
    assert.equal(signup.status, 200);
    assert.notEqual(signup.json.user.id, guest.json.user.id);
    assert.deepEqual(signup.json.resources, {});
    assert.deepEqual((await visitor('/session')).json.resources, {});
  });
  await t.test('isolates accounts and prevents stale writes', async () => {
    const signup = await bob('/auth/signup', 'POST', await verified(bob, { ...credentials, email: 'bob@example.test', remember: false }));
    assert.equal(signup.status, 200);
    assert.doesNotMatch(signup.header, /Max-Age/);
    assert.equal(signup.json.resources.notes, undefined);
    assert.equal((await bob('/workspace/notes', 'PUT', { value: [], revision: 0 }, { 'X-Workspace-Id': guestId })).status, 409);
    assert.equal((await alice('/workspace/notes', 'PUT', { value: [], revision: 0 })).status, 409);
    assert.equal((await alice('/workspace/settings', 'PUT', { value: { theme: 'light' }, revision: 0 })).status, 200);
    assert.equal((await alice('/session')).json.resources.settings.value.theme, 'light');
    assert.equal((await alice('/account', 'PATCH', { name: 'Alice Revised' })).json.displayName, 'Alice Revised');
    assert.equal((await bob('/workspace/notes', 'PUT', { value: [], revision: 0 }, { Origin: 'https://another.example' })).status, 403);
  });
  await t.test('enforces password checks, uses one-time recovery, and invalidates old sessions', async () => {
    const otherSession = client(origin);
    assert.equal((await otherSession('/auth/login', 'POST', { ...credentials, password: 'Wrong-pass!42' })).status, 401);
    assert.equal((await otherSession('/auth/login', 'POST', credentials)).status, 200);
    assert.equal((await alice('/auth/forgot', 'POST', { email: credentials.email })).json.development, true);
    const message = JSON.parse((await readFile(outbox, 'utf8')).trim().split('\n').at(-1));
    const token = new URLSearchParams(new URL(message.link).hash.slice(1)).get('token');
    const password = 'Updated-Only-42';
    assert.equal((await alice('/auth/reset', 'POST', { token, password })).status, 200);
    assert.equal((await alice('/auth/reset', 'POST', { token, password })).status, 400);
    assert.equal((await otherSession('/session')).json.user, null);
    assert.equal((await alice('/auth/login', 'POST', { ...credentials, password })).status, 200);
    assert.equal((await alice('/account/password', 'POST', { current: password, password: 'Next-Sample-42!' })).status, 200);
    assert.equal((await alice('/account', 'DELETE', { current: 'Wrong-pass!42' })).status, 403);
    assert.equal((await alice('/account', 'DELETE', { current: 'Next-Sample-42!' })).status, 200);
    assert.equal((await alice('/session')).json.user, null);
    assert.equal((await bob('/session')).json.user.email, 'bob@example.test');
    await bob('/auth/logout', 'POST');
    assert.equal((await bob('/session')).json.user, null);
  });
});
