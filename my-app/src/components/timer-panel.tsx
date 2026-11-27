import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatTime, type GameState, type Player } from '@/lib/clock';
export function TimerPanel({ player, game, onPress }: { player: Player; game: GameState; onPress: () => void }) {
  const active = game.activePlayer === player;
  const running = active && game.status === 'running';
  const lost = active && game.status === 'finished';
  const black = player === 'black';
  const remaining = black ? game.blackRemaining : game.whiteRemaining;
  const label = black ? 'Black' : 'White';
  const status = lost ? 'LOST ON TIME' : game.status === 'finished' ? 'WINNER' : running ? 'YOUR TURN · TAP TO END MOVE' :
    game.status === 'paused' ? (active ? 'PAUSED · YOUR TURN' : 'PAUSED') : game.status === 'ready' ? 'READY TO PLAY' : 'WAITING';
  return <Pressable testID={`${player}-clock`} accessibilityRole="button"
    accessibilityLabel={`${label} clock, ${formatTime(remaining)}. ${status}`}
    accessibilityHint="Tap after completing your move to start your opponent’s clock."
    accessibilityState={{ disabled: !running }} disabled={!running} onPress={onPress}
    style={[styles.panel, black ? styles.black : styles.white, running && styles.active, lost && styles.lost]}>
    <View style={[styles.content, black && styles.rotated]}>
      <View style={styles.playerRow}><View style={[styles.piece, black ? styles.blackPiece : styles.whitePiece]} />
        <Text style={[styles.player, black && styles.light, running && styles.dark]}>{label.toUpperCase()}</Text>
        {running && <View style={styles.dot} />}</View>
      <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.35} maxFontSizeMultiplier={1.3}
        style={[styles.time, black && styles.light, running && styles.dark]}>{formatTime(remaining)}</Text>
      <Text style={[styles.status, black && styles.mutedLight, running && styles.dark]}>{status}</Text>
    </View>
  </Pressable>;
}
const styles = StyleSheet.create({
  panel: { flex: 1, borderRadius: 24, borderCurve: 'continuous', overflow: 'hidden', justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 12 },
  black: { backgroundColor: '#292C28' }, white: { backgroundColor: '#F4F3ED' },
  active: { backgroundColor: '#D5F58A' }, lost: { borderWidth: 3, borderColor: '#E4927F' },
  content: { alignItems: 'center', gap: 10 }, rotated: { transform: [{ rotate: '180deg' }] },
  playerRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  player: { fontSize: 13, letterSpacing: 3, fontWeight: '700', color: '#292C28' },
  piece: { width: 13, height: 13, borderRadius: 7, borderWidth: 1.5 },
  blackPiece: { backgroundColor: '#20231F', borderColor: '#9B9E95' }, whitePiece: { backgroundColor: '#FFFFFF', borderColor: '#92968B' },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#35461C' },
  time: { fontSize: 96, fontWeight: '600', fontVariant: ['tabular-nums'], letterSpacing: -4, color: '#20231F', alignSelf: 'stretch', textAlign: 'center' },
  status: { fontSize: 10, letterSpacing: 1.5, fontWeight: '600', color: '#64675F', textAlign: 'center' },
  light: { color: '#F4F3ED' }, mutedLight: { color: '#B5BAAD' }, dark: { color: '#202B12' },
});
