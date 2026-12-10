import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import pg from 'pg';

const sqliteMigration = new URL('./migrations/001_workspace.sql', import.meta.url);
const postgresMigration = new URL('./migrations/002_postgres_workspace.sql', import.meta.url);
const signupMigration = readFileSync(new URL('./migrations/003_signup_codes.sql', import.meta.url), 'utf8');

export function openSqlite(file, { readOnly = false } = {}) {
  if (file !== ':memory:' && !readOnly) mkdirSync(dirname(file), { recursive: true });
  const database = new DatabaseSync(file, { readOnly });
  if (readOnly) return database;
  database.exec('PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS migrations(version INTEGER PRIMARY KEY)');
  database.exec('BEGIN IMMEDIATE');
  try {
    if (!database.prepare('SELECT version FROM migrations WHERE version=1').get()) {
      database.exec(readFileSync(sqliteMigration, 'utf8'));
      database.exec('INSERT INTO migrations VALUES (1)');
    }
    if (!database.prepare('SELECT version FROM migrations WHERE version=2').get()) {
      database.exec(signupMigration.replaceAll('daymark.', 'main.'));
      database.exec('INSERT INTO migrations VALUES (2)');
    }
    database.exec('COMMIT');
  } catch (error) {
    database.exec('ROLLBACK');
    database.close();
    throw error;
  }
  return database;
}

function sqliteStore(file) {
  const database = openSqlite(file);
  let tail = Promise.resolve();
  const enqueue = (work) => {
    const next = tail.then(work);
    tail = next.catch(() => {});
    return next;
  };
  const query = (sql, values = []) => {
    const statement = database.prepare(sql.replaceAll('daymark.', 'main.'));
    if (statement.columns().length) {
      const rows = statement.all(...values);
      return { rows, rowCount: rows.length };
    }
    return { rows: [], rowCount: statement.run(...values).changes };
  };
  return {
    query: (sql, values) => enqueue(() => query(sql, values)),
    transaction: (work) => enqueue(async () => {
      database.exec('BEGIN IMMEDIATE');
      try {
        const result = await work(query);
        database.exec('COMMIT');
        return result;
      } catch (error) {
        database.exec('ROLLBACK');
        throw error;
      }
    }),
    close: () => enqueue(() => database.close()),
  };
}

export function createPostgresStore(env, { ssl = true, maxConnections = 5 } = {}) {
  const url = new URL(env.DAYMARK_POSTGRES_URL);
  if (!['postgres:', 'postgresql:'].includes(url.protocol)) throw new Error('Use a PostgreSQL connection string for DAYMARK_POSTGRES_URL.');
  // Configure verification explicitly so URI parameters cannot weaken TLS.
  for (const name of ['ssl', 'sslmode', 'sslcert', 'sslkey', 'sslrootcert', 'sslnegotiation']) url.searchParams.delete(name);
  const ca = ssl && (env.DAYMARK_POSTGRES_CA_PEM?.replaceAll('\\n', '\n') ||
    (env.DAYMARK_POSTGRES_CA_FILE ? readFileSync(env.DAYMARK_POSTGRES_CA_FILE, 'utf8') : undefined));
  const pool = new pg.Pool({
    connectionString: url.toString(),
    ssl: ssl ? {
      rejectUnauthorized: true,
      ...(ca && { ca }),
    } : false,
    max: maxConnections,
    connectionTimeoutMillis: 8000,
  });
  pool.on('error', (error) => console.error('Daymark PostgreSQL idle connection:', error.code || error.name));
  const sqlQuery = (connection) => (sql, values = []) => {
    let index = 0;
    return connection.query(sql.replaceAll('?', () => '$' + ++index), values);
  };
  async function transaction(work) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const result = await work(sqlQuery(client));
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK').catch(() => {});
      throw error;
    } finally {
      client.release();
    }
  }
  let ready;
  function migrate() {
    if (!ready) {
      ready = transaction(async (query) => {
        await query('SELECT pg_advisory_xact_lock(1371572431)');
        await query(`CREATE SCHEMA IF NOT EXISTS daymark;
          REVOKE ALL ON SCHEMA daymark FROM PUBLIC;
          CREATE TABLE IF NOT EXISTS daymark.migrations (version integer PRIMARY KEY)`);
        const { rowCount } = await query('SELECT version FROM daymark.migrations WHERE version=1');
        if (!rowCount) {
          await query(readFileSync(postgresMigration, 'utf8'));
          await query('INSERT INTO daymark.migrations VALUES (1)');
        }
        if (!(await query('SELECT version FROM daymark.migrations WHERE version=2')).rowCount) {
          await query(signupMigration);
          await query('ALTER TABLE daymark.signup_codes ENABLE ROW LEVEL SECURITY');
          await query('INSERT INTO daymark.migrations VALUES (2)');
        }
      }).catch((error) => {
        ready = undefined;
        throw error;
      });
    }
    return ready;
  }
  return {
    async query(sql, values) {
      await migrate();
      return sqlQuery(pool)(sql, values);
    },
    async transaction(work) {
      await migrate();
      return transaction(work);
    },
    close: () => pool.end(),
  };
}

export function createStore(env) {
  return env.DAYMARK_POSTGRES_URL
    ? createPostgresStore(env)
    : sqliteStore(env.DAYMARK_DB || resolve('data/daymark.sqlite'));
}
