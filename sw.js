/* تخزين ملفات التطبيق للعمل دون اتصال. office.js يبقى من خوادم Microsoft. */
const CACHE = 'khattat-orood-v6';
const FILES = ['./', 'index.html', 'tools.html', 'en.html', 'tools-en.html', 'js/i18n.js', 'js/lessons-en.js', 'app-en.webmanifest', 'css/app.css', 'lib/pptxgen.bundle.js', 'js/math.js', 'js/diagrams.js', 'js/lessons.js', 'js/motion.js', 'js/deck.js', 'js/tools.js', 'js/office.js', 'js/platform.js', 'js/live.js', 'js/app.js', 'fonts/amiri.woff2', 'fonts/amiri-bold.woff2', 'assets/icon-32.png', 'assets/icon-80.png', 'app.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
/* الشبكة أولًا ليصل التحديث، والمخزن عند انقطاعها */
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
