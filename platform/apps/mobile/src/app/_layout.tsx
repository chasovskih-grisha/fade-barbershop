import { Stack } from 'expo-router';
import { StatusBar } from 'react-native';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { tokens } from '@fade/design-tokens';

export default function RootLayout() {
  const bg = tokens.color.surface.base.value;
  const raised = tokens.color.surface.raised.value;
  const fg = tokens.color.text.primary.value;
  return (
    <ErrorBoundary>
      <StatusBar barStyle="light-content" backgroundColor={bg} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: raised },
          headerTintColor: fg,
          headerShadowVisible: false,
          headerTitleStyle: { fontWeight: '600' },
          contentStyle: { backgroundColor: bg },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Fade' }} />
        <Stack.Screen name="(client)/account/appointments" options={{ title: 'Мої візити' }} />
        <Stack.Screen name="(client)/account/devices" options={{ title: 'Пристрої' }} />
        <Stack.Screen name="(client)/account/profile" options={{ title: 'Профіль' }} />
        <Stack.Screen name="(client)/barber-schedule" options={{ title: 'Мій графік' }} />
      </Stack>
    </ErrorBoundary>
  );
}
