// Live luisteren, zoals in het ontwerpdocument (iPhone · 4): de ring uit het logo als grote
// afspeelknop op zwart, met daaronder een link naar Live kijken en de programma's.
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import Programmas from '../../../components/Programmas';
import { SpeelKnop } from '../../../components/Speler';
import { kleuren } from '../../../constants/kleuren';
import { useTablet } from '../../../constants/scherm';
import { useRadio } from '../../../lib/radio';

const TEKST = {
  uit: 'Tik om te luisteren',
  laden: 'Radio laden…',
  aan: 'Je luistert live',
  fout: 'De radio doet het nu niet. Kijk of je internet hebt en tik om het opnieuw te proberen.',
};

export default function LuisterenScherm() {
  const staat = useRadio();
  const tablet = useTablet(); // speler links, programma's rechts (ontwerp iPad · 9)

  return (
    <ScrollView style={styles.scherm} contentContainerStyle={tablet && styles.kolommen}>
      <View style={[styles.speler, tablet && styles.spelerTablet]}>
        <View style={styles.liveLabel}>
          <View style={styles.witStipje} />
          <Text style={styles.liveTekst}>LIVE</Text>
        </View>

        <View style={styles.groeneRing}>
          <SpeelKnop grootte={152} />
        </View>

        <Text style={styles.titel} accessibilityRole="header">
          NEO Radio
        </Text>
        <Text style={styles.uitleg}>Luister live mee, waar je ook bent</Text>
        <Text style={styles.tikTekst} accessibilityLiveRegion="polite">
          {TEKST[staat]}
        </Text>
      </View>

      <View style={tablet ? styles.rechts : styles.onder}>
        <Link href="/live/kijken" asChild>
          <Pressable style={styles.kijken}>
            <MaterialCommunityIcons name="television-play" size={28} color={kleuren.zwart} />
            <View style={{ flex: 1 }}>
              <Text style={styles.kijkenTitel}>Liever kijken?</Text>
              <Text style={styles.kijkenTekst}>Ga naar Live kijken</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={28} color={kleuren.zwart} />
          </Pressable>
        </Link>

        <Programmas />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scherm: { flex: 1, backgroundColor: kleuren.wit },
  speler: {
    backgroundColor: kleuren.zwart,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 32,
  },
  liveLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: kleuren.liveRood,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  witStipje: { width: 8, height: 8, borderRadius: 4, backgroundColor: kleuren.wit, marginRight: 6 },
  liveTekst: { color: kleuren.wit, fontWeight: 'bold', fontSize: 14 },
  groeneRing: {
    width: 208,
    height: 208,
    borderRadius: 104,
    borderWidth: 12,
    borderColor: kleuren.groen,
    borderRightColor: 'transparent', // rechts een stukje open, net als de "C" in het logo
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 24,
  },
  titel: { color: kleuren.wit, fontSize: 30, fontWeight: '800' },
  uitleg: { color: '#d6d6d6', fontSize: 17, marginTop: 4, textAlign: 'center' },
  tikTekst: { color: kleuren.wit, fontSize: 19, fontWeight: 'bold', marginTop: 20, textAlign: 'center' },
  kijken: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 16,
    padding: 18,
    borderRadius: 16,
    backgroundColor: kleuren.groen,
  },
  kijkenTitel: { color: kleuren.zwart, fontSize: 19, fontWeight: '800' },
  kijkenTekst: { color: kleuren.zwart, fontSize: 17, marginTop: 2 },
  onder: { padding: 16, paddingBottom: 32 },
  kolommen: {
    width: '100%',
    maxWidth: 1200,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 24,
    padding: 24,
  },
  spelerTablet: { flex: 1.1, borderRadius: 24 },
  rechts: { flex: 1 },
});
