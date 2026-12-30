// YKS Rotam — Çevrimdışı (Offline-First + Otomatik Güncelleme) Service Worker
const CACHE = 'yks-rotam-v1', FONT_CACHE = 'yks-rotam-font-v1';
const DOSYALAR = [
  './',
  'index.html',
  'style.css',
  'data.js',
  'engine.js',
  'art.js',
  'app.js',
  'manifest.webmanifest',
  'ikon-180.png',
  'ikon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k.startsWith('yks-rotam-') && k !== CACHE && k !== FONT_CACHE).map(k => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin === location.origin) {
    // Stale-while-revalidate: anında önbellekten açılır, arka planda yeni sürüm varsa günceller
    e.respondWith(
      caches.open(CACHE).then(async c => {
        const cached = await c.match(e.request, { ignoreSearch: true });
        const ag = fetch(e.request).then(r => {
          if (r && r.ok) c.put(e.request, r.clone());
          return r;
        }).catch(() => cached);
        return cached || ag;
      })
    );
  } else if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(
      caches.open(FONT_CACHE).then(async c => {
        const cached = await c.match(e.request);
        if (cached) return cached;
        const r = await fetch(e.request);
        if (r && r.ok) c.put(e.request, r.clone());
        return r;
      })
    );
  }
});
