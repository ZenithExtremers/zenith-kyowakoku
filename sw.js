// ゼニス共和国：毎回サーバーに新しい版を確かめ、つながらないときだけ保存した版を使う
const PRE = 'zenith-kyowakoku-', VERSION = PRE + 'v15';
const ASSETS = ['./', 'index.html', 'style.css', 'sfx.js', 'agencies.js', 'events.js', 'events2.js', 'events3.js', 'core.js', 'meta.js', 'life.js', 'city.js', 'art.js', 'ui.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
// 同じ場所にある他のゲームの保存分は消さない
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PRE) && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET') return; const u = new URL(q.url);
  if (u.origin === location.origin) e.respondWith(fetch(q, { cache: 'no-store' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then(x => x.put(q, c)); } return r; }).catch(() => caches.match(q, { ignoreSearch: true }).then(r => r || (q.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
  else if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(caches.match(q).then(r => r || fetch(q).then(x => { const c = x.clone(); caches.open(VERSION).then(k => k.put(q, c)); return x; })));
});
