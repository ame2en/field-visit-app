import * as Network from 'expo-network';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { StatusChange, syncPendingVisits } from '@/sync/sync-visits';

const FIRST_RETRY_DELAY = 2_000;
const MAX_RETRY_DELAY = 60_000;

export function useVisitSync(enabled: boolean, onStatusChange: StatusChange) {
  const [online, setOnline] = useState(false);
  const [networkKnown, setNetworkKnown] = useState(false);
  const [foreground, setForeground] = useState(AppState.currentState !== 'background' && AppState.currentState !== 'inactive');
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState(false);
  const available = useRef(false);
  const mounted = useRef(true);
  const running = useRef(false);
  const requested = useRef(false);
  const retryDelay = useRef(FIRST_RETRY_DELAY);
  const retryTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const runSync = useCallback(async function runSync() {
    if (!available.current) return;
    if (running.current) {
      requested.current = true;
      return;
    }

    if (retryTimer.current !== undefined) clearTimeout(retryTimer.current);
    retryTimer.current = undefined;
    running.current = true;
    requested.current = false;
    if (mounted.current) setSyncing(true);

    let failed = false;
    try {
      failed = await syncPendingVisits(() => available.current, onStatusChange);
    } catch {
      failed = true;
    } finally {
      running.current = false;
      if (mounted.current) {
        setSyncing(false);
        setSyncError(failed);
      }
    }

    if (!available.current) return;
    if (requested.current) {
      void runSync();
    } else if (failed) {
      const delay = retryDelay.current;
      retryDelay.current = Math.min(delay * 2, MAX_RETRY_DELAY);
      retryTimer.current = setTimeout(() => void runSync(), delay);
    } else {
      retryDelay.current = FIRST_RETRY_DELAY;
    }
  }, [onStatusChange]);

  useEffect(() => {
    mounted.current = true;
    let active = true;
    let networkEventReceived = false;
    const updateNetwork = (state: Network.NetworkState) => {
      if (active) {
        setOnline(state.isConnected === true && state.isInternetReachable !== false);
        setNetworkKnown(true);
      }
    };
    const networkSubscription = Network.addNetworkStateListener((state) => {
      networkEventReceived = true;
      updateNetwork(state);
    });
    void Network.getNetworkStateAsync().then((state) => {
      if (!networkEventReceived) updateNetwork(state);
    }).catch(() => {
      if (active && !networkEventReceived) {
        setOnline(false);
        setNetworkKnown(true);
      }
    });
    const appSubscription = AppState.addEventListener('change', (state) => {
      if (active) setForeground(state === 'active');
    });

    return () => {
      active = false;
      mounted.current = false;
      networkSubscription.remove();
      appSubscription.remove();
    };
  }, []);

  useEffect(() => {
    available.current = enabled && online && foreground;
    if (available.current) void runSync();

    return () => {
      available.current = false;
      if (retryTimer.current !== undefined) clearTimeout(retryTimer.current);
      retryTimer.current = undefined;
    };
  }, [enabled, online, foreground, runSync]);

  const syncNow = useCallback(() => { void runSync(); }, [runSync]);
  return { online, networkKnown, syncing, syncError, syncNow };
}
