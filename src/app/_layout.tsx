import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { VisitsProvider } from '@/contexts/visits-context';

export default function RootLayout() {
  return (
    <VisitsProvider>
      <Stack initialRouteName="index" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="log-visit" />
      </Stack>
      <StatusBar style="dark" />
    </VisitsProvider>
  );
}
