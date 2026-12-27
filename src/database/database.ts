import { openDatabaseAsync, SQLiteDatabase } from 'expo-sqlite';

const DATABASE_NAME = 'field-visit-log.db';
const DATABASE_VERSION = 4;

let databasePromise: Promise<SQLiteDatabase> | undefined;
let simulatedLoadFailure = false;

const CREATE_VISITS_TABLE = `
  CREATE TABLE IF NOT EXISTS visits (
    id TEXT PRIMARY KEY NOT NULL,
    shop_name TEXT NOT NULL,
    outcome TEXT NOT NULL,
    note TEXT NOT NULL,
    created_at TEXT NOT NULL,
    sync_status TEXT NOT NULL DEFAULT 'pending'
  );
`;

async function initializeDatabase(): Promise<SQLiteDatabase> {
  const db = await openDatabaseAsync(DATABASE_NAME);

  try {
    if (
      __DEV__ &&
      process.env.EXPO_PUBLIC_SIMULATE_DATABASE_LOAD_ERROR === '1' &&
      !simulatedLoadFailure
    ) {
      simulatedLoadFailure = true;
      throw new Error('Simulated SQLite load failure.');
    }

    await db.execAsync('PRAGMA journal_mode = WAL');
    const result = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
    const version = result?.user_version ?? 0;

    if (version > DATABASE_VERSION) {
      throw new Error('The database version is newer than this app supports.');
    }

    if (version === 0) {
      await db.withTransactionAsync(async () => {
        await db.execAsync(CREATE_VISITS_TABLE);
        await db.execAsync('PRAGMA user_version = 3');
      });
    }

    if (version === 1) {
      await db.execAsync('PRAGMA user_version = 3');
    }

    if (version === 2) {
      await db.withTransactionAsync(async () => {
        await db.execAsync('ALTER TABLE visits RENAME TO visits_legacy');
        await db.execAsync(CREATE_VISITS_TABLE);
        await db.execAsync(`
          INSERT INTO visits (id, shop_name, outcome, note, created_at, sync_status)
          SELECT id, shop_name, outcome, note, created_at, sync_status FROM visits_legacy;
          DROP TABLE visits_legacy;
          PRAGMA user_version = 3;
        `);
      });
    }

    if (version < 4) {
      await db.withTransactionAsync(async () => {
        await db.execAsync(`
          CREATE TABLE IF NOT EXISTS received_visits (
            id TEXT PRIMARY KEY NOT NULL,
            shop_name TEXT NOT NULL,
            outcome TEXT NOT NULL,
            note TEXT NOT NULL,
            created_at TEXT NOT NULL,
            received_at TEXT NOT NULL
          );
          PRAGMA user_version = 4;
        `);
      });
    }

    // An interrupted attempt can be retried after the app restarts.
    await db.runAsync(
      "UPDATE visits SET sync_status = 'pending' WHERE sync_status = 'syncing'",
    );

    return db;
  } catch (error) {
    await db.closeAsync();
    throw error;
  }
}

export function getDatabase(): Promise<SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = initializeDatabase().catch((error: unknown) => {
      databasePromise = undefined;
      throw error;
    });
  }
  return databasePromise;
}
