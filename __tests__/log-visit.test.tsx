import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import LogVisitScreen from '@/app/log-visit';
import { useVisits } from '@/contexts/visits-context';
import { strings } from '@/i18n';

jest.mock('expo-router', () => ({
  router: { canGoBack: jest.fn(() => true), back: jest.fn(), replace: jest.fn() },
}));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: require('react-native').View,
}));
jest.mock('@/components/visits-gate', () => ({
  VisitsGate: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock('@/contexts/visits-context', () => ({ useVisits: jest.fn() }));

const addVisit = jest.fn();

beforeEach(() => {
  addVisit.mockResolvedValue(undefined);
  jest.mocked(useVisits).mockReturnValue({
    visits: [],
    loadState: 'ready',
    retryLoading: jest.fn(),
    addVisit,
    online: true,
    networkKnown: true,
    syncing: false,
    syncError: false,
    syncNow: jest.fn(),
  });
});

test('requires a shop name and outcome', async () => {
  const screen = await render(<LogVisitScreen />);
  await fireEvent.press(screen.getByRole('button', { name: strings.visitForm.save }));

  expect(screen.getByText(strings.visitForm.shopNameError)).toBeTruthy();
  expect(screen.getByText(strings.visitForm.outcomeError)).toBeTruthy();
  expect(addVisit).not.toHaveBeenCalled();
});

test('saves trimmed details and returns after the save succeeds', async () => {
  const screen = await render(<LogVisitScreen />);
  await fireEvent.changeText(screen.getByLabelText(strings.visitForm.shopName), '  Corner Shop  ');
  await fireEvent.press(screen.getByRole('radio', { name: strings.visitForm.outcomes.Interested }));
  await fireEvent.changeText(screen.getByLabelText(strings.visitForm.note), '  Friday  ');
  await fireEvent.press(screen.getByRole('button', { name: strings.visitForm.save }));

  await waitFor(() => {
    expect(addVisit).toHaveBeenCalledWith({
      shopName: 'Corner Shop', outcome: 'Interested', note: 'Friday',
    });
    expect(router.back).toHaveBeenCalledTimes(1);
  });
});

test('keeps the form open when saving fails so the agent can retry', async () => {
  addVisit.mockRejectedValueOnce(new Error('Disk full'));
  const screen = await render(<LogVisitScreen />);
  await fireEvent.changeText(screen.getByLabelText(strings.visitForm.shopName), 'Corner Shop');
  await fireEvent.press(screen.getByRole('radio', { name: strings.visitForm.outcomes['Follow-up'] }));
  await fireEvent.press(screen.getByRole('button', { name: strings.visitForm.save }));

  expect(await screen.findByText(strings.visitForm.saveError)).toBeTruthy();
  expect(router.back).not.toHaveBeenCalled();
  expect(screen.getByDisplayValue('Corner Shop')).toBeTruthy();

  await fireEvent.press(screen.getByRole('button', { name: strings.visitForm.save }));
  await waitFor(() => expect(router.back).toHaveBeenCalledTimes(1));
});
