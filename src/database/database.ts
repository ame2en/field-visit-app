import { openDatabaseAsync, SQLiteDatabase } from 'expo-sqlite';

const DATABASE_NAME = 'field-visit-log.db';
const DATABASE_VERSION = 1;

let databasePromise: Promise<SQLiteDatabase> | undefined;

async function initializeDatabase(): Promise<SQLiteDatabase> {
  const db = await openDatabaseAsync(DATABASE_NAME);

  try {
    await db.execAsync('PRAGMA journal_mode = WAL');
    const result = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
    const version = result?.user_version ?? 0;

    if (version > DATABASE_VERSION) {
      throw new Error('The database version is newer than this app supports.');
    }

    if (version === 0) {
      await db.withTransactionAsync(async () => {
        await db.execAsync(`
          CREATE TABLE IF NOT EXISTS visits (
            id TEXT PRIMARY KEY NOT NULL,
            shop_name TEXT NOT NULL,
            outcome TEXT NOT NULL,
            note TEXT NOT NULL,
            created_at TEXT NOT NULL,
            sync_status TEXT NOT NULL DEFAULT 'pending'
          );
          PRAGMA user_version = 1;
        `);
      });
    }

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
