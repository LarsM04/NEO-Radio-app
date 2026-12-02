import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { kopbalk } from '../components/kopbalk';

// Hoofdlayout: de tabbalk plus de schermen die je vanuit een tab opent.
export default function RootLayout() {
  return (
    <>
      <Stack screenOptions={kopbalk}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="nieuws/[id]" options={{ title: 'Nieuwsbericht' }} />
        <Stack.Screen name="live/luisteren" options={{ title: 'Live luisteren' }} />
        {/* Beheer: scores invoeren langs het veld, alleen voor medewerkers */}
        <Stack.Screen name="beheer" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style="dark" />
    </>
  );
}
