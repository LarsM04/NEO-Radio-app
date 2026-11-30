// Live kijken, zoals in het ontwerpdocument (iPhone · 4): de livestream van YouTube bovenaan,
// met de naam eronder. De video-id komt uit /neo/v1/video (de nieuwste video van het kanaal),
// net als op neoradio.nl/live-kijken. "Terugkijken" is een aparte taak.
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { haalVideoOp } from '../../api/wordpress';
import { kleuren } from '../../constants/kleuren';

export default function KijkenScherm() {
  const [video, setVideo] = useState(null);
  const [fout, setFout] = useState(null);

  useEffect(() => {
    haalVideoOp()
      .then(setVideo)
      .catch(() => setFout('De video kan nu niet geladen worden. Probeer het later opnieuw.'));
  }, []);

  return (
    <ScrollView style={styles.scherm} contentContainerStyle={styles.inhoud}>
      <View style={styles.video}>
        {video ? <Speler video={video} /> : !fout && <ActivityIndicator color={kleuren.wit} />}
      </View>

      <View style={styles.tekst}>
        <Text style={styles.titel} accessibilityRole="header">
          NEO Radio live
        </Text>
        <Text style={styles.ondertitel}>{video ? video.titel : 'Livestream van NEO Radio via YouTube'}</Text>
        {fout && <Text style={styles.fout}>{fout}</Text>}
      </View>
    </ScrollView>
  );
}

// In de browser (PWA) speelt de video in de pagina. In Expo Go is er geen iframe:
// daar toont het de foto van de video, en tikken opent YouTube.
function Speler({ video }) {
  if (Platform.OS === 'web') {
    return (
      <iframe
        src={`https://www.youtube.com/embed/${video.id}?playsinline=1&rel=0`}
        title={video.titel}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        style={{ width: '100%', height: '100%', border: 0 }}
      />
    );
  }

  return (
    <Pressable
      onPress={() => Linking.openURL(`https://www.youtube.com/watch?v=${video.id}`)}
      accessibilityRole="button"
      accessibilityLabel={`${video.titel}, open in YouTube`}
      style={styles.foto}
    >
      <Image source={{ uri: `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg` }} style={StyleSheet.absoluteFill} />
      <View style={styles.speelKnop}>
        <MaterialCommunityIcons name="play" size={36} color={kleuren.zwart} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scherm: {
    flex: 1,
    backgroundColor: kleuren.wit,
  },
  inhoud: {
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
  },
  video: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: kleuren.zwart,
    alignItems: 'center',
    justifyContent: 'center',
  },
  foto: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  speelKnop: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: kleuren.wit,
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 4, // het driehoekje oogt anders niet in het midden
  },
  tekst: {
    paddingHorizontal: 20,
    paddingVertical: 18,
    gap: 4,
  },
  titel: {
    fontSize: 24,
    fontWeight: '900',
    color: kleuren.zwart,
  },
  ondertitel: {
    fontSize: 15,
    color: kleuren.grijs,
  },
  fout: {
    fontSize: 15,
    color: kleuren.liveRood,
    marginTop: 8,
  },
});
