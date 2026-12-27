import { getVisitsToSync, updateVisitSyncStatus } from '@/database/visits';
import { SyncStatus } from '@/types/visit';
import { receiveVisit } from './local-visit-stub';

export type StatusChange = (id: string, status: SyncStatus) => void;

export async function syncPendingVisits(
  isAvailable: () => boolean,
  onStatusChange: StatusChange,
): Promise<boolean> {
  const visits = await getVisitsToSync();
  let hadFailures = false;

  async function changeStatus(id: string, status: SyncStatus) {
    await updateVisitSyncStatus(id, status);
    onStatusChange(id, status);
  }

  for (const visit of visits) {
    if (!isAvailable()) break;

    try {
      await changeStatus(visit.id, 'syncing');
      if (!isAvailable()) {
        await changeStatus(visit.id, 'pending');
        break;
      }
      await receiveVisit(visit);
      await changeStatus(visit.id, 'synced');
    } catch {
      hadFailures = true;
      await changeStatus(visit.id, 'failed');
    }
  }

  return hadFailures;
}
