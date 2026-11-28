import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ClockButton } from '@/components/clock-button';
import { parseControl } from '@/lib/clock';
import { useClock } from '@/state/clock-provider';
export default function SettingsScreen() {
  const clock = useClock();
  if (clock.loading) return <ActivityIndicator style={{ flex: 1 }} color="#D5F58A" />;
  if (clock.game.status !== 'ready') return <View style={styles.locked}>
    <Text style={styles.title}>A game is in progress</Text>
    <Text style={styles.description}>Return to the clock and reset the game before changing its time control.</Text>
    <ClockButton label="Return to clock" onPress={() => router.dismissTo('/')} />
  </View>;
  return <TimeControlForm />;
}
function TimeControlForm() {
  const clock = useClock();
  const [minutes, setMinutes] = useState(String(Math.floor(clock.control.initialTime / 60)));
  const [seconds, setSeconds] = useState(String(clock.control.initialTime % 60));
  const [increment, setIncrement] = useState(String(clock.control.increment));
  const [error, setError] = useState<string | null>(null);
  async function save() {
    const next = parseControl(minutes, seconds, increment);
    if (!next) {
      setError('Enter whole numbers: total starting time 1 second–24 hours, seconds 0–59, and increment 0–600 seconds.');
      return;
    }
    setError(null);
    try { await clock.saveControl(next); router.dismissTo('/'); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not save settings. Please try again.'); }
  }
  return <KeyboardAvoidingView style={styles.page} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <ScrollView contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>MAKE EVERY SECOND COUNT</Text>
      <Text style={styles.title}>Your game. Your pace.</Text>
      <Text style={styles.description}>Set the same starting time for both players. White always moves first.</Text>
      <View style={styles.preview}><Text style={styles.previewTitle}>FISCHER TIME CONTROL</Text>
        <Text style={styles.previewText}>{minutes || '0'}:{(seconds || '0').padStart(2, '0')} <Text style={styles.plus}>+ {increment || '0'}s</Text></Text>
      </View>
      <Text style={styles.label}>Starting time</Text>
      <View style={styles.row}>
        <NumberField label="Minutes" value={minutes} onChange={setMinutes} disabled={clock.saving} />
        <NumberField label="Seconds" value={seconds} onChange={setSeconds} disabled={clock.saving} />
      </View>
      <Text style={styles.label}>Fischer increment</Text>
      <NumberField label="Seconds added per move" value={increment} onChange={setIncrement} disabled={clock.saving} />
      <Text style={styles.description}>Added to a player’s clock after each completed move. Set to 0 for no increment.</Text>
      {error && <Text selectable accessibilityRole="alert" style={styles.error}>{error}</Text>}
      <View style={styles.actions}>
        <ClockButton label={clock.saving ? 'Saving…' : 'Save & return to clock'} primary disabled={clock.saving} onPress={() => { void save(); }} />
        <ClockButton label="Cancel" disabled={clock.saving} onPress={() => router.dismissTo('/')} />
      </View>
      <Text style={styles.note}>Saved on this device. Always available offline.</Text>
    </ScrollView>
  </KeyboardAvoidingView>;
}
function NumberField({ label, value, onChange, disabled }: { label: string; value: string; onChange: (text: string) => void; disabled: boolean }) {
  return <View style={styles.field}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <TextInput accessibilityLabel={label} value={value} onChangeText={onChange} editable={!disabled}
      keyboardType="number-pad" inputMode="numeric" maxLength={5} selectTextOnFocus
      style={styles.input} selectionColor="#D5F58A" />
  </View>;
}
const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#171A16' },
  content: { padding: 24, paddingBottom: 48, gap: 16, maxWidth: 560, width: '100%', alignSelf: 'center' },
  eyebrow: { fontSize: 10, fontWeight: '700', letterSpacing: 2, color: '#D5F58A', marginTop: 16 },
  title: { fontSize: 30, fontWeight: '600', color: '#F4F3ED', letterSpacing: -0.8 },
  description: { color: '#B5BAAD', fontSize: 14, lineHeight: 22 },
  preview: { backgroundColor: '#292C28', borderRadius: 20, padding: 22, gap: 14, marginVertical: 8 },
  previewTitle: { fontSize: 10, color: '#B5BAAD', letterSpacing: 2 },
  previewText: { color: '#F4F3ED', fontSize: 38, fontWeight: '500', fontVariant: ['tabular-nums'] },
  plus: { color: '#D5F58A', fontSize: 24 },
  label: { fontSize: 16, fontWeight: '600', color: '#F4F3ED', marginTop: 8 },
  row: { flexDirection: 'row', gap: 12 },
  field: { flex: 1, gap: 8 }, fieldLabel: { fontSize: 12, color: '#B5BAAD' },
  input: { color: '#F4F3ED', fontSize: 24, fontVariant: ['tabular-nums'], padding: 16, borderWidth: 1, borderColor: '#555B50', borderRadius: 12, minHeight: 60, backgroundColor: '#22251F' },
  error: { color: '#FFD0BF', lineHeight: 22, fontSize: 14 },
  actions: { gap: 12, marginTop: 12 }, note: { fontSize: 12, color: '#A2A897', textAlign: 'center' },
  locked: { flex: 1, padding: 24, justifyContent: 'center', gap: 20 },
});
