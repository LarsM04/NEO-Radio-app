import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Programmas from '../../components/Programmas';
import { useTablet } from '../../constants/scherm';
import { K } from '../../lib/nieuwsHelpers';

// ---- Gegevens (uit het onderzoek en de ontwerp-pdf) ----
const ADRES = 'Gerberastraat 46, 2431 XN Noorden';
const CONTACT = [
  { icoon: 'call', titel: 'Bel de studio', sub: '0172-727 808', url: 'tel:0172727808' },
  { icoon: 'logo-whatsapp', titel: 'WhatsApp', sub: '0631-052 528', url: 'https://wa.me/31631052528' },
  { icoon: 'mail', titel: 'E-mail', sub: 'info@neoradio.nl', url: 'mailto:info@neoradio.nl' },
];
const DOE_MEE = ['Vrijwilliger worden', 'Stage lopen', 'Sponsor worden'];
// Dezelfde links als op neoradio.nl.
const SOCIAL = [
  { naam: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61553860182550' },
  { naam: 'Instagram', url: 'https://instagram.com/neo_radio_' },
  { naam: 'YouTube', url: 'https://youtube.com/@NEORadio-nl' },
  { naam: 'TikTok', url: 'https://www.tiktok.com/@neo.jeugd' },
  { naam: 'Bluesky', url: 'https://neoradio.bsky.social' },
];

const LUCHTFOTO = require('../../../assets/luchtfoto.jpg');
const LOGO = require('../../../assets/neo-logo.png');

const open = (url) => Linking.openURL(url).catch(() => {});

function Rij({ icoon, titel, sub, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${titel} ${sub ?? ''}`}
      style={({ pressed }) => [s.rij, pressed && { opacity: 0.8 }]}
    >
      <View style={s.icoonCirkel}>
        <Ionicons name={icoon} size={22} color={K.zwart} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={s.rijTitel}>{titel}</Text>
        {sub ? <Text style={s.rijSub}>{sub}</Text> : null}
      </View>
      <Ionicons name="chevron-forward" size={22} color={K.zwart} />
    </Pressable>
  );
}

export default function InfoScherm() {
  // Op de tablet twee kolommen: contact en studio links, Doe mee en Volg ons rechts (ontwerp iPad · 11).
  const tablet = useTablet();

  return (
    <SafeAreaView style={s.scherm} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Bovenkant met luchtfoto */}
        <Image
          source={LUCHTFOTO}
          style={[s.hero, tablet && s.heroTablet]}
          accessibilityLabel="Luchtfoto van Nieuwkoop"
        />

        {/* Over NEO Radio */}
        <View style={tablet && s.breedte}>
          <View style={[s.overKaart, tablet && s.overKaartTablet]}>
            <Link href="/" asChild>
              <Pressable accessibilityLabel="NEO Radio, naar Home">
                <Image source={LOGO} style={s.logo} resizeMode="contain" />
              </Pressable>
            </Link>
            <View style={tablet && { flex: 1 }}>
              <Text style={[s.motto, tablet && s.links]}>Voor en door jou</Text>
              <Text style={[s.overTekst, tablet && s.links]}>
                De lokale radio van de gemeente Nieuwkoop, met sport, nieuws en muziek uit de regio.
              </Text>
            </View>
          </View>

          <View style={[s.inhoud, tablet && s.kolommen]}>
            <View style={tablet && s.kolom}>
              {/* Contact */}
              <Text style={s.kop} accessibilityRole="header">
                Neem contact op
              </Text>
              {CONTACT.map((c) => (
                <Rij key={c.titel} icoon={c.icoon} titel={c.titel} sub={c.sub} onPress={() => open(c.url)} />
              ))}

              {/* Studio */}
              <Text style={s.kop} accessibilityRole="header">
                Bezoek de studio
              </Text>
              <View style={s.studioKaart}>
                <Text style={s.studioTekst}>NEO Radio studio in Sportpark De Koet</Text>
                {ADRES.split(', ').map((regel) => (
                  <Text key={regel} style={s.studioTekst}>
                    {regel}
                  </Text>
                ))}
                <Pressable
                  onPress={() => open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADRES)}`)}
                  accessibilityRole="button"
                  accessibilityLabel="Route plannen naar de studio"
                  style={s.routeKnop}
                >
                  <Ionicons name="navigate" size={20} color={K.wit} />
                  <Text style={s.routeTekst}>Route plannen</Text>
                </Pressable>
              </View>

              <Programmas />
            </View>

            <View style={tablet && s.kolom}>
              {/* Doe mee */}
              <Text style={s.kop} accessibilityRole="header">
                Doe mee
              </Text>
              {DOE_MEE.map((t) => (
                <Pressable
                  key={t}
                  accessibilityRole="button"
                  style={({ pressed }) => [s.doeMee, pressed && { opacity: 0.8 }]}
                  onPress={() => open(`mailto:info@neoradio.nl?subject=${encodeURIComponent(t)}`)}
                >
                  <Text style={s.doeMeeTekst}>{t}</Text>
                  <Ionicons name="chevron-forward" size={22} color={K.zwart} />
                </Pressable>
              ))}

              {/* Social */}
              <Text style={s.kop} accessibilityRole="header">
                Volg ons
              </Text>
              <View style={s.socialRij}>
                {SOCIAL.map((x) => (
                  <Pressable key={x.naam} onPress={() => open(x.url)} accessibilityRole="button" style={s.socialKnop}>
                    <Text style={s.socialTekst}>{x.naam}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  scherm: { flex: 1, backgroundColor: K.wit },
  hero: { height: 170, width: '100%' },
  heroTablet: { height: 240 },
  breedte: { width: '100%', maxWidth: 1100, alignSelf: 'center', paddingHorizontal: 16 },
  kolommen: { flexDirection: 'row', alignItems: 'flex-start', gap: 24 },
  kolom: { flex: 1 },
  links: { textAlign: 'left' },
  overKaart: {
    marginHorizontal: 16,
    marginTop: -56,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    backgroundColor: K.wit,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  overKaartTablet: { flexDirection: 'row', gap: 24, marginTop: -80 },
  logo: { width: 200, height: 80 },
  motto: { fontSize: 20, fontWeight: '800', color: K.zwart, marginTop: 8, textAlign: 'center' },
  overTekst: { fontSize: 17, lineHeight: 25, color: K.grijs, textAlign: 'center', marginTop: 8 },
  inhoud: { padding: 16 },
  kop: { fontSize: 22, fontWeight: '800', color: K.zwart, marginTop: 24, marginBottom: 12 },
  rij: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 64,
    padding: 12,
    marginBottom: 8,
    backgroundColor: K.licht,
    borderColor: K.rand,
    borderWidth: 1,
    borderRadius: 14,
  },
  icoonCirkel: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: K.wit,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rijTitel: { fontSize: 17, fontWeight: '700', color: K.zwart },
  rijSub: { fontSize: 17, color: K.grijs, marginTop: 2 },
  studioKaart: { borderWidth: 1, borderColor: K.rand, borderRadius: 14, padding: 16 },
  studioTekst: { fontSize: 17, lineHeight: 25, color: K.zwart },
  routeKnop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 48,
    marginTop: 14,
    borderRadius: 10,
    backgroundColor: K.zwart,
  },
  routeTekst: { color: K.wit, fontSize: 17, fontWeight: '700' },
  doeMee: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 52,
    paddingHorizontal: 16,
    marginBottom: 8,
    backgroundColor: K.licht,
    borderColor: K.rand,
    borderWidth: 1,
    borderRadius: 12,
  },
  doeMeeTekst: { fontSize: 17, fontWeight: '700', color: K.zwart },
  socialRij: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  socialKnop: {
    flexGrow: 1,
    flexBasis: '45%',
    maxWidth: '49%',
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: K.rand,
    backgroundColor: K.wit,
  },
  socialTekst: { fontSize: 17, fontWeight: '700', color: K.zwart },
});
