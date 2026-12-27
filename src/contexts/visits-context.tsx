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
import { Visit } from '@/types/visit';

type LoadState = 'loading' | 'ready' | 'error';

type VisitsContextValue = {
  visits: Visit[];
  loadState: LoadState;
  retryLoading: () => void;
  addVisit: (input: NewVisit) => Promise<void>;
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

  const addVisit = useCallback(async (input: NewVisit) => {
    const visit = await createVisit(input);
    setVisits((current) => [visit, ...current]);
  }, []);

  const value = useMemo(
    () => ({ visits, loadState, retryLoading, addVisit }),
    [visits, loadState, retryLoading, addVisit],
  );

  return <VisitsContext.Provider value={value}>{children}</VisitsContext.Provider>;
}

export function useVisits() {
  const context = useContext(VisitsContext);
  if (!context) throw new Error('useVisits must be used inside VisitsProvider');
  return context;
}
