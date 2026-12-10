// Melding als iets niet geladen kan worden, met een knop om het opnieuw te proberen.
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { kleuren } from '../constants/kleuren';

export default function Foutmelding({ tekst, opnieuw }) {
  return (
    <View style={styles.vak}>
      <Text style={styles.tekst} accessibilityLiveRegion="polite">
        {tekst}
      </Text>
      <Pressable onPress={opnieuw} accessibilityRole="button" style={styles.knop}>
        <Text style={styles.knopTekst}>Opnieuw proberen</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  vak: { alignItems: 'center', gap: 16, marginTop: 40, paddingHorizontal: 24 },
  tekst: { fontSize: 19, lineHeight: 28, color: kleuren.zwart, textAlign: 'center' },
  knop: {
    minHeight: 52,
    paddingHorizontal: 24,
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: kleuren.zwart,
  },
  knopTekst: { fontSize: 18, fontWeight: '700', color: kleuren.wit },
});
