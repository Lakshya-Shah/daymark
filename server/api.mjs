import { createHash, randomBytes, randomInt, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { appendFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { createStore } from './database.mjs';
import { createAuthDirectory } from './auth-directory.mjs';

const derive = promisify(scrypt);
const token = () => randomBytes(32).toString('base64url');
const digest = (value) => createHash('sha256').update(value).digest('hex');
const DAY = 86_400_000;
const COOKIE = 'daymark_session';
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const arrays = new Set(['habits','logs','journal','books','articles','paths','enrolled_paths','completed_lessons','notes','folders','saved_apps']);
const objects = new Set(['settings','reading_progress','moods']);
const validPassword = (value) => typeof value === 'string' && value.length >= 10 && value.length <= 128;
const fail = (status, message) => Object.assign(new Error(message), { status });
const profile = (row) => ({
  id: row.id, email: row.email ?? '', displayName: row.display_name, role: row.role,
  createdAt: row.created_at, isGuest: Boolean(row.guest),
});

async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${(await derive(password, salt, 64)).toString('hex')}`;
}

async function checkPassword(password, stored) {
  const [salt, hash] = (stored || '00000000000000000000000000000000:' + '0'.repeat(128)).split(':');
  const candidate = await derive(password, salt, 64);
  return timingSafeEqual(candidate, Buffer.from(hash, 'hex')) && Boolean(stored);
}

async function readJson(request) {
  if (!request.headers['content-type']?.startsWith('application/json')) throw fail(415, 'Send JSON for this request.');
  const chunks = [];
  let bytes = 0;
  for await (const chunk of request) {
    bytes += chunk.length;
    if (bytes > 2_000_000) throw fail(413, 'This change is too large to save.');
    chunks.push(chunk);
  }
  try {
    const body = JSON.parse(Buffer.concat(chunks).toString());
    if (body && !Array.isArray(body) && typeof body === 'object') return body;
  } catch { /* handled below */ }
  throw fail(400, 'The request contained invalid data.');
}

export function createApi({ development = false, store, ...env } = {}) {
  const db = store ?? createStore(env);
  const ensureIdentity = env.DAYMARK_POSTGRES_URL ? createAuthDirectory(env) : null;
  const query = db.query;
  const first = async (run, sql, values) => (await run(sql, values)).rows[0];

  const attempts = new Map();
  function rateLimit(req, group, max) {
    const now = Date.now();
    for (const [key, value] of attempts) if (value.until < now) attempts.delete(key);
    const key = `${req.socket.remoteAddress}:${group}`;
    const entry = attempts.get(key) ?? { until: now + 60_000, count: 0 };
    attempts.set(key, entry);
    if (++entry.count > max) throw fail(429, 'Too many attempts. Try again in a minute.');
  }

  function cookie(res, value, maxAge) {
    const secure = !development || env.DAYMARK_SECURE_COOKIE === 'true';
    res.setHeader('Set-Cookie', `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax${secure ? '; Secure' : ''}${maxAge === undefined ? '' : `; Max-Age=${maxAge}`}`);
  }
  async function workspace(row, run = query) {
    const { rows: resources } = await run('SELECT resource, CAST(data AS TEXT) AS data, revision FROM daymark.workspace_data WHERE account_id=?', [row.id]);
    return { user: profile(row), resources: Object.fromEntries(resources.map((item) => [item.resource, { value: JSON.parse(item.data), revision: item.revision }])) };
  }
  async function newSession(run, row, remember, previous) {
    const raw = token();
    const days = remember ? 30 : 1;
    if (previous) await run('DELETE FROM daymark.sessions WHERE token_hash=?', [previous]);
    await run('DELETE FROM daymark.sessions WHERE expires<?', [Date.now()]);
    await run('INSERT INTO daymark.sessions VALUES (?,?,?)', [digest(raw), row.id, Date.now() + days * DAY]);
    return { raw, maxAge: remember ? days * 86400 : undefined, workspace: await workspace(row, run) };
  }
  async function startSession(res, work) {
    const session = await db.transaction(work);
    cookie(res, session.raw, session.maxAge);
    return session.workspace;
  }
  async function sendMail(email, subject, text, message) {
    if (env.RESEND_API_KEY && env.DAYMARK_EMAIL_FROM) {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST', signal: AbortSignal.timeout(10_000),
        headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: env.DAYMARK_EMAIL_FROM, to: [email], subject, text }),
      });
      if (!response.ok) throw fail(503, 'Email could not be sent. Try again later.');
      return;
    }
    if (!development) throw fail(503, 'Email delivery is currently unavailable.');
    const outbox = resolve(env.DAYMARK_DEV_OUTBOX || 'data/recovery-mail.jsonl');
    await mkdir(dirname(outbox), { recursive: true });
    await appendFile(outbox, JSON.stringify({ email, ...message, sentAt: new Date().toISOString() }) + '\n', { mode: 0o600 });
  }
  const sendRecovery = (email, link) => sendMail(email, 'Reset your Daymark password',
    `This link expires in 30 minutes.\n${link}\n\nIf you didn’t request a reset, ignore this email.`, { link });

  async function route(req, res, path) {
    const method = req.method;
    if (method !== 'GET' && method !== 'HEAD') {
      const origin = req.headers.origin;
      if (origin && new URL(origin).host !== req.headers.host && origin !== env.DAYMARK_ORIGIN) throw fail(403, 'This request must come from Daymark.');
      if (req.headers['sec-fetch-site'] === 'cross-site') throw fail(403, 'This request must come from Daymark.');
    }
    const raw = req.headers.cookie?.split(';').map((part) => part.trim()).find((part) => part.startsWith(COOKIE + '='))?.split('=')[1];
    const hash = raw ? digest(raw) : '';
    if (path === '/api/health' && method === 'GET') {
      await query('SELECT 1');
      return { ok: true };
    }
    const row = raw && await first(query, 'SELECT a.* FROM daymark.accounts a JOIN daymark.sessions s ON s.account_id=a.id WHERE s.token_hash=? AND s.expires>?', [hash, Date.now()]);
    if (path === '/api/session' && method === 'GET') return row ? workspace(row) : { user: null, resources: {} };
    if (path === '/api/auth/guest' && method === 'POST') {
      if (row) return workspace(row);
      rateLimit(req, 'guest', 15);
      const guest = { id: randomUUID(), email: null, display_name: 'Guest', password: null, role: 'user', guest: 1, created_at: new Date().toISOString() };
      return startSession(res, async (run) => {
        await run('INSERT INTO daymark.accounts VALUES (?,?,?,?,?,?,?)', Object.values(guest));
        return newSession(run, guest, true, hash);
      });
    }
    if (path === '/api/auth/logout' && method === 'POST') {
      await query('DELETE FROM daymark.sessions WHERE token_hash=?', [hash]);
      cookie(res, '', 0);
      return {};
    }
    if (path === '/api/auth/signup/code' && method === 'POST') {
      rateLimit(req, 'signup-code', 6);
      const body = await readJson(req);
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      if (email.length > 254 || !emailPattern.test(email)) throw fail(400, 'Enter a valid email address.');
      const challenge = token();
      const code = String(randomInt(1_000_000)).padStart(6, '0');
      const now = Date.now();
      await query('DELETE FROM daymark.signup_codes WHERE expires<=?', [now]);
      const { rowCount } = await query(`INSERT INTO daymark.signup_codes(token_hash,email,code_hash,expires) VALUES (?,?,?,?)
        ON CONFLICT(email) DO UPDATE SET token_hash=excluded.token_hash,code_hash=excluded.code_hash,expires=excluded.expires,attempts=0
        WHERE daymark.signup_codes.expires<=?`, [digest(challenge), email, digest(challenge + code), now + 600_000, now + 540_000]);
      if (!rowCount) throw fail(429, 'Wait one minute before requesting another code.');
      try {
        await sendMail(email, 'Your Daymark verification code',
          `Your verification code is ${code}. It expires in 10 minutes.\n\nIf you didn’t request this code, ignore this email.`, { code });
      } catch (error) {
        await query('DELETE FROM daymark.signup_codes WHERE token_hash=?', [digest(challenge)]);
        throw error;
      }
      return { challenge };
    }
    if (path === '/api/auth/signup' && method === 'POST') {
      rateLimit(req, 'signup', 10);
      const body = await readJson(req);
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      if (!emailPattern.test(email) || email.length > 254 || !name || name.length > 80 || !validPassword(body.password)) throw fail(400, 'Enter a name, a valid email, and a password with 10–128 characters.');
      const transferGuest = body.transferGuest === true;
      if (transferGuest && !row?.guest) throw fail(409, 'Return to your guest workspace to keep its data.');
      if (typeof body.challenge !== 'string' || !/^[\w-]{43}$/.test(body.challenge) || typeof body.code !== 'string' || !/^\d{6}$/.test(body.code)) {
        throw fail(400, 'Enter the six-digit verification code.');
      }
      const challengeHash = digest(body.challenge);
      const codeHash = digest(body.challenge + body.code);
      const attempt = await first(query, `UPDATE daymark.signup_codes SET attempts=attempts+1
        WHERE token_hash=? AND email=? AND expires>? AND attempts<5 RETURNING code_hash`, [challengeHash, email, Date.now()]);
      if (attempt?.code_hash !== codeHash) throw fail(400, 'The code is incorrect or expired. Request a new code if needed.');
      const password = await hashPassword(body.password);
      const account = { id: transferGuest ? row.id : randomUUID(), email, display_name: name, password, role: 'user', guest: 0, created_at: transferGuest ? row.created_at : new Date().toISOString() };
      try {
        return await startSession(res, async (run) => {
          const consumed = await run('DELETE FROM daymark.signup_codes WHERE token_hash=? AND email=? AND code_hash=? AND expires>?', [challengeHash, email, codeHash, Date.now()]);
          if (!consumed.rowCount) throw fail(400, 'This code expired or was already used.');
          if (transferGuest) {
            const changed = await run('UPDATE daymark.accounts SET email=?,display_name=?,password=?,guest=0 WHERE id=? AND guest=1', [email, name, password, row.id]);
            if (!changed.rowCount) throw fail(409, 'Your guest workspace changed. Reload and try again.');
          } else {
            await run('INSERT INTO daymark.accounts VALUES (?,?,?,?,?,?,?)', Object.values(account));
          }
          const session = await newSession(run, account, body.remember === true, hash);
          if (ensureIdentity) await ensureIdentity(run, account, { verifiedEmail: true });
          return session;
        });
      } catch (error) {
        if (error.code === '23505' || error.errcode === 2067) throw fail(409, 'An account already uses this email.');
        throw error;
      }
    }
    if (path === '/api/auth/login' && method === 'POST') {
      rateLimit(req, 'login', 15);
      const body = await readJson(req);
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      if (!emailPattern.test(email) || !validPassword(body.password)) throw fail(401, 'Email or password is incorrect.');
      const account = await first(query, 'SELECT * FROM daymark.accounts WHERE email=?', [email]);
      if (!await checkPassword(body.password, account?.password)) throw fail(401, 'Email or password is incorrect.');
      return startSession(res, async (run) => {
        const matching = await run('UPDATE daymark.accounts SET password=password WHERE id=? AND password=?', [account.id, account.password]);
        if (!matching.rowCount) throw fail(401, 'Email or password is incorrect.');
        return newSession(run, account, body.remember === true, hash);
      });
    }
    if (path === '/api/auth/forgot' && method === 'POST') {
      rateLimit(req, 'forgot', 8);
      const body = await readJson(req);
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      if (!emailPattern.test(email)) throw fail(400, 'Enter a valid email address.');
      if (!development && (!env.RESEND_API_KEY || !env.DAYMARK_EMAIL_FROM || !env.DAYMARK_ORIGIN)) throw fail(503, 'Password recovery email is currently unavailable.');
      const account = await first(query, 'SELECT id FROM daymark.accounts WHERE email=?', [email]);
      if (account) {
        const reset = token();
        const origin = env.DAYMARK_ORIGIN || `http://${req.headers.host}`;
        const issued = await db.transaction(async (run) => {
          const matching = await run('UPDATE daymark.accounts SET email=email WHERE id=? AND email=?', [account.id, email]);
          if (!matching.rowCount) return false;
          await run('DELETE FROM daymark.recovery WHERE account_id=? OR expires<?', [account.id, Date.now()]);
          await run('INSERT INTO daymark.recovery VALUES (?,?,?)', [digest(reset), account.id, Date.now() + 30 * 60_000]);
          return true;
        });
        if (issued) await sendRecovery(email, new URL(`/reset-password#token=${reset}`, origin).href);
      }
      return { development: development && !(env.RESEND_API_KEY && env.DAYMARK_EMAIL_FROM) };
    }
    if (path === '/api/auth/reset' && method === 'POST') {
      rateLimit(req, 'reset', 12);
      const body = await readJson(req);
      if (!validPassword(body.password)) throw fail(400, 'Use 10–128 characters for your password.');
      if (typeof body.token !== 'string' || !/^[\w-]{43}$/.test(body.token)) throw fail(400, 'This reset link is invalid or expired.');
      const resetHash = digest(body.token);
      const password = await hashPassword(body.password);
      await db.transaction(async (run) => {
        const candidate = await first(run, 'SELECT account_id FROM daymark.recovery WHERE token_hash=? AND expires>?', [resetHash, Date.now()]);
        if (!candidate) throw fail(400, 'This reset link is invalid or expired.');
        // Lock the account before consuming the token, the same order used by password changes.
        await run('UPDATE daymark.accounts SET password=password WHERE id=?', [candidate.account_id]);
        const reset = await first(run, 'DELETE FROM daymark.recovery WHERE token_hash=? AND expires>? RETURNING account_id', [resetHash, Date.now()]);
        if (!reset) throw fail(400, 'This reset link is invalid or expired.');
        await run('UPDATE daymark.accounts SET password=? WHERE id=?', [password, reset.account_id]);
        await run('DELETE FROM daymark.sessions WHERE account_id=?', [reset.account_id]);
      });
      return {};
    }
    if (!row) throw fail(401, 'Sign in to open your workspace.');
    if (method !== 'GET' && req.headers['x-workspace-id'] !== row.id) throw fail(409, 'Your session changed. Reload before making changes.');
    if (path === '/api/account' && method === 'PATCH') {
      const body = await readJson(req);
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      if (!name || name.length > 80) throw fail(400, 'Enter a name with 1–80 characters.');
      await query('UPDATE daymark.accounts SET display_name=? WHERE id=?', [name, row.id]);
      return profile({ ...row, display_name: name });
    }
    if ((path === '/api/account/password' && method === 'POST') || (path === '/api/account' && method === 'DELETE')) {
      rateLimit(req, 'account', 10);
      const body = await readJson(req);
      if (!row.guest && (typeof body.current !== 'string' || !validPassword(body.current) || !await checkPassword(body.current, row.password))) throw fail(403, 'Your current password is incorrect.');
      if (method === 'DELETE') {
        const deleted = row.guest
          ? await query('DELETE FROM daymark.accounts WHERE id=? AND guest=1', [row.id])
          : await query('DELETE FROM daymark.accounts WHERE id=? AND password=?', [row.id, row.password]);
        if (!deleted.rowCount) throw fail(409, 'Your account changed. Reload and try again.');
        cookie(res, '', 0);
        return {};
      }
      if (row.guest || !validPassword(body.password)) throw fail(400, 'Use 10–128 characters for your new password.');
      const updated = await hashPassword(body.password);
      return startSession(res, async (run) => {
        const changed = await run('UPDATE daymark.accounts SET password=? WHERE id=? AND password=?', [updated, row.id, row.password]);
        if (!changed.rowCount) throw fail(409, 'Your password changed. Sign in again.');
        await run('DELETE FROM daymark.sessions WHERE account_id=?', [row.id]);
        await run('DELETE FROM daymark.recovery WHERE account_id=?', [row.id]);
        return newSession(run, row, false, hash);
      });
    }
    const resource = /^\/api\/workspace\/([a-z_]+)$/.exec(path)?.[1];
    const known = resource && (arrays.has(resource) || objects.has(resource) || resource === 'onboarded');
    if (known && method === 'GET') {
      const record = await first(query, 'SELECT CAST(data AS TEXT) AS data, revision FROM daymark.workspace_data WHERE account_id=? AND resource=?', [row.id, resource]);
      return record ? { value: JSON.parse(record.data), revision: record.revision } : { value: null, revision: 0 };
    }
    if (known && method === 'PUT') {
      if (['books', 'articles', 'paths'].includes(resource) && row.role !== 'admin') throw fail(403, 'Only curators can edit the library catalog.');
      const { value, revision } = await readJson(req);
      const valid = arrays.has(resource) ? Array.isArray(value) : objects.has(resource) ? value && typeof value === 'object' && !Array.isArray(value) : typeof value === 'boolean';
      if (!valid || !Number.isInteger(revision) || revision < 0 || revision >= 2_147_483_647) throw fail(400, 'Invalid workspace data.');
      const json = JSON.stringify(value);
      const result = revision === 0
        ? await query('INSERT INTO daymark.workspace_data(account_id,resource,data) VALUES (?,?,?) ON CONFLICT (account_id,resource) DO NOTHING', [row.id, resource, json])
        : await query('UPDATE daymark.workspace_data SET data=?, revision=revision+1 WHERE account_id=? AND resource=? AND revision=?', [json, row.id, resource, revision]);
      if (!result.rowCount) throw fail(409, 'This item changed in another tab. Reload to see the latest version.');
      return { revision: revision + 1 };
    }
    throw fail(404, 'This endpoint does not exist.');
  }
  return (req, res, next) => {
    const path = new URL(req.url, 'http://localhost').pathname;
    if (!path.startsWith('/api/')) return next();
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return route(req, res, path).then((value) => res.end(JSON.stringify(value))).catch((error) => {
      res.statusCode = error.status || 500;
      if (!error.status) console.error('Daymark API:', error.code || error.name);
      res.end(JSON.stringify({ error: error.status ? error.message : 'Daymark could not complete this request.' }));
    });
  };
}
