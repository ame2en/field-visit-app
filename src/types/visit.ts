export type VisitOutcome = 'Interested' | 'Not interested' | 'Follow-up';

export type Visit = {
  id: string;
  shopName: string;
  outcome: VisitOutcome;
  note: string;
  createdAt: string;
  syncStatus: 'pending' | 'syncing' | 'synced' | 'failed';
};
