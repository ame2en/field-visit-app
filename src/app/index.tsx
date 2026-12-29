import { Ionicons } from '@expo/vector-icons';
import { FlashList } from '@shopify/flash-list';
import { Link, useIsFocused } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NetworkStatusSheet } from '@/components/network-status-sheet';
import { VisitCard } from '@/components/visit-card';
import { VisitDetailsModal } from '@/components/visit-details-modal';
import { VisitsGate } from '@/components/visits-gate';
import { useVisits } from '@/contexts/visits-context';
import { strings } from '@/i18n';
import React from 'react';

function localDayKey(date: Date) {
  return String(date.getFullYear()) + '-' + date.getMonth() + '-' + date.getDate();
}

export default function VisitsScreen() {
  return (
    <VisitsGate>
      <VisitsScreenContent />
    </VisitsGate>
  );
}



function VisitsScreenContent() {
  const { visits, online, networkKnown, syncing, syncError, syncNow } = useVisits();
  const focused = useIsFocused();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sheetVisible, setSheetVisible] = useState(false);
  const attentionShown = useRef(false);
  const [todayKey, setTodayKey] = useState(() => localDayKey(new Date()));

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    function refreshDay() {
      clearTimeout(timer);
      const now = new Date();
      setTodayKey(localDayKey(now));
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timer = setTimeout(refreshDay, midnight.getTime() - now.getTime());
    }

    refreshDay();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refreshDay();
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, []);
  const todayVisits = useMemo(
    () => visits.filter((visit) => localDayKey(new Date(visit.createdAt)) === todayKey),
    [visits, todayKey],
  );
  const selectedVisit = visits.find((visit) => visit.id === selectedId);
  const pendingCount = visits.filter((visit) => visit.syncStatus !== 'synced').length;
  const hasFailed = visits.some((visit) => visit.syncStatus === 'failed');
  const hasPending = visits.some((visit) => visit.syncStatus === 'pending');
  const urgent = (networkKnown && !online) || syncError || hasFailed;
  const waiting = online && !syncing && hasPending;

  useEffect(() => {
    if (!focused) {
      setSheetVisible(false);
      setSelectedId(null);
      return;
    }
    if (selectedId) return;

    if (urgent) {
      if (!attentionShown.current) {
        attentionShown.current = true;
        setSheetVisible(true);
      }
      return;
    }

    if (waiting) {
      const timer = setTimeout(() => {
        if (!attentionShown.current) {
          attentionShown.current = true;
          setSheetVisible(true);
        }
      }, 3000);
      return () => clearTimeout(timer);
    }

    if (pendingCount === 0) attentionShown.current = false;
  }, [focused, selectedId, urgent, waiting, pendingCount]);

  function openNetworkSheet() {
    if (urgent || waiting) attentionShown.current = true;
    setSheetVisible(true);
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.heading}>
          <Text style={styles.eyebrow}>{strings.visits.appName}</Text>
          <Text style={styles.title}>{strings.visits.title}</Text>
          <Text style={styles.subtitle}>{strings.visits.count(todayVisits.length)}</Text>
        </View>
        <Link href="/log-visit" asChild>
          <Pressable style={styles.addButton} accessibilityRole="button">
            <Text style={styles.plus}>+</Text>
            <Text style={styles.addText}>{strings.visits.logVisit}</Text>
          </Pressable>
        </Link>
      </View>
      <FlashList
        data={todayVisits}
        keyExtractor={(visit) => visit.id}
        contentContainerStyle={styles.content}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={styles.emptyMark}><Text style={styles.emptyPlus}>+</Text></View>
            <Text style={styles.emptyTitle}>{strings.visits.emptyTitle}</Text>
            <Text style={styles.emptyBody}>{strings.visits.emptyBody}</Text>
            <Link href="/log-visit" asChild>
              <Pressable style={styles.emptyButton} accessibilityRole="button">
                <Text style={styles.emptyButtonText}>{strings.visits.logFirstVisit}</Text>
              </Pressable>
            </Link>

            <View style={styles.emptyText}>
              <Text>ameen</Text>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.cardSpacing}>
            <VisitCard visit={item} onPress={() => setSelectedId(item.id)} />
          </View>
        )}
      />

      <Pressable
        style={styles.networkButton}
        onPress={openNetworkSheet}
        accessibilityRole="button"
        accessibilityLabel={strings.sync.open}
      >
        <Ionicons name={online ? 'wifi-outline' : 'cloud-offline-outline'} size={26} color="#FFFFFF" />
      </Pressable>

      <VisitDetailsModal visit={selectedVisit} onClose={() => setSelectedId(null)} />
      <NetworkStatusSheet
        visible={sheetVisible}
        online={online}
        networkKnown={networkKnown}
        syncing={syncing}
        syncError={syncError || hasFailed}
        pendingCount={pendingCount}
        onClose={() => setSheetVisible(false)}
        onSync={syncNow}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#ebebeb' },
  content: { paddingHorizontal: 24, paddingBottom: 96 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, paddingHorizontal: 24, paddingTop: 20, marginBottom: 24 },
  heading: { flex: 1 },
  eyebrow: { color: '#2673C9', fontSize: 12, fontWeight: '700', letterSpacing: 1.1, marginBottom: 8 },
  title: { color: '#17212B', fontSize: 29, fontWeight: '700', letterSpacing: -0.5 },
  subtitle: { color: '#667386', fontSize: 15, marginTop: 7 },
  addButton: { backgroundColor: '#2673C9', minHeight: 46, paddingHorizontal: 14, borderRadius: 9, flexDirection: 'row', alignItems: 'center', gap: 6 },
  plus: { color: '#FFFFFF', fontSize: 22, lineHeight: 24 },
  addText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  cardSpacing: { marginBottom: 12 },
  emptyState: { minHeight: 300, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20 },
  emptyMark: { width: 58, height: 58, borderRadius: 18, backgroundColor: '#EEF5FC', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  emptyPlus: { color: '#2673C9', fontSize: 34, fontWeight: '300', marginTop: -2 },
  emptyTitle: { color: '#17212B', fontSize: 21, fontWeight: '600' },
  emptyBody: { color: '#667386', fontSize: 15, textAlign: 'center', marginTop: 8, lineHeight: 22, maxWidth: 250 },
  emptyButton: { marginTop: 23, borderWidth: 1, borderColor: '#2673C9', borderRadius: 9, paddingHorizontal: 18, minHeight: 46, justifyContent: 'center' },
  emptyButtonText: { color: '#2673C9', fontSize: 15, fontWeight: '600' },
  networkButton: { position: 'absolute', right: 20, bottom: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: '#2673C9', alignItems: 'center', justifyContent: 'center', elevation: 4 },
  emptyText: {marginTop: 30,}
});
