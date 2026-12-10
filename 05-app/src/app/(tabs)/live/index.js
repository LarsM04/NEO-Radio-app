// De Live-tab op de telefoon: kies tussen luisteren (zwarte kaart) en kijken (kaart met foto).
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Link } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { kleuren } from '../../../constants/kleuren';

const FOTO = require('../../../../assets/live-kijken.jpg');

function Regel({ icoon, titel, uitleg, kleur, knopKleur, icoonKleur }) {
  return (
    <View style={styles.regel}>
      <View style={[styles.rondje, { backgroundColor: knopKleur }]}>
        <MaterialCommunityIcons name={icoon} size={32} color={icoonKleur} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.titel, { color: kleur }]}>{titel}</Text>
        <Text style={[styles.uitleg, { color: kleur }]}>{uitleg}</Text>
      </View>
      <MaterialCommunityIcons name="chevron-right" size={30} color={kleur} />
    </View>
  );
}

export default function LiveScherm() {
  return (
    <ScrollView style={styles.scherm} contentContainerStyle={styles.inhoud}>
      <Link href="/live/luisteren" asChild>
        <Pressable style={styles.luisteren}>
          <Regel
            icoon="radio"
            titel="Live luisteren"
            uitleg="Luister live mee, waar je ook bent"
            kleur={kleuren.wit}
            knopKleur={kleuren.rood}
            icoonKleur={kleuren.wit}
          />
        </Pressable>
      </Link>
      <Link href="/live/kijken" asChild>
        <Pressable style={styles.kijken}>
          <Image source={FOTO} style={styles.foto} />
          <Regel
            icoon="television-play"
            titel="Live kijken"
            uitleg="Livestream, samenvattingen en interviews"
            kleur={kleuren.zwart}
            knopKleur={kleuren.groen}
            icoonKleur={kleuren.zwart}
          />
        </Pressable>
      </Link>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scherm: { flex: 1, backgroundColor: kleuren.wit },
  inhoud: { width: '100%', maxWidth: 640, alignSelf: 'center', padding: 16, gap: 16 },
  luisteren: { backgroundColor: kleuren.zwart, borderRadius: 24, paddingVertical: 16 },
  kijken: {
    backgroundColor: kleuren.wit,
    borderRadius: 24,
    overflow: 'hidden', // knipt de foto af in de ronde hoeken
    borderWidth: 1,
    borderColor: '#e3ead8',
  },
  foto: { width: '100%', height: 'auto', aspectRatio: 16 / 9 },
  regel: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 16 },
  rondje: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  titel: { fontSize: 22, fontWeight: '800' },
  uitleg: { fontSize: 17, marginTop: 2 },
});
