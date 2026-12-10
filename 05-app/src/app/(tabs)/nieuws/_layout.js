// De Nieuws-tab: de lijst en een nieuwsbericht. De tabbalk blijft onderin staan, met Nieuws groen
// (ontwerp iPhone · 4).
import { Stack } from 'expo-router';

import { kopbalk } from '../../../components/kopbalk';

// Open je een bericht direct (via een link of na verversen), dan gaat Terug naar de lijst.
export const unstable_settings = { anchor: 'index' };

export default function NieuwsLayout() {
  return (
    <Stack screenOptions={kopbalk}>
      {/* De lijst heeft zijn eigen grote titel bovenin. */}
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="[id]" options={{ title: 'Nieuwsbericht' }} />
    </Stack>
  );
}
