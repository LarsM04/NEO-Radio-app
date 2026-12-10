// Alle verzoeken naar de WordPress-website van NEO Radio staan in dit bestand
// (en in beheer.js voor het beheergedeelte). Zie het technisch ontwerp
// (04-ontwerp/technisch-ontwerp) voor de endpoints.
import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { bewaar, pakBewaard } from '../lib/bewaard';
import { rondVergetenAf } from '../lib/livescore';

const BASIS_URL = 'https://www.neoradio.nl/wp-json';

// Het adres waar Expo Go de app vandaan haalt, bijvoorbeeld "192.168.1.20" of "localhost".
// Met `npx expo start --tunnel` is dat een adres op internet (eindigt op .exp.direct).
const EXPO_HOST =
  Platform.OS === 'web' ? window.location.hostname : Constants.expoConfig?.hostUri?.split(':')[0];

// De live-score-plugin draait nog niet op de echte website. Het adres van de testsite staat
// in EXPO_PUBLIC_LIVESCORE_URL (05-app/.env: de online testsite, of 05-app/.env.local voor
// je eigen LocalWP-site). Staat er niets, dan gaan live-score-verzoeken naar het
// doorgeefluik op de laptop waar `npx expo start` draait (zie 06-plugin/README.md), op
// hetzelfde adres als waar Expo Go de app vandaan haalt.
export const LIVESCORE_URL =
  process.env.EXPO_PUBLIC_LIVESCORE_URL ||
  (__DEV__ && EXPO_HOST ? `http://${EXPO_HOST}:8787/wp-json` : BASIS_URL);

// True als de app via `--tunnel` draait. Het doorgeefluik op de laptop is dan niet te bereiken.
export const VIA_TUNNEL =
  __DEV__ && !process.env.EXPO_PUBLIC_LIVESCORE_URL && !!EXPO_HOST && EXPO_HOST.endsWith('.exp.direct');

async function haalOp(pad, basis = BASIS_URL) {
  const antwoord = await fetch(basis + pad);
  if (!antwoord.ok) {
    throw new Error(`Ophalen mislukt (${antwoord.status}): ${pad}`);
  }
  return antwoord.json();
}

// Nieuws
export function haalNieuwsOp(categorieId) {
  const filter = categorieId ? `&categories=${categorieId}` : '';
  return haalOp(`/wp/v2/posts?_embed&_fields=id,date,title,content,_links,_embedded&per_page=20${filter}`).then(
    (berichten) => {
      bewaar(nieuwsSleutel(categorieId), berichten);
      return berichten;
    }
  );
}

const nieuwsSleutel = (categorieId) => `nieuws-${categorieId ?? 'alles'}`;

// Het nieuws van de vorige keer, of null. De website doet er soms seconden over, dit is er meteen.
export function bewaardNieuws(categorieId) {
  return pakBewaard(nieuwsSleutel(categorieId));
}

export function haalBerichtOp(id) {
  return haalOp(`/wp/v2/posts/${id}?_embed`);
}

export function haalCategorieenOp() {
  return haalOp('/wp/v2/categories?per_page=100');
}

// Info
export function haalPaginasOp() {
  return haalOp('/wp/v2/pages?per_page=100');
}

// Live score (eigen plugin). Voorbeelden van de antwoorden staan in src/data/.
export function haalKlassenOp() {
  return haalOp('/neo/v1/klassen', LIVESCORE_URL);
}

export function haalLivescoreOp() {
  return haalOp('/neo/v1/livescore', LIVESCORE_URL).then((data) => rondVergetenAf(data));
}

export function haalUitslagenOp(klasseId) {
  return haalOp(`/neo/v1/uitslagen?klasse=${klasseId}`, LIVESCORE_URL);
}

// Live kijken: de nieuwste video van het YouTube-kanaal (ook uit de eigen plugin).
export function haalVideoOp() {
  return haalOp('/neo/v1/video', LIVESCORE_URL);
}
