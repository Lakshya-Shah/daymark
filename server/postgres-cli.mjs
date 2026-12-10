import { resolve } from 'node:path';
import { createPostgresStore } from './database.mjs';
import { importSqlite } from './import-sqlite.mjs';

const command = process.argv[2];
if (!process.env.DAYMARK_POSTGRES_URL || !['check', 'import-sqlite'].includes(command)) {
  console.error('Set DAYMARK_POSTGRES_URL, then choose check or import-sqlite.');
  process.exitCode = 1;
} else {
  let store;
  try {
    store = createPostgresStore(process.env);
    if (command === 'import-sqlite') {
      await importSqlite(store, process.env.DAYMARK_DB || resolve('data/daymark.sqlite'));
      console.log('Imported the SQLite workspace into Postgres. The source database was read only.');
    } else {
      await store.query('SELECT 1 FROM daymark.accounts LIMIT 1');
      console.log('PostgreSQL connection and Daymark schema are ready.');
    }
  } catch (error) {
    console.error(error.code === 'DESTINATION_NOT_EMPTY'
      ? 'The destination already contains Daymark accounts. No data was imported.'
      : 'Daymark PostgreSQL command failed (' + (error.code || error.name) + '). Check the connection settings and permissions.');
    process.exitCode = 1;
  } finally {
    await store?.close();
  }
}
