import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { strings } from '@/i18n';
import { Visit } from '@/types/visit';
import React from 'react';

type Props = {
  visit: Visit | undefined;
  onClose: () => void;
};

export function VisitDetailsModal({ visit, onClose }: Props) {
  return (
    <Modal visible={Boolean(visit)} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel={strings.visits.close} />
        {visit && (
          <View style={styles.dialog} accessibilityViewIsModal>
            <Text style={styles.title}>{strings.visits.details}</Text>
            <ScrollView style={styles.body} contentContainerStyle={styles.fields}>
              {[
                [strings.visits.shopName, visit.shopName],
                [strings.visits.outcome, strings.visitForm.outcomes[visit.outcome]],
                [strings.visits.note, visit.note || strings.visits.noNote],
                [strings.visits.time, new Date(visit.createdAt).toLocaleString()],
                [strings.visits.status, strings.syncStatus[visit.syncStatus]],
                [strings.visits.id, visit.id],
              ].map(([label, value]) => (
                <View key={label} style={styles.field}>
                  <Text style={styles.label}>{label}</Text>
                  <Text selectable style={styles.value}>{value}</Text>
                </View>
              ))}
            </ScrollView>
            <Pressable style={styles.close} onPress={onClose} accessibilityRole="button">
              <Text style={styles.closeText}>{strings.visits.close}</Text>
            </Pressable>
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: 'rgba(20, 32, 46, 0.45)' },
  dialog: { maxHeight: '85%', backgroundColor: '#FFFFFF', borderRadius: 14, padding: 20, gap: 14 },
  title: { color: '#17212B', fontSize: 22, fontWeight: '700' },
  body: { flexGrow: 0 },
  fields: { gap: 14, paddingBottom: 4 },
  field: { gap: 3 },
  label: { color: '#546174', fontSize: 13, fontWeight: '600' },
  value: { color: '#17212B', fontSize: 16 },
  close: { minHeight: 46, borderRadius: 8, backgroundColor: '#2673C9', alignItems: 'center', justifyContent: 'center' },
  closeText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
});
