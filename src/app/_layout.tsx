import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { VisitsProvider } from '@/visits/visits-context';

export default function RootLayout() {
  return (
    <VisitsProvider>
      <Tabs
        initialRouteName="index"
        screenOptions={{
          headerShown: false,
          tabBarShowIcon: false,
          tabBarActiveTintColor: '#2673C9',
          tabBarInactiveTintColor: '#546174',
          tabBarStyle: { backgroundColor: '#FFFFFF' },
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Visits' }} />
        <Tabs.Screen name="log-visit" options={{ title: 'Log visit' }} />
      </Tabs>
      <StatusBar style="dark" />
    </VisitsProvider>
  );
}
