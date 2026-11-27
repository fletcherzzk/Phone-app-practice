import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ClockProvider } from '@/state/clock-provider';
export { ErrorBoundary } from 'expo-router';
export default function RootLayout() {
  return <SafeAreaProvider><ClockProvider>
    <StatusBar style="light" />
    <Stack screenOptions={{ headerStyle: { backgroundColor: '#171A16' }, headerTintColor: '#F4F3ED',
      contentStyle: { backgroundColor: '#171A16' }, headerShadowVisible: false }}>
      <Stack.Screen name="index" options={{ title: 'Chess Clock' }} />
      <Stack.Screen name="settings" options={{ title: 'Time control', gestureEnabled: false }} />
    </Stack>
  </ClockProvider></SafeAreaProvider>;
}
