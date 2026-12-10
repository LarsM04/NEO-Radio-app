// De radiospeler: de rode afspeelknop, de balk boven de tabbalk en het blok in de zijbalk
// (ontwerp iPhone · 3 en iPad · 6).
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router, usePathname } from 'expo-router';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { kleuren } from '../constants/kleuren';
import { tikRadio, useRadio } from '../lib/radio';

export const RADIO_TEKST = {
  uit: 'Tik om te luisteren',
  laden: 'Radio laden…',
  aan: 'Je luistert live',
  fout: 'De radio doet het niet',
};

const openSpeler = () => router.navigate('/live/luisteren', { withAnchor: true });

export function SpeelKnop({ grootte }) {
  const staat = useRadio();
  const aan = staat === 'laden' || staat === 'aan';
  return (
    <Pressable
      onPress={tikRadio}
      accessibilityRole="button"
      accessibilityLabel={aan ? 'Radio pauzeren' : 'Radio afspelen'}
      style={[styles.knop, { width: grootte, height: grootte, borderRadius: grootte / 2 }]}
    >
      {staat === 'laden' ? (
        <ActivityIndicator size={grootte > 100 ? 'large' : 'small'} color={kleuren.wit} />
      ) : (
        <MaterialCommunityIcons name={aan ? 'pause' : 'play'} size={grootte * 0.55} color={kleuren.wit} />
      )}
    </Pressable>
  );
}

// De zwarte balk boven de tabbalk. Niet op Live luisteren en Live kijken, net als in het ontwerp.
export function SpeelBalk() {
  const staat = useRadio();
  const pad = usePathname();
  if (pad === '/live/luisteren' || pad === '/live/kijken') return null;

  return (
    <View style={styles.vak}>
      <View style={styles.balk}>
        <Pressable
          onPress={openSpeler}
          accessibilityRole="link"
          accessibilityLabel={`NEO Radio, ${RADIO_TEKST[staat]}. Open de speler`}
          style={styles.balkLinks}
        >
          {/* Alleen het rondje uit het logo: de rest valt links buiten het witte vakje. */}
          <View style={styles.logoVak}>
            <Image source={require('../../assets/neo-logo.png')} style={styles.logo} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.titel}>NEO Radio</Text>
            <Text style={styles.tekst} numberOfLines={1} accessibilityLiveRegion="polite">
              <Text style={styles.stip}>● </Text>
              {RADIO_TEKST[staat]}
            </Text>
          </View>
        </Pressable>
        <SpeelKnop grootte={48} />
      </View>
    </View>
  );
}

// Het zwarte blok onderin de zijbalk op de tablet.
export function SpelerBlok() {
  const staat = useRadio();
  return (
    <View style={styles.blok}>
      <Pressable onPress={openSpeler} accessibilityRole="link" accessibilityLabel="NEO Radio, open de speler">
        <Text style={styles.tekst}>
          <Text style={styles.stip}>● </Text>Live
        </Text>
        <Text style={styles.titel}>NEO Radio</Text>
      </Pressable>
      <View style={styles.blokRij}>
        <SpeelKnop grootte={48} />
        <Text style={[styles.tekst, { flex: 1, fontWeight: '600' }]} accessibilityLiveRegion="polite">
          {RADIO_TEKST[staat]}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  knop: { backgroundColor: kleuren.rood, alignItems: 'center', justifyContent: 'center' },
  vak: { backgroundColor: kleuren.wit, padding: 8 },
  balk: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 8,
    borderRadius: 16,
    backgroundColor: kleuren.zwart,
  },
  balkLinks: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  logoVak: { width: 48, height: 48, borderRadius: 10, overflow: 'hidden', backgroundColor: kleuren.wit },
  logo: { position: 'absolute', top: 2, right: 2, width: 110, height: 44 },
  titel: { fontSize: 17, fontWeight: '800', color: kleuren.wit },
  tekst: { fontSize: 17, color: kleuren.wit },
  stip: { color: kleuren.liveRood },
  blok: { marginTop: 'auto', backgroundColor: kleuren.zwart, borderRadius: 14, padding: 14, gap: 12 },
  blokRij: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
