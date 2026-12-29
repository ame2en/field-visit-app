import { PropsWithChildren } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useVisits } from '@/contexts/visits-context';
import { strings } from '@/i18n';
import React from 'react';

export function VisitsGate({ children }: PropsWithChildren) {
  const { loadState, retryLoading } = useVisits();

  if (loadState === 'ready') return children;

  return (
    <SafeAreaView style={styles.screen}>
      {loadState === 'loading' ? (
        <>
          <ActivityIndicator />
          <Text>{strings.database.loading}</Text>
        </>
      ) : (
        <>
          <Text style={styles.errorText}>{strings.database.loadError}</Text>
          <Pressable style={styles.retryButton} accessibilityRole="button" onPress={retryLoading}>
            <Text style={styles.retryText}>{strings.database.retry}</Text>
          </Pressable>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center', padding: 24, gap: 12 },
  errorText: { color: '#B42318', fontSize: 16, textAlign: 'center' },
  retryButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 20, borderRadius: 8, backgroundColor: '#2673C9' },
  retryText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
});
