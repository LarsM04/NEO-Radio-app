import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View } from 'react-native';

import { bewaardNieuws, haalBerichtOp } from '../../../api/wordpress';
import Foutmelding from '../../../components/Foutmelding';
import { K, RUBRIEKEN, maakDatum, naarBericht } from '../../../lib/nieuwsHelpers';

export default function NieuwsberichtScherm() {
  const { id } = useLocalSearchParams();
  const [bericht, setBericht] = useState(null);
  const [laden, setLaden] = useState(true);
  const [poging, setPoging] = useState(0); // telt op bij "Opnieuw proberen"

  useEffect(() => {
    // Stond het bericht in een lijst, dan hebben we de tekst al en hoef je niet te wachten.
    const bewaard = RUBRIEKEN.flatMap((r) => bewaardNieuws(r.id) ?? []).find((p) => String(p.id) === id);
    setBericht(bewaard ? naarBericht(bewaard) : null);
    setLaden(!bewaard);
    haalBerichtOp(id)
      .then((p) => setBericht(naarBericht(p)))
      .catch(() => {}) // dan blijft staan wat er stond, of komt de foutmelding
      .finally(() => setLaden(false));
  }, [id, poging]);

  return (
    <View style={s.scherm}>
      {laden ? (
        <ActivityIndicator style={{ marginTop: 40 }} size="large" color={K.groen} />
      ) : !bericht ? (
        <Foutmelding
          tekst="Dit bericht kan nu niet geladen worden. Kijk of je internet hebt."
          opnieuw={() => setPoging(poging + 1)}
        />
      ) : (
        <ScrollView contentContainerStyle={s.inhoud}>
          {bericht.afbeelding && <Image source={{ uri: bericht.afbeelding }} style={s.foto} />}
          <View style={{ padding: 16 }}>
            <View style={s.pil}><Text style={s.pilTekst}>{bericht.rubriek}</Text></View>
            <Text style={s.titel} accessibilityRole="header">{bericht.titel}</Text>
            <Text style={s.meta}>{maakDatum(bericht.datum)} · door {bericht.auteur}</Text>
            <View style={s.lijn} />
            {bericht.blokken.map(({ soort, tekst }, i) =>
              soort === 'kop' ? (
                <Text key={i} style={s.tussenkop} accessibilityRole="header">{tekst}</Text>
              ) : soort === 'punt' ? (
                <View key={i} style={s.punt}>
                  <Text style={s.tekst}>•</Text>
                  <Text style={[s.tekst, { flex: 1 }]}>{tekst}</Text>
                </View>
              ) : (
                // De eerste alinea is de inleiding: dikgedrukt, zodat je snel weet waar het over gaat.
                <Text key={i} style={[s.tekst, i === 0 && s.inleiding]}>{tekst}</Text>
              )
            )}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  scherm: { flex: 1, backgroundColor: K.wit },
  inhoud: { width: '100%', maxWidth: 720, alignSelf: 'center', paddingBottom: 32 },
  foto: { width: '100%', aspectRatio: 16 / 9 },
  pil: {
    alignSelf: 'flex-start', backgroundColor: K.licht, borderColor: K.rand, borderWidth: 1,
    borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6, marginBottom: 14,
  },
  pilTekst: { color: K.zwart, fontWeight: '700', fontSize: 17 },
  titel: { fontSize: 30, lineHeight: 36, fontWeight: '800', color: K.zwart },
  meta: { fontSize: 17, color: K.grijs, marginTop: 12 },
  lijn: { height: 1, backgroundColor: K.rand, marginVertical: 18 },
  tekst: { fontSize: 20, lineHeight: 31, color: K.zwart, marginBottom: 20 },
  inleiding: { fontWeight: '700' },
  tussenkop: { fontSize: 24, lineHeight: 30, fontWeight: '800', color: K.zwart, marginTop: 16, marginBottom: 8 },
  punt: { flexDirection: 'row', gap: 10 },
});