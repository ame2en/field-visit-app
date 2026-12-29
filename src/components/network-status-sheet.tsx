import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { strings } from '@/i18n';

type Props = {
  visible: boolean;
  online: boolean;
  networkKnown: boolean;
  syncing: boolean;
  syncError: boolean;
  pendingCount: number;
  onClose: () => void;
  onSync: () => void;
};

export function NetworkStatusSheet({
  visible, online, networkKnown, syncing, syncError, pendingCount, onClose, onSync,
}: Props) {
  const status = !networkKnown
    ? strings.sync.checking
    : online ? strings.sync.connected : strings.sync.disconnected;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel={strings.visits.close} />
        <SafeAreaView edges={['bottom']} style={styles.sheet} accessibilityViewIsModal>
          <View style={styles.handle} />
          <Text style={styles.title}>{strings.sync.title}</Text>
          <View style={styles.status}>
            <Ionicons name={online ? 'wifi-outline' : 'cloud-offline-outline'} size={24} color={online ? '#17633D' : '#B42318'} />
            <Text style={styles.statusText}>{status}</Text>
          </View>
          <Text style={styles.body}>
            {syncError ? strings.sync.error : pendingCount ? strings.sync.pending(pendingCount) : strings.sync.upToDate}
          </Text>
          <Pressable
            style={[styles.button, (!online || syncing) && styles.disabled]}
            onPress={onSync}
            disabled={!online || syncing}
            accessibilityRole="button"
            accessibilityState={{ disabled: !online || syncing, busy: syncing }}
          >
            <Text style={styles.buttonText}>{syncing ? strings.sync.syncing : strings.sync.now}</Text>
          </Pressable>
          <Pressable style={styles.close} onPress={onClose} accessibilityRole="button">
            <Text style={styles.closeText}>{strings.visits.close}</Text>
          </Pressable>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'transparent' },
  sheet: { backgroundColor: '#ffffff', borderTopLeftRadius: 18, borderTopRightRadius: 18, paddingHorizontal: 24, paddingTop: 12, paddingBottom: 12, gap: 14 },
  handle: { width: 36, height: 4, borderRadius: 2, backgroundColor: '#C6CFDA', alignSelf: 'center', marginBottom: 4 },
  title: { color: '#17212B', fontSize: 22, fontWeight: '700' },
  status: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  statusText: { color: '#17212B', fontSize: 17, fontWeight: '600' },
  body: { color: '#546174', fontSize: 15, lineHeight: 22 },
  button: { backgroundColor: '#2673C9', minHeight: 48, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.55 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  close: { minHeight: 42, alignItems: 'center', justifyContent: 'center' },
  closeText: { color: '#2673C9', fontSize: 15, fontWeight: '600' },
});
