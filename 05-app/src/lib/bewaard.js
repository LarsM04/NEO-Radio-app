// Onthoudt wat we van de website hebben gehaald, zodat de app het de volgende keer meteen laat zien.
// In de browser blijft het bewaard als je de app sluit, in Expo Go alleen zolang de app open is.
const geheugen = new Map();

export function bewaar(sleutel, waarde) {
  geheugen.set(sleutel, waarde);
  try {
    globalThis.localStorage?.setItem(sleutel, JSON.stringify(waarde));
  } catch {
    // De opslag is vol of staat uit. Niet erg: dan halen we het de volgende keer opnieuw op.
  }
}

// Geeft wat er bewaard is, of null.
export function pakBewaard(sleutel) {
  if (geheugen.has(sleutel)) return geheugen.get(sleutel);
  try {
    const waarde = JSON.parse(globalThis.localStorage?.getItem(sleutel) ?? 'null');
    if (waarde) geheugen.set(sleutel, waarde);
    return waarde;
  } catch {
    return null;
  }
}
