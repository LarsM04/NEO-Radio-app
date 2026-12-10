// Draaien met: node --test src/lib/*.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';

const opslag = new Map();
let vol = false;
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: (k) => opslag.get(k) ?? null,
    setItem: (k, v) => {
      if (vol) throw new Error('vol');
      opslag.set(k, v);
    },
  },
});

const { bewaar, pakBewaard } = await import('./bewaard.js');

test('geeft terug wat bewaard is, ook na het sluiten van de app', () => {
  bewaar('a', [{ id: 1 }]);
  assert.deepEqual(pakBewaard('a'), [{ id: 1 }]);
  opslag.set('eerder', '[{"id":2}]');
  assert.deepEqual(pakBewaard('eerder'), [{ id: 2 }]);
});

test('niets bewaard of kapot geeft null', () => {
  assert.equal(pakBewaard('onbekend'), null);
  opslag.set('kapot', '{');
  assert.equal(pakBewaard('kapot'), null);
});

test('volle opslag geeft geen fout', () => {
  vol = true;
  bewaar('b', [3]);
  assert.deepEqual(pakBewaard('b'), [3]);
});
