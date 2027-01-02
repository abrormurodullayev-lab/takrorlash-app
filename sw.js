// Takrorlash — alohida ilova uchun service worker (v2): qobiq keshda, ma'lumotlar har doim serverdan
const CACHE = 'takrorlash-v2';
const SHELL = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf('takrorlash-') === 0 && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;      // API (script.google.com) — to'g'ridan-to'g'ri
  if (u.pathname.indexOf('maqsad') >= 0) return;                                // qo'shni ilovaga aralashmaymiz
  const net = fetch(e.request).then(r => {
    if (r.ok) { const c = r.clone(); u.search = ''; caches.open(CACHE).then(x => x.put(u.href, c)); }      // faqat sog'lom javob saqlanadi
    return r;
  });
  const cached = () => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./index.html') : undefined));
  // internet sekin bo'lsa 2,5 soniyadan keyin saqlangan nusxa ochiladi (yangisi orqadan yuklanib, keyingi ochilishda chiqadi)
  const slow = new Promise(res => setTimeout(() => cached().then(r => r && res(r)), 2500));
  e.waitUntil(net.catch(() => {}));
  e.respondWith(Promise.race([net.then(r => r.ok ? r : cached().then(c => c || r)).catch(() => cached().then(r => r || Response.error())), slow]));
});
