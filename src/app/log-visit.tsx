import { VisitsGate } from '@/components/visits-gate';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OutlinedInput } from '@/components/outlined-input';
import { useVisits } from '@/contexts/visits-context';
import { strings } from '@/i18n';
import { visitOutcomes, VisitOutcome } from '@/types/visit';
import React from 'react';

export default function LogVisitScreen() {
  return (
    <VisitsGate>
      <LogVisitScreenContent />
    </VisitsGate>
  );
}

function LogVisitScreenContent() {
  const { addVisit } = useVisits();
  const [shopName, setShopName] = useState('');
  const [outcome, setOutcome] = useState<VisitOutcome | null>(null);
  const [note, setNote] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string>();
  const savingRef = useRef(false);

  const nameError = submitted && !shopName.trim() ? strings.visitForm.shopNameError : undefined;
  const outcomeError = submitted && !outcome ? strings.visitForm.outcomeError : undefined;

  function goToVisits() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  }

  async function saveVisit() {
    setSubmitted(true);
    if (!shopName.trim() || !outcome || savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    setSaveError(undefined);
    try {
      await addVisit({ shopName: shopName.trim(), outcome, note: note.trim() });
      setShopName('');
      setOutcome(null);
      setNote('');
      setSubmitted(false);
      goToVisits();
    } catch {
      setSaveError(strings.visitForm.saveError);
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.topbar}>
          <Pressable
            style={styles.backButton}
            onPress={goToVisits}
            disabled={saving}
            accessibilityRole="button"
            accessibilityLabel={strings.visitForm.backLabel}
          >
            <Text style={styles.backIcon}>‹</Text>
          </Pressable>
          <Text style={styles.topbarTitle}>{strings.visitForm.header}</Text>
          <View style={styles.spacer} />
        </View>
        <View style={styles.intro}>
          <Text style={styles.title}>{strings.visitForm.title}</Text>
          <Text style={styles.subtitle}>{strings.visitForm.subtitle}</Text>
        </View>

        <View style={styles.form}>
          <OutlinedInput
            label={strings.visitForm.shopName}
            value={shopName}
            onChangeText={setShopName}
            error={nameError}
            autoCapitalize="words"
            returnKeyType="next"
          />

          <View style={styles.outcomeSection}>
            <Text style={styles.sectionLabel}>{strings.visitForm.outcome}</Text>
            <View style={styles.outcomeOptions}>
              {visitOutcomes.map((item) => {
                const selected = outcome === item;
                return (
                  <Pressable
                    key={item}
                    onPress={() => setOutcome(item)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    style={[styles.outcomeOption, selected && styles.outcomeSelected]}
                  >
                    <Text style={[styles.outcomeText, selected && styles.outcomeTextSelected]}>{strings.visitForm.outcomes[item]}</Text>
                  </Pressable>
                );
              })}
            </View>
            {outcomeError ? <Text style={styles.error}>{outcomeError}</Text> : null}
          </View>

          <OutlinedInput
            label={strings.visitForm.note}
            value={note}
            onChangeText={setNote}
            multiline
            maxLength={500}
          />
          <Text style={styles.hint}>{strings.visitForm.noteHint}</Text>
        </View>

        <View style={styles.footer}>
          {saveError ? <Text style={styles.error} accessibilityLiveRegion="polite">{saveError}</Text> : null}
          <Pressable
            style={[styles.saveButton, saving && styles.saveDisabled]}
            onPress={saveVisit}
            disabled={saving}
            accessibilityRole="button"
            accessibilityState={{ disabled: saving, busy: saving }}
          >
            <Text style={styles.saveText}>{saving ? strings.visitForm.saving : strings.visitForm.save}</Text>
          </Pressable>
          <Text style={styles.localHint}>{strings.visitForm.localHint}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  content: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 8, paddingBottom: 18 },
  topbar: { height: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backButton: { width: 42, height: 42, justifyContent: 'center' },
  backIcon: { fontSize: 36, lineHeight: 40, color: '#344154', marginTop: -4 },
  topbarTitle: { color: '#344154', fontSize: 15, fontWeight: '600' },
  spacer: { width: 42 },
  intro: { marginTop: 22, marginBottom: 28 },
  title: { color: '#17212B', fontSize: 29, fontWeight: '700', letterSpacing: -0.5 },
  subtitle: { color: '#667386', fontSize: 15, marginTop: 7 },
  form: { gap: 19 },
  outcomeSection: { gap: 10 },
  sectionLabel: { color: '#344154', fontSize: 14, fontWeight: '600' },
  outcomeOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  outcomeOption: { minHeight: 42, paddingHorizontal: 13, borderRadius: 8, borderWidth: 1, borderColor: '#C6CFDA', justifyContent: 'center', backgroundColor: '#FFFFFF' },
  outcomeSelected: { borderColor: '#2673C9', backgroundColor: '#EEF5FC' },
  outcomeText: { color: '#475569', fontSize: 14, fontWeight: '500' },
  outcomeTextSelected: { color: '#15599E', fontWeight: '600' },
  error: { color: '#B42318', fontSize: 13, marginLeft: 3 },
  hint: { color: '#748093', fontSize: 13, marginTop: -14, marginLeft: 3 },
  footer: { marginTop: 'auto', paddingTop: 34, gap: 10 },
  saveButton: { minHeight: 52, alignItems: 'center', justifyContent: 'center', backgroundColor: '#2673C9', borderRadius: 9 },
  saveDisabled: { opacity: 0.65 },
  saveText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  localHint: { color: '#748093', textAlign: 'center', fontSize: 13 },
});
