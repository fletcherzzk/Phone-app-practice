import { Pressable, StyleSheet, Text } from 'react-native';
export function ClockButton({ label, onPress, primary = false, disabled = false }: {
  label: string; onPress: () => void; primary?: boolean; disabled?: boolean;
}) {
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled}
    onPress={onPress} style={({ pressed }) => [styles.button, primary && styles.primary,
      pressed && styles.pressed, disabled && styles.disabled]}>
    <Text style={[styles.label, primary && styles.primaryLabel]}>{label}</Text>
  </Pressable>;
}
const styles = StyleSheet.create({
  button: { minHeight: 44, paddingHorizontal: 16, justifyContent: 'center', alignItems: 'center', borderRadius: 12, backgroundColor: '#30332F' },
  primary: { backgroundColor: '#D5F58A' }, label: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  primaryLabel: { color: '#18200F' }, pressed: { opacity: 0.7 }, disabled: { opacity: 0.4 },
});
