// Hält den Spieltisch für unterwegs bereit. Mit Internet kommt immer die neueste Fassung, ohne Internet die zuletzt geladene.
const FACH = 'spieltisch-1', KLANG = 'spieltisch-klang', DABEI = ['Spieltisch.html', 'manifest.webmanifest', 'symbol-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(FACH).then(c => c.addAll(DABEI.map(u => new Request(u, { cache: 'no-cache' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('spieltisch-') && k !== FACH && k !== KLANG).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method === 'GET' && u.origin === location.origin && /\/(klaenge|oberflaechen|tiere|spiel)\//.test(u.pathname)) { // Aufnahmen und scharfe Oberflächen: einmal geladen, bleiben sie auch ohne Netz da; der Stand steht hinter dem Fragezeichen
    e.respondWith((async () => { const c = await caches.open(KLANG), da = await c.match(e.request); if (da) return da; const r = await fetch(e.request); if (r.ok) { await c.delete(e.request, { ignoreSearch: true }); await c.put(e.request, r.clone()); } return r; })()); return;
  }
  if (e.request.method !== 'GET' || u.origin !== location.origin || !DABEI.some(d => u.pathname.endsWith('/' + d))) return;
  const fach = u.origin + u.pathname;
  const frisch = fetch(fach, { cache: 'no-cache' }).then(async r => { if (r.ok) { const c = await caches.open(FACH); await c.put(fach, r.clone()); } return r; });
  e.waitUntil(frisch.catch(() => {}));
  e.respondWith((async () => {
    const da = await caches.match(fach); if (!da) return frisch;
    return Promise.race([frisch.then(r => r.ok ? r : da).catch(() => da), new Promise(ok => setTimeout(ok, 5000, da))]); // zähe Verbindung: lieber gleich spielen
  })());
});
