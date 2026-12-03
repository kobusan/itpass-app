/* 오프라인용 서비스 워커 (버전 20261203-1745)
   - version.json, index.html: 항상 서버에서 새로 받음
   - note-<버전>.html: 버전마다 이름이 달라서 예전 파일과 섞이지 않음
   - 인터넷이 없을 때만 저장해 둔 파일을 씀 */
const CACHE = 'itpass-20261203-1745';
const FILES = ['./', './index.html', './note-20261203-1745.html', './version.json', './manifest.webmanifest', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== self.location.origin) return;
  e.respondWith(fetch(e.request.url, {cache: 'no-store', credentials: 'same-origin'}).then(r => {
      if (r.ok && !u.search) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(u.pathname, copy)); }
      return r; })
    .catch(() => caches.match(u.pathname).then(r => r || caches.match(e.request, {ignoreSearch: true}))
      .then(r => r || caches.match('./' + 'note-20261203-1745.html'))));
});
