import { getDatabase } from '@/database/database';
import { createVisit } from '@/database/visits';
import { receiveVisit } from '@/sync/local-visit-stub';
import type { SQLiteDatabase } from 'expo-sqlite';

jest.mock('@/database/database', () => ({ getDatabase: jest.fn() }));

const db = {
  getFirstAsync: jest.fn(),
  runAsync: jest.fn(),
};

beforeEach(() => {
  jest.mocked(getDatabase).mockResolvedValue(db as unknown as SQLiteDatabase);
  db.getFirstAsync.mockResolvedValue({ id: 'visit-1' });
  db.runAsync.mockResolvedValue({ changes: 1 });
});

test('saves a new visit as pending before returning it', async () => {
  const input = { shopName: 'Corner Shop', outcome: 'Interested' as const, note: 'Friday' };
  const visit = await createVisit(input);

  expect(visit).toMatchObject({ ...input, id: 'visit-1', syncStatus: 'pending' });
  expect(db.runAsync).toHaveBeenCalledWith(
    expect.stringContaining('INSERT INTO visits'),
    visit.id, input.shopName, input.outcome, input.note, visit.createdAt, 'pending',
  );
});

test('propagates a failed local save', async () => {
  db.runAsync.mockRejectedValueOnce(new Error('Disk full'));
  await expect(createVisit({ shopName: 'Corner Shop', outcome: 'Follow-up', note: '' }))
    .rejects.toThrow('Disk full');
});

test('the local receiver ignores a duplicate visit ID', async () => {
  const visit = await createVisit({ shopName: 'Corner Shop', outcome: 'Interested', note: '' });
  await receiveVisit(visit);
  await receiveVisit(visit);

  const receiptCalls = db.runAsync.mock.calls.slice(1);
  expect(receiptCalls).toHaveLength(2);
  for (const [sql, id] of receiptCalls) {
    expect(sql).toContain('ON CONFLICT(id) DO NOTHING');
    expect(id).toBe(visit.id);
  }
});
