// De radio. Er is één speler voor de hele app, zodat het geluid doorgaat als je naar een ander
// scherm gaat. Alle afspeelknoppen (Live luisteren, de balk onderin en de zijbalk) gebruiken dit
// bestand, dus ze laten altijd hetzelfde zien.
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { useSyncExternalStore } from 'react';

const STREAM = 'https://mcp-2.mm-stream.nl/stream/neoproductions';
const MAX_WACHTTIJD = 15000; // milliseconden

// Anders hoor je op een iPhone niets als het stilteknopje aan staat. doNotMix: muziek uit een andere
// app stopt als de radio begint. shouldPlayInBackground: de radio gaat door als je naar een andere app
// gaat of je scherm uitzet.
setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'doNotMix', shouldPlayInBackground: true });

// Nog zonder adres: anders laadt de app de radio al voordat je op afspelen tikt.
const radio = createAudioPlayer(null);

let staat = 'uit'; // 'uit', 'laden', 'aan' of 'fout'
let wachten = null;
const luisteraars = new Set();

function zet(nieuw) {
  clearTimeout(wachten);
  staat = nieuw;
  luisteraars.forEach((f) => f());
}

radio.addListener('playbackStatusUpdate', (status) => {
  if (status.error) {
    if (staat !== 'fout') zet('fout');
  } else if (status.playing && status.currentTime > 0) {
    if (staat !== 'aan') zet('aan');
  } else if (!status.playing && staat === 'aan') {
    zet('uit'); // bijvoorbeeld gepauzeerd met je oortjes
  }
});

// Elke keer opnieuw verbinden, want na een pauze wil je horen wat er nu op de radio is.
function speelRadio() {
  zet('laden');
  // Bij slecht internet komt er soms geen foutmelding. Dan stoppen we zelf met wachten.
  wachten = setTimeout(() => {
    radio.pause();
    zet('fout');
  }, MAX_WACHTTIJD);
  radio.replace({ uri: STREAM });
  radio.play();
  // Pauzeknop op het vergrendelscherm. Zonder dit stopt Android na een paar minuten op de achtergrond.
  radio.setActiveForLockScreen(
    true,
    { title: 'NEO Radio', artist: 'Live' },
    { isLiveStream: true, showSeekForward: false, showSeekBackward: false }
  );
}

export function stopRadio() {
  radio.pause();
  zet('uit');
}

export function tikRadio() {
  if (staat === 'laden' || staat === 'aan') stopRadio();
  else speelRadio();
}

function abonneer(f) {
  luisteraars.add(f);
  return () => luisteraars.delete(f);
}

// Geeft 'uit', 'laden', 'aan' of 'fout', en tekent het scherm opnieuw als dat verandert.
export function useRadio() {
  return useSyncExternalStore(abonneer, () => staat, () => staat);
}
