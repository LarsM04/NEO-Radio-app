// Live kijken, zoals in het ontwerpdocument (iPhone · 4): bovenaan de livestream met het LIVE-label,
// het NEO-logo en een witte afspeelknop, daaronder "Terugkijken" met de vorige video's.
// Alles komt uit /neo/v1/video van de eigen plugin (dezelfde video's als op neoradio.nl/live-kijken).
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { haalVideoOp } from '../../../api/wordpress';
import { datumTekst } from '../../../components/beheer/hulp';
import { kleuren } from '../../../constants/kleuren';
import { useTablet } from '../../../constants/scherm';
import { stopRadio, useRadio } from '../../../lib/radio';

const LOGO = require('../../../../assets/neo-logo.png');
const WEB = Platform.OS === 'web';

const foto = (video) => `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`;
const openYoutube = (video) => Linking.openURL(`https://www.youtube.com/watch?v=${video.id}`);
// "Theo-Logica: Michel Zuijdervliet" -> "Theo-Logica" (het labeltje op de kaart).
const programma = (video) => (video.titel.includes(':') ? video.titel.split(':')[0] : null);

export default function KijkenScherm() {
  const [data, setData] = useState(null);
  const [fout, setFout] = useState(null);
  const [gekozen, setGekozen] = useState(null); // een video uit Terugkijken, of null voor de livestream
  const [speelt, setSpeelt] = useState(false);
  const [klaar, setKlaar] = useState(false); // true als de speler van YouTube geladen is
  const speler = useRef(null); // de iframe van YouTube
  const inSpeler = useRef(null); // het id van de video die in de speler zit
  const scroll = useRef(null);
  const tablet = useTablet(); // video links, Terugkijken rechts (ontwerp iPad · 10)

  useEffect(() => {
    const melding = 'De video kan nu niet geladen worden. Probeer het later opnieuw.';
    haalVideoOp()
      // Zonder video (bijvoorbeeld een oude versie van de plugin) de melding, niet eindeloos laden.
      .then((antwoord) => (antwoord.video ? setData(antwoord) : setFout(melding)))
      .catch(() => setFout(melding));
  }, []);

  // Ga je naar een ander scherm, dan stopt de video. Anders hoor je hem straks door de radio heen.
  useFocusEffect(useCallback(() => () => setSpeelt(false), []));

  // Zet je de radio aan in de zijbalk, dan stopt de video ook.
  const radioStaat = useRadio();
  useEffect(() => {
    if (radioStaat === 'laden' || radioStaat === 'aan') setSpeelt(false);
  }, [radioStaat]);

  const video = gekozen ?? data?.video;

  // Geeft de speler van YouTube een opdracht, zoals afspelen of pauzeren.
  function stuur(func, ...args) {
    speler.current?.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args }), '*');
  }

  function startSpeler(v) {
    if (v.id === (inSpeler.current ?? data.video.id)) stuur('playVideo');
    else stuur('loadVideoById', v.id);
    inSpeler.current = v.id;
  }

  useEffect(() => {
    if (!speelt) stuur('pauseVideo');
  }, [speelt]);

  // In de browser speelt de video in de app. In Expo Go is er geen iframe, daar opent YouTube.
  function speel(v) {
    stopRadio();
    if (!WEB) {
      openYoutube(v);
      return;
    }
    setGekozen(v === data.video ? null : v);
    setSpeelt(true);
    if (klaar) startSpeler(v);
    scroll.current?.scrollTo({ y: 0, animated: true });
  }

  return (
    <ScrollView ref={scroll} style={styles.scherm} contentContainerStyle={[styles.inhoud, tablet && styles.kolommen]}>
      <View style={tablet && styles.links}>
        <View style={[styles.video, tablet && styles.videoTablet]}>
          {!video && !fout && <ActivityIndicator color={kleuren.wit} />}
          {/* De speler laadt alvast achter de foto, want dat duurt op een telefoon even. */}
          {WEB && data && (
            <iframe
              ref={speler}
              src={`https://www.youtube.com/embed/${data.video.id}?enablejsapi=1&playsinline=1&rel=0`}
              title={video.titel}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              tabIndex={speelt ? 0 : -1}
              onLoad={() => {
                setKlaar(true);
                if (speelt) startSpeler(video);
              }}
              style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 0 }}
            />
          )}
          {video && !(speelt && klaar) && (
            <Pressable
              onPress={() => speel(video)}
              accessibilityRole="button"
              accessibilityLabel={`${video.titel} afspelen`}
              style={styles.vlak}
            >
              <Image source={{ uri: foto(video) }} style={StyleSheet.absoluteFill} resizeMode="cover" />
              {data.live && !gekozen && (
                <View style={styles.liveLabel}>
                  <View style={styles.witStipje} />
                  <Text style={styles.liveTekst}>LIVE</Text>
                </View>
              )}
              <View style={styles.logoVak}>
                <Image source={LOGO} style={styles.logo} resizeMode="contain" accessibilityLabel="NEO Radio" />
              </View>
              <View style={styles.speelKnop}>
                {speelt ? (
                  <ActivityIndicator color={kleuren.zwart} />
                ) : (
                  <MaterialCommunityIcons name="play" size={36} color={kleuren.zwart} />
                )}
              </View>
            </Pressable>
          )}
        </View>

        <View style={styles.tekst}>
          <Text style={styles.titel} accessibilityRole="header">
            {gekozen ? gekozen.titel : 'NEO Radio live'}
          </Text>
          <Text style={styles.ondertitel}>
            {gekozen
              ? `Terugkijken · ${datumTekst(gekozen.datum.slice(0, 10))}`
              : 'Livestream van NEO Radio via YouTube'}
          </Text>
          {speelt && (
            // Op sommige telefoons blijft de video zwart. Dan kun je hem hier toch bekijken.
            <Text
              accessibilityRole="link"
              style={styles.youtube}
              onPress={() => {
                setSpeelt(false);
                openYoutube(video);
              }}
            >
              Zie je geen beeld? Kijk op YouTube
            </Text>
          )}
          {fout && <Text style={styles.fout}>{fout}</Text>}
        </View>
      </View>

      {data?.terugkijken?.length > 0 && (
        <View style={[styles.terugkijken, tablet && styles.rechts]}>
          <Text style={styles.kop} accessibilityRole="header">
            Terugkijken
          </Text>
          {data.terugkijken.map((v) => (
            <Pressable
              key={v.id}
              onPress={() => speel(v)}
              accessibilityRole="button"
              accessibilityLabel={`${v.titel} afspelen`}
              style={styles.kaart}
            >
              <View style={styles.kaartFoto}>
                <Image source={{ uri: foto(v) }} style={StyleSheet.absoluteFill} resizeMode="cover" />
                <View style={styles.kleineKnop}>
                  <MaterialCommunityIcons name="play" size={22} color={kleuren.zwart} />
                </View>
              </View>
              <View style={styles.kaartTekst}>
                {programma(v) && <Text style={styles.programma}>{programma(v)}</Text>}
                <Text style={styles.kaartTitel} numberOfLines={2}>
                  {v.titel}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      )}
    </ScrollView>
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
    paddingBottom: 32,
  },
  kolommen: { maxWidth: 1200, flexDirection: 'row', alignItems: 'flex-start', gap: 24, padding: 24 },
  links: { flex: 1 },
  rechts: { width: 300, paddingHorizontal: 0 },
  videoTablet: { borderRadius: 16, overflow: 'hidden' },
  video: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: kleuren.zwart,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vlak: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  liveLabel: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: kleuren.liveRood,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  witStipje: { width: 7, height: 7, borderRadius: 4, backgroundColor: kleuren.wit, marginRight: 5 },
  liveTekst: { color: kleuren.wit, fontWeight: '800', fontSize: 14 },
  logoVak: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: kleuren.wit,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  logo: {
    width: 64,
    height: 26,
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
    fontSize: 17,
    color: kleuren.grijs,
  },
  youtube: {
    fontSize: 17,
    fontWeight: '700',
    color: kleuren.zwart,
    textDecorationLine: 'underline',
    paddingVertical: 10,
  },
  fout: {
    fontSize: 17,
    color: kleuren.liveRood,
    marginTop: 8,
  },
  terugkijken: {
    paddingHorizontal: 16,
    gap: 16,
  },
  kop: {
    fontSize: 22,
    fontWeight: '900',
    color: kleuren.zwart,
  },
  kaart: {
    backgroundColor: kleuren.wit,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  kaartFoto: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: kleuren.zwart,
  },
  kleineKnop: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: kleuren.wit,
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 2,
  },
  kaartTekst: {
    padding: 14,
    gap: 2,
  },
  programma: {
    fontSize: 17,
    fontWeight: '700',
    color: kleuren.grijs,
  },
  kaartTitel: {
    fontSize: 17,
    fontWeight: '800',
    color: kleuren.zwart,
  },
});
