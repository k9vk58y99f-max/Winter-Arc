// Winter Arc – Offline-Speicher (Service Worker)
// Die App selbst kommt, wenn möglich, frisch aus dem Netz (damit Updates ankommen) – sonst aus dem Speicher.
// Bilder und Schriften kommen aus dem Speicher.
const CACHE = 'winterarc-3.14.0';
const FILES = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "fonts/Cormorant-latin.woff2",
  "fonts/Cormorant-latinext.woff2",
  "fonts/Manrope-latin.woff2",
  "fonts/Manrope-latinext.woff2",
  "img/bg-tall.webp",
  "img/bg-wide.webp",
  "img/coin/master.webp",
  "img/coin/silver.webp",
  "img/hero.webp",
  "img/mood/1.webp",
  "img/mood/10.webp",
  "img/mood/2.webp",
  "img/mood/3.webp",
  "img/mood/4.webp",
  "img/mood/5.webp",
  "img/mood/6.webp",
  "img/mood/7.webp",
  "img/mood/8.webp",
  "img/mood/9.webp",
  "img/wolf-180.png",
  "img/wolf-192.png",
  "img/wolf-32.png",
  "img/wolf-512.png",
  "img/wolf.webp",
  "img/wolf/1.webp",
  "img/wolf/2.webp",
  "img/wolf/3.webp",
  "img/wolf/4.webp",
  "img/wolf/5.webp",
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('winterarc-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if(req.method !== 'GET' || url.origin !== location.origin) return;   // Cloud & Co. nie abfangen
  if(url.searchParams.has('check')) return;                            // Update-Prüfung immer direkt
  const isPage = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
  if(isPage){
    e.respondWith(fetch(req).then(res => {
      if(res.ok){ const copy = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); }
      return res;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch:true }).then(hit => hit || fetch(req).then(res => {
    if(res.ok){ const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  })));
});
