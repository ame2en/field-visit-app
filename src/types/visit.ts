export const visitOutcomes = ['Interested', 'Not interested', 'Follow-up'] as const;

export type VisitOutcome = (typeof visitOutcomes)[number];
export type SyncStatus = 'pending' | 'syncing' | 'synced' | 'failed';

export type Visit = {
  id: string;
  shopName: string;
  outcome: VisitOutcome;
  note: string;
  createdAt: string;
  syncStatus: SyncStatus;
};
