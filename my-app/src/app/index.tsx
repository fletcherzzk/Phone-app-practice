import { useKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ClockButton } from '@/components/clock-button';
import { TimerPanel } from '@/components/timer-panel';
import { useClock } from '@/state/clock-provider';
function AwakeWhilePlaying() { useKeepAwake('chess-clock', { suppressDeactivateWarnings: true }); return null; }
export default function ClockScreen() {
  const clock = useClock();
  const { game, control } = clock;
  if (clock.loading) return <View style={styles.loading}><ActivityIndicator color="#D5F58A" /><Text style={styles.message}>Loading your clocks…</Text></View>;
  const message = game.status === 'finished' ? `${game.activePlayer === 'white' ? 'White' : 'Black'} lost on time · Reset to play again` :
    game.status === 'paused' ? 'Paused · Resume when both players are ready' :
    game.status === 'running' ? `${game.activePlayer === 'white' ? 'White' : 'Black'} to move` :
    `${control.initialTime % 60 === 0 ? control.initialTime / 60 + ' min' : control.initialTime + ' sec'}  +  ${control.increment} sec / move`;
  return <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.safe}>
    {game.status === 'running' && <AwakeWhilePlaying />}
    {clock.storageError && <Text accessibilityRole="alert" style={styles.error}>{clock.storageError}</Text>}
    <View style={styles.clocks}>
      <TimerPanel player="black" game={game} onPress={() => clock.move('black')} />
      <View style={styles.controls}>
        <Text accessibilityLiveRegion="polite" style={styles.message}>{message}</Text>
        <View style={styles.buttons}>
          {game.status === 'ready' && <ClockButton label="Settings" onPress={() => router.push('/settings')} />}
          {game.status === 'ready' && <ClockButton label="Start" primary onPress={clock.start} disabled={clock.saving} />}
          {game.status === 'running' && <ClockButton label="Pause" primary onPress={clock.pause} />}
          {game.status === 'paused' && <ClockButton label="Resume" primary onPress={clock.resume} />}
          <ClockButton label="Reset" onPress={clock.reset} />
        </View>
      </View>
      <TimerPanel player="white" game={game} onPress={() => clock.move('white')} />
    </View>
  </SafeAreaView>;
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#171A16' },
  clocks: { flex: 1, paddingHorizontal: 10, paddingBottom: 8, width: '100%', maxWidth: 720, alignSelf: 'center' },
  controls: { paddingVertical: 8, gap: 6, alignItems: 'center' },
  buttons: { flexDirection: 'row', gap: 10, justifyContent: 'center', flexWrap: 'wrap' },
  message: { color: '#B5BAAD', fontSize: 11, textAlign: 'center', paddingHorizontal: 8 },
  error: { color: '#FFD0BF', padding: 12, fontSize: 12 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, backgroundColor: '#171A16' },
});
