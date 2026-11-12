import assert from 'node:assert/strict';
import { choose, randomInt, frequencies, filterRows } from './public/core.js';
import { readFileSync } from 'node:fs';

const rows = JSON.parse(readFileSync(new URL('./public/historial.json', import.meta.url)));
assert.equal(rows.length, 1293);
assert.equal(new Set(rows.map(x => x.draw)).size, 1293);

for (const r of rows) {
  assert.equal(new Set(r.numbers).size, 14);
  assert(r.numbers.every(n => Number.isInteger(n) && n >= 1 && n <= 25));
}

const counts = frequencies(rows);
assert.equal(counts.reduce((a, b) => a + b, 0), 1293 * 14);
assert.equal(filterRows(rows, '100').length, 100);

// Verify rejection sampling excludes the biased tail and weighted intervals obey their weights.
let seq = [4294967295, 24];
assert.equal(randomInt(25, () => seq.shift()), 24);
assert.equal(choose([1, 2, 3], 'weighted', [0, 1, 2, 3], () => 0), 1);
assert.equal(choose([1, 2, 3], 'weighted', [0, 1, 2, 3], () => 1), 2);
assert.equal(choose([1, 2, 3], 'weighted', [0, 1, 2, 3], () => 5), 3);

for (const mode of ['uniform', 'weighted'])
  for (let trial = 0; trial < 100; trial++) {
    let available = Array.from({ length: 25 }, (_, i) => i + 1),
      drawn = [];

    for (let i = 0; i < 14; i++) {
      const n = choose(available, mode, counts);
      assert(available.includes(n));
      drawn.push(n);
      available = available.filter(x => x !== n);
    }

    assert.equal(new Set(drawn).size, 14);
    assert.equal(available.length, 11);
  }

console.log('PASS: integridad de datos, ventanas, rechazo de sesgo, intervalos ponderados y 200 extracciones completas sin repetición.');