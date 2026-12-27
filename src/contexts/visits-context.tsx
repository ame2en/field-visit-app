import { createContext, PropsWithChildren, useContext, useMemo, useState } from 'react';
import { Visit, VisitOutcome } from '@/types/visit';

type VisitsContextValue = {
  visits: Visit[];
  addVisit: (input: { shopName: string; outcome: VisitOutcome; note: string }) => void;
};

const VisitsContext = createContext<VisitsContextValue | null>(null);

export function VisitsProvider({ children }: PropsWithChildren) {
  const [visits, setVisits] = useState<Visit[]>([]);

  const value = useMemo(
    () => ({
      visits,
      addVisit: (input: { shopName: string; outcome: VisitOutcome; note: string }) => {
        setVisits((current) => [
          {
            ...input,
            id: String(Date.now()) + '-' + Math.random().toString(36).slice(2, 8),
            createdAt: new Date().toISOString(),
            syncStatus: 'pending' as const,
          },
          ...current,
        ]);
      },
    }),
    [visits],
  );

  return <VisitsContext.Provider value={value}>{children}</VisitsContext.Provider>;
}

export function useVisits() {
  const context = useContext(VisitsContext);
  if (!context) throw new Error('useVisits must be used inside VisitsProvider');
  return context;
}
