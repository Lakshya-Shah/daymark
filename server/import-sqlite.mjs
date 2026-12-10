import { openSqlite } from './database.mjs';

export async function importSqlite(store, file) {
  const source = openSqlite(file, { readOnly: true });
  try {
    source.exec('BEGIN');
    const accounts = source.prepare('SELECT id,email,display_name,password,role,guest,created_at FROM accounts').iterate();
    const workspace = source.prepare('SELECT account_id,resource,data,revision FROM workspace_data').iterate();
    const sessions = source.prepare('SELECT token_hash,account_id,expires FROM sessions WHERE expires>?').iterate(Date.now());
    await store.transaction(async (query) => {
      await query('LOCK TABLE daymark.accounts, daymark.workspace_data, daymark.sessions IN SHARE ROW EXCLUSIVE MODE');
      const { rowCount } = await query('SELECT id FROM daymark.accounts LIMIT 1');
      if (rowCount) {
        throw Object.assign(new Error(), { code: 'DESTINATION_NOT_EMPTY' });
      }
      for (const row of accounts) {
        await query('INSERT INTO daymark.accounts VALUES (?,?,?,?,?,?,?)', Object.values(row));
      }
      for (const row of workspace) {
        await query('INSERT INTO daymark.workspace_data VALUES (?,?,?,?)', Object.values(row));
      }
      for (const row of sessions) {
        await query('INSERT INTO daymark.sessions VALUES (?,?,?)', Object.values(row));
      }
    });
  } finally {
    source.close();
  }
}
