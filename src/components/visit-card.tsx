import { Pressable, StyleSheet, Text, View } from 'react-native';
import { strings } from '@/i18n';
import { SyncStatus, Visit } from '@/types/visit';
import React from 'react';

type Props = {
  visit: Visit;
  onPress: () => void;
};

export function VisitCard({ visit, onPress }: Props) {
  const time = new Date(visit.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button"
    >
      <View style={styles.firstLine}>
        <Text style={styles.shopName} numberOfLines={1} ellipsizeMode="tail">{visit.shopName}</Text>
        <Text style={[styles.badge, badges[visit.syncStatus]]}>{strings.syncStatus[visit.syncStatus]}</Text>
      </View>
      <Text style={styles.meta} numberOfLines={1} ellipsizeMode="tail">
        {strings.visitForm.outcomes[visit.outcome]} · {time}
      </Text>
      <Text style={styles.note} numberOfLines={1} ellipsizeMode="tail">
        {visit.note || strings.visits.noNote}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 108,
    paddingHorizontal: 14,
    paddingVertical: 12,
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E0E5EB',
    borderRadius: 10,
    overflow: 'hidden',
  },
  pressed: { backgroundColor: '#F4F8FC' },
  firstLine: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  shopName: { flex: 1, color: '#17212B', fontSize: 17, fontWeight: '600' },
  badge: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 12, fontSize: 12, fontWeight: '600' },
  meta: { color: '#546174', fontSize: 14 },
  note: { color: '#667386', fontSize: 14 },
});

const badges = StyleSheet.create<Record<SyncStatus, { color: string; backgroundColor: string }>>({
  pending: { color: '#805B00', backgroundColor: '#FFF5D8' },
  syncing: { color: '#15599E', backgroundColor: '#EEF5FC' },
  synced: { color: '#17633D', backgroundColor: '#E6F6EC' },
  failed: { color: '#B42318', backgroundColor: '#FDECEC' },
});
