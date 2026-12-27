import { act, renderHook } from '@testing-library/react-native';
import * as Network from 'expo-network';
import { useVisitSync } from '@/hooks/use-visit-sync';
import { syncPendingVisits } from '@/sync/sync-visits';

jest.mock('expo-network', () => ({
  addNetworkStateListener: jest.fn(() => ({ remove: jest.fn() })),
  getNetworkStateAsync: jest.fn(),
}));
jest.mock('@/sync/sync-visits', () => ({ syncPendingVisits: jest.fn() }));

beforeEach(() => {
  jest.useFakeTimers({ doNotFake: ['setImmediate', 'clearImmediate', 'nextTick', 'queueMicrotask'] });
  jest.mocked(Network.getNetworkStateAsync).mockResolvedValue({
    isConnected: true,
    isInternetReachable: true,
  });
});

afterEach(() => {
  jest.useRealTimers();
});

test('retries failed sync with increasing delays', async () => {
  jest.mocked(syncPendingVisits)
    .mockResolvedValueOnce(true)
    .mockResolvedValueOnce(true)
    .mockResolvedValue(false);

  const onStatusChange = jest.fn();
  const screen = await renderHook(() => useVisitSync(true, onStatusChange));
  await act(async () => {});
  expect(syncPendingVisits).toHaveBeenCalledTimes(1);

  await act(async () => { jest.advanceTimersByTime(1999); });
  expect(syncPendingVisits).toHaveBeenCalledTimes(1);
  await act(async () => { jest.advanceTimersByTime(1); });
  expect(syncPendingVisits).toHaveBeenCalledTimes(2);
  await act(async () => { jest.advanceTimersByTime(4000); });
  expect(syncPendingVisits).toHaveBeenCalledTimes(3);
  expect(screen.result.current.syncError).toBe(false);
  await screen.unmount();
});

test('waits for connectivity and resumes when it returns', async () => {
  jest.mocked(Network.getNetworkStateAsync).mockResolvedValue({
    isConnected: false,
    isInternetReachable: false,
  });
  jest.mocked(syncPendingVisits).mockResolvedValue(false);

  const onStatusChange = jest.fn();
  const screen = await renderHook(() => useVisitSync(true, onStatusChange));
  await act(async () => {});
  expect(syncPendingVisits).not.toHaveBeenCalled();

  const onNetworkChange = jest.mocked(Network.addNetworkStateListener).mock.calls[0][0];
  await act(async () => {
    onNetworkChange({ isConnected: true, isInternetReachable: true });
  });
  expect(syncPendingVisits).toHaveBeenCalledTimes(1);
  expect(screen.result.current.online).toBe(true);
  await screen.unmount();
});
