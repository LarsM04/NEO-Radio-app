import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, Text } from 'react-native';

import { kleuren } from '../constants/kleuren';

// "‹ Terug" linksboven, zoals in het ontwerp (iPhone · 4). Werkt ook als je het scherm direct
// opent (bijvoorbeeld via een link in de browser): dan gaat hij naar Home.
function Terug() {
  return (
    <Pressable
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      accessibilityRole="button"
      hitSlop={12}
      style={{ flexDirection: 'row', alignItems: 'center' }}
    >
      <MaterialCommunityIcons name="chevron-left" size={28} color={kleuren.zwart} />
      <Text style={{ fontSize: 17, fontWeight: '600', color: kleuren.zwart }}>Terug</Text>
    </Pressable>
  );
}

// Hoofdlayout: de tabbalk plus de schermen die je vanuit een tab opent.
export default function RootLayout() {
  return (
    <>
      <Stack
        screenOptions={{
          headerTintColor: kleuren.zwart,
          headerTitleAlign: 'center',
          // Op iOS 26 is de kopbalk anders doorzichtig en schuift de pagina eronder.
          headerTransparent: false,
          headerStyle: { backgroundColor: kleuren.wit },
          headerLeft: () => <Terug />,
          // iOS 26 zet knoppen in de kopbalk in een glazen bolletje; het ontwerp heeft gewoon "‹ Terug".
          unstable_headerLeftItems: () => [{ type: 'custom', element: <Terug />, hidesSharedBackground: true }],
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="nieuws/[id]" options={{ title: 'Nieuwsbericht' }} />
        <Stack.Screen name="live/luisteren" options={{ title: 'Live luisteren' }} />
        <Stack.Screen name="live/kijken" options={{ title: 'Live kijken' }} />
        {/* Beheer: scores invoeren langs het veld, alleen voor medewerkers */}
        <Stack.Screen name="beheer" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style="dark" />
    </>
  );
}
