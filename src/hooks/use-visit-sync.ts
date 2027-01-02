import * as Network from 'expo-network';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { StatusChange, syncPendingVisits } from '@/sync/sync-visits';

const FIRST_RETRY_DELAY = 2_000;
const MAX_RETRY_DELAY = 60_000;

export function useVisitSync(enabled: boolean, onStatusChange: StatusChange) {
  const [online, setOnline] = useState(false);
  const [networkKnown, setNetworkKnown] = useState(false);
  const [isForeground, setIsForeground] = useState(
    AppState.currentState !== 'background' && AppState.currentState !== 'inactive',
  );
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState(false);
  const canSyncRef = useRef(false);
  const isMountedRef = useRef(true);
  const isSyncRunningRef = useRef(false);
  const syncRequestedRef = useRef(false);
  const retryDelayRef = useRef(FIRST_RETRY_DELAY);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const runSync = useCallback(async function runSync() {
    if (!canSyncRef.current) return;
    // Run again afterward if another sync was requested while one is running.
    if (isSyncRunningRef.current) {
      syncRequestedRef.current = true;
      return;
    }

    if (retryTimerRef.current !== undefined) clearTimeout(retryTimerRef.current);
    retryTimerRef.current = undefined;
    isSyncRunningRef.current = true;
    syncRequestedRef.current = false;
    if (isMountedRef.current) setSyncing(true);

    let hadFailures = false;
    try {
      hadFailures = await syncPendingVisits(() => canSyncRef.current, onStatusChange);
    } catch {
      hadFailures = true;
    } finally {
      isSyncRunningRef.current = false;
      if (isMountedRef.current) {
        setSyncing(false);
        setSyncError(hadFailures);
      }
    }

    if (!canSyncRef.current) return;
    if (syncRequestedRef.current) {
      void runSync();
    } else if (hadFailures) {
      // Increase the delay after each failure, up to the maximum.
      const delay = retryDelayRef.current;
      retryDelayRef.current = Math.min(delay * 2, MAX_RETRY_DELAY);
      retryTimerRef.current = setTimeout(() => void runSync(), delay);
    } else {
      retryDelayRef.current = FIRST_RETRY_DELAY;
    }
  }, [onStatusChange]);

  useEffect(() => {
    isMountedRef.current = true;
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
    // A newer network event takes precedence over the initial snapshot.
    void Network.getNetworkStateAsync().then((state) => {
      if (!networkEventReceived) updateNetwork(state);
    }).catch(() => {
      if (active && !networkEventReceived) {
        setOnline(false);
        setNetworkKnown(true);
      }
    });
    const appSubscription = AppState.addEventListener('change', (state) => {
      if (active) setIsForeground(state === 'active');
    });

    return () => {
      active = false;
      isMountedRef.current = false;
      networkSubscription.remove();
      appSubscription.remove();
    };
  }, []);

  // Sync only after loading, while online and in the foreground.
  useEffect(() => {
    canSyncRef.current = enabled && online && isForeground;
    if (canSyncRef.current) void runSync();

    return () => {
      canSyncRef.current = false;
      if (retryTimerRef.current !== undefined) clearTimeout(retryTimerRef.current);
      retryTimerRef.current = undefined;
    };
  }, [enabled, online, isForeground, runSync]);

  const syncNow = useCallback(() => { void runSync(); }, [runSync]);
  return { online, networkKnown, syncing, syncError, syncNow };
}
