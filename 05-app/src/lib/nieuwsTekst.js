// Maakt van de HTML uit WordPress rustige tekst voor in de app: tussenkoppen, lijstjes en korte alinea's.

export const ontcijfer = (s = '') =>
  String(s)
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(code))
    .replace(/&rsquo;/g, '’').replace(/&ndash;/g, '–').replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"').replace(/&amp;/g, '&');

// NEO Radio zet een tussenkop als vette regel bovenaan een alinea: <strong>Kop</strong><br>tekst.
const VETTE_REGEL = /^\s*<(strong|b)>((?:(?!<\/\1>)[\s\S])+?)(?:<br\s*\/?>\s*<\/\1>|<\/\1>\s*(?:<br\s*\/?>|$))/i;

// Geeft een lijst met blokken: { soort: 'kop' | 'punt' | 'tekst', tekst }.
export function htmlNaarBlokken(html = '') {
  const blokken = [];
  const voegToe = (soort, stuk) => {
    const tekst = ontcijfer(stuk.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')).replace(/\s*\n\s*/g, '\n').trim();
    if (!tekst) return;
    const delen = soort === 'tekst' ? korteAlineas(tekst) : [tekst];
    delen.forEach((deel) => blokken.push({ soort, tekst: deel }));
  };

  for (const stuk of html.split(/<\/(?:p|li|h[1-6])>|<br\s*\/?>\s*<br\s*\/?>/i)) {
    if (/<li\b/i.test(stuk)) voegToe('punt', stuk);
    else if (/<h[1-6]\b/i.test(stuk)) voegToe('kop', stuk);
    else {
      // Alleen de vette tekst en regeleindes zijn nog nodig om een tussenkop te herkennen.
      const kaal = stuk
        .replace(/<(?!\/?(?:strong|b|br)\b)[^>]+>/gi, '')
        .replace(/<\/(strong|b)>((?:\s|&nbsp;)*)<\1>/gi, '$2');
      const kop = kaal.match(VETTE_REGEL);
      if (kop) voegToe('kop', kop[2]);
      voegToe('tekst', kop ? kaal.slice(kop[0].length) : kaal);
    }
  }
  return blokken;
}

// Knipt een lange alinea op in stukken van ongeveer 25 tot 45 woorden, altijd aan het eind van een zin.
function korteAlineas(tekst) {
  if (woorden(tekst) <= 45) return [tekst];
  // Een punt na een losse letter is een voorletter ("Wim P. Kweekel"), geen einde van een zin.
  const zinnen = tekst.replace(/([^\s.]{2}[.!?…]["”’)]*)\s+(?=["“‘„(]*[A-ZÀ-Þ])/g, '$1\0').split('\0');
  const alineas = [];
  for (const zin of zinnen) {
    const laatste = alineas.length - 1;
    if (laatste >= 0 && woorden(alineas[laatste]) < 25) alineas[laatste] += ` ${zin}`;
    else alineas.push(zin);
  }
  return alineas;
}

const woorden = (tekst) => tekst.split(/\s+/).length;
