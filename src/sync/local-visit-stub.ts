import { getDatabase } from '@/database/database';
import { Visit } from '@/types/visit';

// This local table stands in for a server and accepts each visit ID once.
export async function receiveVisit(visit: Visit): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT INTO received_visits (id, shop_name, outcome, note, created_at, received_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO NOTHING`,
    visit.id,
    visit.shopName,
    visit.outcome,
    visit.note,
    visit.createdAt,
    new Date().toISOString(),
  );
}
