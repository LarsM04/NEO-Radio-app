// De kopbalk bovenin losse schermen (Nieuwsbericht, Live luisteren, Live kijken), zoals in het
// ontwerp (iPhone · 4). Gebruikt door elke Stack, zodat de kopbalk overal hetzelfde is.
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';
import { Pressable, Text } from 'react-native';

import { kleuren } from '../constants/kleuren';

// "‹ Terug" linksboven. Werkt ook als je het scherm direct opent (bijvoorbeeld via een link in
// de browser): dan gaat hij naar Home.
function Terug() {
  return (
    <Pressable
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      accessibilityRole="button"
      hitSlop={12}
      style={{ flexDirection: 'row', alignItems: 'center', minHeight: 48, paddingRight: 12 }}
    >
      <MaterialCommunityIcons name="chevron-left" size={34} color={kleuren.zwart} />
      <Text style={{ fontSize: 19, fontWeight: '700', color: kleuren.zwart }}>Terug</Text>
    </Pressable>
  );
}

export const kopbalk = {
  headerTintColor: kleuren.zwart,
  headerTitleAlign: 'center',
  // Op iOS 26 is de kopbalk anders doorzichtig en schuift de pagina eronder.
  headerTransparent: false,
  headerStyle: { backgroundColor: kleuren.wit },
  headerLeft: () => <Terug />,
  // iOS 26 zet knoppen in de kopbalk in een glazen bolletje; het ontwerp heeft gewoon "‹ Terug".
  unstable_headerLeftItems: () => [{ type: 'custom', element: <Terug />, hidesSharedBackground: true }],
};

// Voor het eerste scherm van een tab: geen Terug-knop.
export const zonderTerug = { headerLeft: () => null, unstable_headerLeftItems: () => [] };
