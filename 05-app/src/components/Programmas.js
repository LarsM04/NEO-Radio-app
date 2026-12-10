// De lijst met programma's van NEO Radio, op Info en op Live luisteren.
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { K } from '../lib/nieuwsHelpers';

const PROGRAMMAS = [
  { icoon: 'football', titel: 'Aanvallen en Verdedigen', sub: 'Zaterdag en zondag · live sport' },
  { icoon: 'musical-notes', titel: 'Nathans Nummers', sub: 'Muziek' },
  { icoon: 'mic', titel: 'De Kale Kenners', sub: 'Sport' },
  { icoon: 'business', titel: 'Politiek', sub: 'Lokale politiek' },
  { icoon: 'musical-note', titel: 'Willem bruist verder', sub: 'Woensdag 10:00–12:00, om de week' },
  { icoon: 'create', titel: "Theo's Mening", sub: 'Column' },
];

export default function Programmas() {
  return (
    <>
      <Text style={s.kop} accessibilityRole="header">Programma's</Text>
      <View style={s.lijst}>
        {PROGRAMMAS.map((p, i) => (
          <View key={p.titel} style={[s.programma, i < PROGRAMMAS.length - 1 && s.programmaLijn]}>
            <View style={s.icoonCirkel}>
              <Ionicons name={p.icoon} size={22} color={K.zwart} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.titel}>{p.titel}</Text>
              <Text style={s.sub}>{p.sub}</Text>
            </View>
          </View>
        ))}
      </View>
    </>
  );
}

const s = StyleSheet.create({
  kop: { fontSize: 22, fontWeight: '800', color: K.zwart, marginTop: 24, marginBottom: 12 },
  lijst: { borderWidth: 1, borderColor: K.rand, borderRadius: 14, paddingHorizontal: 12 },
  programma: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingVertical: 10 },
  programmaLijn: { borderBottomWidth: 1, borderBottomColor: K.rand },
  icoonCirkel: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: K.licht, alignItems: 'center', justifyContent: 'center',
  },
  titel: { fontSize: 17, fontWeight: '700', color: K.zwart },
  sub: { fontSize: 17, color: K.grijs, marginTop: 2 },
});
