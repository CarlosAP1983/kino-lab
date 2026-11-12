export function randomInt(limit, random = () => crypto.getRandomValues(new Uint32Array(1))[0]) {
  if (!Number.isInteger(limit) || limit < 1 || limit > 4294967296) throw Error('Límite inválido');

  const ceiling = Math.floor(4294967296 / limit) * limit;
  let n;

  do {
    n = random();
  } while (n >= ceiling);

  return n % limit;
}

export function choose(available, mode, counts, pick = randomInt) {
  if (!available.length) throw Error('No quedan bolillas');
  if (mode === 'uniform') return available[pick(available.length)];

  const total = available.reduce((s, n) => s + counts[n], 0);
  if (!Number.isSafeInteger(total) || total < 1) throw Error('Pesos inválidos');

  let value = pick(total);

  for (const n of available) {
    value -= counts[n];
    if (value < 0) return n;
  }

  throw Error('Selección inválida');
}

export function frequencies(rows) {
  const result = Array(26).fill(0);

  for (const row of rows)
    for (const n of row.numbers)
      result[n]++;

  return result;
}

export function filterRows(rows, period) {
  if (period === '2020') return rows.filter(r => r.date >= '2020-03-01');
  return period === 'all' ? rows : rows.slice(-Number(period));
}