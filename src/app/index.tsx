import { VisitsGate } from '@/components/visits-gate';
import { Link } from 'expo-router';
import { StyleSheet, Text, View, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useVisits } from '@/contexts/visits-context';
import { strings } from '@/i18n';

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
  const { visits, online, syncing, syncError, syncNow } = useVisits();
  const todayKey = localDayKey(new Date());
  const todayVisits = visits.filter((visit) => localDayKey(new Date(visit.createdAt)) === todayKey);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View>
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

        <View style={styles.syncBar}>
          <Text style={styles.syncMessage}>
            {!online ? strings.sync.offline : syncError ? strings.sync.error : strings.sync.online}
          </Text>
          <Pressable
            style={[styles.syncButton, (!online || syncing) && styles.syncButtonDisabled]}
            onPress={syncNow}
            disabled={!online || syncing}
            accessibilityRole="button"
            accessibilityState={{ disabled: !online || syncing, busy: syncing }}
          >
            <Text style={styles.syncButtonText}>{syncing ? strings.sync.syncing : strings.sync.now}</Text>
          </Pressable>
        </View>

        {todayVisits.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyMark}><Text style={styles.emptyPlus}>+</Text></View>
            <Text style={styles.emptyTitle}>{strings.visits.emptyTitle}</Text>
            <Text style={styles.emptyBody}>{strings.visits.emptyBody}</Text>
            <Link href="/log-visit" asChild>
              <Pressable style={styles.emptyButton} accessibilityRole="button">
                <Text style={styles.emptyButtonText}>{strings.visits.logFirstVisit}</Text>
              </Pressable>
            </Link>
          </View>
        ) : (
          <View style={styles.list}>
            {todayVisits.map((visit) => (
              <View key={visit.id} style={styles.visit}>
                <View style={styles.visitTop}>
                  <Text style={styles.shopName}>{visit.shopName}</Text>
                  <Text style={[styles.badge, badgeStyles[visit.syncStatus]]}>
                    {strings.syncStatus[visit.syncStatus]}
                  </Text>
                </View>
                <Text style={styles.outcome}>{visit.outcome} · {new Date(visit.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</Text>
                {visit.note ? <Text style={styles.note} numberOfLines={2}>{visit.note}</Text> : null}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  content: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 20, paddingBottom: 32 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 16 },
  eyebrow: { color: '#2673C9', fontSize: 12, fontWeight: '700', letterSpacing: 1.1, marginBottom: 8 },
  title: { color: '#17212B', fontSize: 29, fontWeight: '700', letterSpacing: -0.5 },
  subtitle: { color: '#667386', fontSize: 15, marginTop: 7 },
  addButton: { backgroundColor: '#2673C9', minHeight: 46, paddingHorizontal: 14, borderRadius: 9, flexDirection: 'row', alignItems: 'center', gap: 6 },
  plus: { color: '#FFFFFF', fontSize: 22, lineHeight: 24 },
  addText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  emptyState: { flex: 1, minHeight: 380, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20 },
  emptyMark: { width: 58, height: 58, borderRadius: 18, backgroundColor: '#EEF5FC', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  emptyPlus: { color: '#2673C9', fontSize: 34, fontWeight: '300', marginTop: -2 },
  emptyTitle: { color: '#17212B', fontSize: 21, fontWeight: '600' },
  emptyBody: { color: '#667386', fontSize: 15, textAlign: 'center', marginTop: 8, lineHeight: 22, maxWidth: 250 },
  emptyButton: { marginTop: 23, borderWidth: 1, borderColor: '#2673C9', borderRadius: 9, paddingHorizontal: 18, minHeight: 46, justifyContent: 'center' },
  emptyButtonText: { color: '#2673C9', fontSize: 15, fontWeight: '600' },
  list: { marginTop: 28, gap: 12 },
  visit: { padding: 16, borderWidth: 1, borderColor: '#E0E5EB', borderRadius: 10, gap: 7 },
  visitTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  shopName: { color: '#17212B', fontSize: 17, fontWeight: '600', flexShrink: 1 },
  syncBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 22 },
  syncMessage: { flex: 1, color: '#546174', fontSize: 14 },
  syncButton: { minHeight: 42, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 8, borderWidth: 1, borderColor: '#2673C9' },
  syncButtonDisabled: { opacity: 0.55 },
  syncButtonText: { color: '#2673C9', fontSize: 14, fontWeight: '600' },
  badge: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 12, fontSize: 12, fontWeight: '600' },
  outcome: { color: '#546174', fontSize: 14 },
  note: { color: '#667386', fontSize: 14, lineHeight: 20, marginTop: 2 },
});

const badgeStyles = StyleSheet.create({
  pending: { color: '#805B00', backgroundColor: '#FFF5D8' },
  syncing: { color: '#15599E', backgroundColor: '#EEF5FC' },
  synced: { color: '#17633D', backgroundColor: '#E6F6EC' },
  failed: { color: '#B42318', backgroundColor: '#FDECEC' },
});
