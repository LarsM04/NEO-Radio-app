// Draaien: node --test src/lib/nieuwsTekst.test.mjs
import assert from 'node:assert';
import test from 'node:test';

import { htmlNaarBlokken } from './nieuwsTekst.js';

const soorten = (html) => htmlNaarBlokken(html).map((b) => `${b.soort}: ${b.tekst}`);

test('vette regel bovenaan een alinea is een tussenkop', () => {
  assert.deepEqual(soorten('<p class="x"><strong>Knappe comeback</strong><br>Daarna ging het goed.</p>'), [
    'kop: Knappe comeback',
    'tekst: Daarna ging het goed.',
  ]);
  assert.deepEqual(soorten('<p><strong>Nieuwkoop &#8211; UVS</strong> <strong> 1-3</strong></p>'), ['kop: Nieuwkoop – UVS  1-3']);
});

test('vette plaatsnaam of naam in een zin blijft gewone tekst', () => {
  assert.deepEqual(soorten('<p><strong>Ter Aar 9 december</strong> – Tekst met <strong>Jan</strong><br>en meer.</p>'), [
    'tekst: Ter Aar 9 december – Tekst met Jan\nen meer.',
  ]);
});

test('lijstje wordt losse punten', () => {
  assert.deepEqual(soorten('<p>Doe mee:</p><ul><li><strong>Mail</strong>: a@b.nl</li><li>Facebook</li></ul>'), [
    'tekst: Doe mee:',
    'punt: Mail: a@b.nl',
    'punt: Facebook',
  ]);
});

test('lange alinea wordt opgeknipt zonder tekst kwijt te raken', () => {
  const zin = 'Dit is een zin met precies tien woorden over Wim P. Kweekel.';
  const lang = Array(12).fill(zin).join(' ');
  const blokken = htmlNaarBlokken(`<p>${lang}</p>`);
  assert.ok(blokken.length > 1);
  assert.ok(blokken.every((b) => b.tekst.split(' ').length <= 45 && b.tekst.endsWith('Kweekel.')));
  assert.equal(blokken.map((b) => b.tekst).join(' '), lang);
});
