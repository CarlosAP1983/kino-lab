import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';

const manifest = JSON.parse(readFileSync('public/manifest.webmanifest'));
assert.equal(manifest.display, 'standalone');
assert(manifest.icons.some(i => i.sizes === '192x192'));
assert(manifest.icons.some(i => i.sizes === '512x512'));
for (const icon of manifest.icons) assert(existsSync('public/' + icon.src));

const events = {},
  stored = new Map();
let claimed = false;

const cache = {
  addAll: async paths => {
    for (const p of paths) {
      assert(existsSync('public/' + (p === './' ? 'index.html' : p.replace('./', ''))));
      stored.set(new URL(p, 'https://kino.example/').href, { body: p });
    }
  },
  match: async r => stored.get(typeof r === 'string' ? r : r.url || r.href)
};

const deleted = [];
const context = {
  URL,
  caches: {
    open: async () => cache,
    keys: async () => ['kino-lab-pwa-v0.1.0', 'other-app-cache', 'kino-lab-pwa-v0.2.0'],
    delete: async k => deleted.push(k)
  },
  self: {
    location: { origin: 'https://kino.example' },
    registration: { scope: 'https://kino.example/' },
    clients: {
      claim: async () => {
        claimed = true;
      }
    },
    addEventListener: (n, fn) => events[n] = fn
  },
  fetch: async () => {
    throw Error('Offline');
  }
};

vm.runInNewContext(readFileSync('public/sw.js', 'utf8'), context);

let pending;
events.install({ waitUntil: p => pending = p });
await pending;
assert(stored.size >= 13);

events.activate({ waitUntil: p => pending = p });
await pending;
assert.deepEqual(deleted, ['kino-lab-pwa-v0.1.0']);
assert(claimed);

let response;
events.fetch({
  request: { url: 'https://kino.example/', method: 'GET', mode: 'navigate' },
  respondWith: p => response = p
});
assert.equal((await response).body, './index.html');

events.fetch({
  request: { url: 'https://kino.example/historial.json', method: 'GET', mode: 'cors' },
  respondWith: p => response = p
});
assert.equal((await response).body, './historial.json');

let intercepted = false;
events.fetch({
  request: { url: 'https://other.example/', method: 'GET' },
  respondWith: () => intercepted = true
});
assert.equal(intercepted, false);

console.log('PASS PWA: manifiesto, iconos, precarga, limpieza acotada de caché y respuestas offline simuladas.');