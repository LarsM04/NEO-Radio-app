// De Live-tab: het keuzescherm, Live luisteren en Live kijken. De tabbalk blijft onderin staan, met Live groen
// (ontwerp iPhone · 4).
import { Stack } from 'expo-router';

import { kopbalk, zonderTerug } from '../../../components/kopbalk';

// Kom je via Home op Live luisteren of Live kijken, dan gaat Terug naar het keuzescherm van de Live-tab.
export const unstable_settings = { anchor: 'index' };

export default function LiveLayout() {
  return (
    <Stack screenOptions={kopbalk}>
      <Stack.Screen name="index" options={{ title: 'Live', ...zonderTerug }} />
      <Stack.Screen name="luisteren" options={{ title: 'Live luisteren' }} />
      <Stack.Screen name="kijken" options={{ title: 'Live kijken' }} />
    </Stack>
  );
}
