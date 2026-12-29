import React from 'react';
import {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { createVisit, getVisits, NewVisit } from '@/database/visits';
import { useVisitSync } from '@/hooks/use-visit-sync';
import { SyncStatus, Visit } from '@/types/visit';

type LoadState = 'loading' | 'ready' | 'error';

type VisitsContextValue = {
  visits: Visit[];
  loadState: LoadState;
  retryLoading: () => void;
  addVisit: (input: NewVisit) => Promise<void>;
  online: boolean;
  networkKnown: boolean;
  syncing: boolean;
  syncError: boolean;
  syncNow: () => void;
};

const VisitsContext = createContext<VisitsContextValue | null>(null);

export function VisitsProvider({ children }: PropsWithChildren) {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [loadState, setLoadState] = useState<LoadState>('loading');
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadVisits() {
      try {
        const savedVisits = await getVisits();
        if (active) {
          setVisits(savedVisits);
          setLoadState('ready');
        }
      } catch {
        if (active) setLoadState('error');
      }
    }

    void loadVisits();
    return () => { active = false; };
  }, [loadAttempt]);

  const retryLoading = useCallback(() => {
    setLoadState('loading');
    setLoadAttempt((attempt) => attempt + 1);
  }, []);

  const updateStatus = useCallback((id: string, syncStatus: SyncStatus) => {
    setVisits((current) => current.map((visit) => (
      visit.id === id ? { ...visit, syncStatus } : visit
    )));
  }, []);

  const { online, networkKnown, syncing, syncError, syncNow } = useVisitSync(loadState === 'ready', updateStatus);

  const addVisit = useCallback(async (input: NewVisit) => {
    const visit = await createVisit(input);
    setVisits((current) => [visit, ...current]);
    syncNow();
  }, [syncNow]);

  const value = useMemo(
    () => ({ visits, loadState, retryLoading, addVisit, online, networkKnown, syncing, syncError, syncNow }),
    [visits, loadState, retryLoading, addVisit, online, networkKnown, syncing, syncError, syncNow],
  );

  return <VisitsContext.Provider value={value}>{children}</VisitsContext.Provider>;
}

export function useVisits() {
  const context = useContext(VisitsContext);
  if (!context) throw new Error('useVisits must be used inside VisitsProvider');
  return context;
}
