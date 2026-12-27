import { getVisitsToSync, updateVisitSyncStatus } from '@/database/visits';
import { receiveVisit } from '@/sync/local-visit-stub';
import { syncPendingVisits } from '@/sync/sync-visits';
import { Visit } from '@/types/visit';

jest.mock('@/database/visits', () => ({
  getVisitsToSync: jest.fn(),
  updateVisitSyncStatus: jest.fn(),
}));
jest.mock('@/sync/local-visit-stub', () => ({ receiveVisit: jest.fn() }));

const visit: Visit = {
  id: 'visit-1',
  shopName: 'Corner Shop',
  outcome: 'Interested',
  note: 'Return on Friday',
  createdAt: '2026-01-05T10:00:00.000Z',
  syncStatus: 'pending',
};

beforeEach(() => {
  jest.mocked(getVisitsToSync).mockResolvedValue([visit]);
  jest.mocked(updateVisitSyncStatus).mockResolvedValue(undefined);
  jest.mocked(receiveVisit).mockResolvedValue(undefined);
});

test('marks a visit synced only after the receiver accepts it', async () => {
  const onStatusChange = jest.fn();
  const failed = await syncPendingVisits(() => true, onStatusChange);

  expect(failed).toBe(false);
  expect(updateVisitSyncStatus).toHaveBeenNthCalledWith(1, visit.id, 'syncing');
  expect(receiveVisit).toHaveBeenCalledWith(visit);
  expect(updateVisitSyncStatus).toHaveBeenNthCalledWith(2, visit.id, 'synced');
  expect(jest.mocked(receiveVisit).mock.invocationCallOrder[0]).toBeLessThan(
    jest.mocked(updateVisitSyncStatus).mock.invocationCallOrder[1],
  );
  expect(onStatusChange.mock.calls).toEqual([[visit.id, 'syncing'], [visit.id, 'synced']]);
});

test('keeps a failed visit eligible for a later retry', async () => {
  const onStatusChange = jest.fn();
  jest.mocked(receiveVisit).mockRejectedValueOnce(new Error('Receiver unavailable'));

  expect(await syncPendingVisits(() => true, onStatusChange)).toBe(true);
  expect(updateVisitSyncStatus).toHaveBeenLastCalledWith(visit.id, 'failed');

  jest.mocked(getVisitsToSync).mockResolvedValueOnce([{ ...visit, syncStatus: 'failed' }]);
  expect(await syncPendingVisits(() => true, onStatusChange)).toBe(false);
  expect(updateVisitSyncStatus).toHaveBeenLastCalledWith(visit.id, 'synced');
});

test('leaves visits pending when offline', async () => {
  const onStatusChange = jest.fn();
  expect(await syncPendingVisits(() => false, onStatusChange)).toBe(false);
  expect(receiveVisit).not.toHaveBeenCalled();
  expect(updateVisitSyncStatus).not.toHaveBeenCalled();
  expect(onStatusChange).not.toHaveBeenCalled();
});

test('returns a visit to pending if connectivity drops before receipt', async () => {
  const available = jest.fn().mockReturnValueOnce(true).mockReturnValue(false);
  await syncPendingVisits(available, jest.fn());

  expect(receiveVisit).not.toHaveBeenCalled();
  expect(updateVisitSyncStatus).toHaveBeenLastCalledWith(visit.id, 'pending');
});

test('continues syncing other visits after one receiver failure', async () => {
  const second = { ...visit, id: 'visit-2' };
  jest.mocked(getVisitsToSync).mockResolvedValue([visit, second]);
  jest.mocked(receiveVisit).mockRejectedValueOnce(new Error('Receiver unavailable'));

  expect(await syncPendingVisits(() => true, jest.fn())).toBe(true);
  expect(updateVisitSyncStatus).toHaveBeenCalledWith(visit.id, 'failed');
  expect(updateVisitSyncStatus).toHaveBeenLastCalledWith(second.id, 'synced');
});
