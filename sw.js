/* SHIVANI पासबुक — ऑफ़लाइन सर्विस वर्कर */
const CACHE = 'shivani-passbook-v1.8';
const ASSETS = ['./', './fonts/2f24f67a85.woff2', './fonts/b23314ac4a.woff2', './fonts/e740306f02.woff2', './fonts/noto-devanagari.css', './icons/apple-touch-icon.png', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './index.html', './lib/html2canvas.min.js', './lib/jspdf.umd.min.js', './manifest.webmanifest'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  const u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.startsWith('/g/') || u.pathname === '/sync-ping') return; // सिंक API कभी कैश नहीं
  if (req.mode === 'navigate') {
    // पहले नेटवर्क (नया अपडेट), न मिले तो कैश
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put('./index.html', c)); return r; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); }
    return r;
  })));
});
