// Network first, cache as the offline copy. Only this folder's own files.
const C = 'crafts-8', F = ['./', 'index.html', 'style.css', 'icons.js', 'ui.js', 'i18n.js', 'prices.js', 'app.js', 'more.js', 'patterns.js', 'patterns-gen.js', 'models.js', 'models-more.js', 'guide.js', 'anim.js', 'extra.js', 'lib/pdf.js', 'lib/pdf.worker.js', 'icon.svg', 'manifest.webmanifest',
  ...['LiberationSans-Regular', 'LiberationSans-Bold', 'LiberationSans-Italic', 'LiberationSans-BoldItalic'].map(n => `lib/fonts/${n}.ttf`), ...['Dingbats', 'Fixed', 'FixedBold', 'FixedBoldItalic', 'FixedItalic', 'Serif', 'SerifBold', 'SerifBoldItalic', 'SerifItalic', 'Symbol'].map(n => `lib/fonts/Foxit${n}.pfb`), ...['petrona', 'figtree'].flatMap(n => [`fonts/${n}-latin.woff2`, `fonts/${n}-latin-ext.woff2`])];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('crafts-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, k))); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
