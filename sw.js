/* 오프라인용 서비스 워커 (내용 고정)
   - 언제나 서버에서 먼저 새로 받음 (note.html도 같은 이름 그대로 최신으로 바뀜)
   - 받은 파일은 주소 뒤의 ?v=… 를 떼고 저장해 두었다가, 인터넷이 없을 때만 씀 */
const CACHE = 'itpass-app';
const FILES = ['./', './index.html', './note.html', './notes.html', './manifest.webmanifest', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== self.location.origin) return;
  e.respondWith(fetch(e.request.url, {cache: 'no-store', credentials: 'same-origin'}).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(u.pathname, copy)); }
      return r; })
    .catch(() => caches.match(u.pathname).then(r => r || caches.match(e.request, {ignoreSearch: true}))
      .then(r => r || caches.match(new URL('note.html', self.registration.scope).pathname))));
});
