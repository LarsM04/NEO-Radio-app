import assert from 'node:assert';
import { test } from 'node:test';

import { rondVergetenAf } from './livescore.js';

const data = (...statussen) => ({
  live: true,
  klassen: [{ id: 1, wedstrijden: statussen.map((status) => ({ status, aftrap: '2026-11-25T14:30:00+01:00' })) }],
});
const statussen = (d) => d.klassen[0].wedstrijden.map((w) => w.status);

test('na de speeldag is een vergeten wedstrijd afgelopen en niet meer live', () => {
  const d = rondVergetenAf(data('bezig', 'rust', 'gepland'), '2026-11-26');
  assert.deepEqual(statussen(d), ['afgelopen', 'afgelopen', 'gepland']);
  assert.equal(d.live, false);
});

test('op de speeldag zelf blijft een wedstrijd live', () => {
  const d = rondVergetenAf(data('bezig', 'afgelopen'), '2026-11-25');
  assert.deepEqual(statussen(d), ['bezig', 'afgelopen']);
  assert.equal(d.live, true);
});
