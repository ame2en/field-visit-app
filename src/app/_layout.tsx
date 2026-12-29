import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { VisitsProvider } from '@/contexts/visits-context';
import React from 'react';

export const unstable_settings = { anchor: 'index' };

export default function RootLayout() {
  return (
    <VisitsProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="log-visit" />
      </Stack>
      <StatusBar style="dark" />
    </VisitsProvider>
  );
}
