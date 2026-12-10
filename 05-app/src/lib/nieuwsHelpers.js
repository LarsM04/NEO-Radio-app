import { kleuren } from '../constants/kleuren';
import { htmlNaarBlokken, ontcijfer } from './nieuwsTekst';

// Kleuren: eerst die van jullie kleuren.js, anders de huisstijlkleur uit het onderzoek.
export const K = {
  groen: kleuren.groen ?? '#81BB19',
  zwart: kleuren.zwart ?? '#171614',
  wit: kleuren.wit ?? '#FFFFFF',
  licht: '#F3F6EE',
  rand: '#E3EAD8',
  grijs: '#575760',
};

// id = categorie-ID op neoradio.nl (zie /wp-json/wp/v2/categories).
export const RUBRIEKEN = [
  { naam: 'Alles', id: null },
  { naam: 'Voetbalnieuws', id: 121 },
  { naam: 'Overig sportnieuws', id: 120 },
  { naam: 'Algemeen nieuws', id: 132 },
  { naam: "Theo's Mening", id: 131 },
];

const tekst = (v) => (typeof v === 'string' ? v : v?.rendered ?? '');

// De foto van een WordPress-bericht. Liever de versie van 768 breed dan het origineel, dat is vaak 2560 breed.
export function fotoVan(p) {
  const media = p._embedded?.['wp:featuredmedia']?.[0];
  return media?.media_details?.sizes?.medium_large?.source_url ?? media?.source_url ?? null;
}

// Maakt van een WordPress-bericht (of jullie eigen object) altijd hetzelfde object.
export function naarBericht(p) {
  const html = tekst(p.content ?? p.tekst ?? p.inhoud ?? '');
  return {
    id: String(p.id),
    titel: ontcijfer(tekst(p.title ?? p.titel)),
    rubriek: p._embedded?.['wp:term']?.[0]?.[0]?.name ?? p.rubriek ?? p.categorie ?? 'Algemeen nieuws',
    datum: p.date ?? p.datum,
    auteur: p._embedded?.author?.[0]?.name ?? p.auteur ?? 'Studio NEO',
    afbeelding: fotoVan(p) ?? p.afbeelding ?? p.foto ?? p.image ?? null,
    blokken: htmlNaarBlokken(html),
  };
}

export const maakDatum = (iso) =>
  iso ? new Date(iso).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }) : '';