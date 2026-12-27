import { SyncStatus, Visit, VisitOutcome } from '@/types/visit';
import { getDatabase } from './database';

export type NewVisit = {
  shopName: string;
  outcome: VisitOutcome;
  note: string;
};

const SELECT_VISITS = `
  SELECT id, shop_name AS shopName, outcome, note,
    created_at AS createdAt, sync_status AS syncStatus
  FROM visits
`;

export async function getVisits(): Promise<Visit[]> {
  const db = await getDatabase();
  return db.getAllAsync<Visit>(SELECT_VISITS + ' ORDER BY created_at DESC, id DESC');
}

export async function getVisitsToSync(): Promise<Visit[]> {
  const db = await getDatabase();
  return db.getAllAsync<Visit>(
    SELECT_VISITS + " WHERE sync_status IN ('pending', 'failed', 'syncing') ORDER BY created_at ASC, id ASC",
  );
}

export async function updateVisitSyncStatus(id: string, status: SyncStatus): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('UPDATE visits SET sync_status = ? WHERE id = ?', status, id);
}

export async function createVisit(input: NewVisit): Promise<Visit> {
  const db = await getDatabase();
  const idRow = await db.getFirstAsync<{ id: string }>(
    'SELECT lower(hex(randomblob(16))) AS id',
  );
  if (!idRow) throw new Error('Could not create a visit ID.');

  const visit: Visit = {
    ...input,
    id: idRow.id,
    createdAt: new Date().toISOString(),
    syncStatus: 'pending',
  };

  await db.runAsync(
    `INSERT INTO visits (id, shop_name, outcome, note, created_at, sync_status)
     VALUES (?, ?, ?, ?, ?, ?)`,
    visit.id,
    visit.shopName,
    visit.outcome,
    visit.note,
    visit.createdAt,
    visit.syncStatus,
  );

  return visit;
}
