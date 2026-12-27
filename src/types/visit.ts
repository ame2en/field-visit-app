export const visitOutcomes = ['Interested', 'Not interested', 'Follow-up'] as const;

export type VisitOutcome = (typeof visitOutcomes)[number];

export type Visit = {
  id: string;
  shopName: string;
  outcome: VisitOutcome;
  note: string;
  createdAt: string;
  syncStatus: 'pending' | 'syncing' | 'synced' | 'failed';
};
