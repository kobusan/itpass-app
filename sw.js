/* 오프라인용 서비스 워커 (내용 고정)
   - 언제나 서버에서 먼저 새로 받음 (note.html도 같은 이름 그대로 최신으로 바뀜)
   - 받은 파일은 주소 뒤의 ?v=… 를 떼고 저장해 두었다가, 인터넷이 없을 때만 씀 */
const CACHE = 'itpass-app';
const FILES = ['./', './index.html', './note.html', './notes.html', './manifest.webmanifest', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => caches.open(CACHE)).then(c => c.keys().then(rs => Promise.all(rs.filter(r => r.url.indexOf('/kakomon/') >= 0).map(r => c.delete(r)))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== self.location.origin) return;
  // 12/12 분야별 문제 파일(크기가 큼)은 저장소에 복사하지 않고 그대로 받음 — 폰 저장 한도 때문에 실패하지 않게. 인터넷이 없으면 예전에 저장된 것만 씀
  if (u.pathname.indexOf('/kakomon/') >= 0) { e.respondWith(fetch(e.request).catch(() => caches.match(u.pathname).then(r => r || Response.error()))); return; }
  e.respondWith(fetch(e.request.url, {cache: 'no-store', credentials: 'same-origin'}).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(u.pathname, copy)); }
      return r; })
    .catch(() => caches.match(u.pathname).then(r => r || caches.match(e.request, {ignoreSearch: true}))
      .then(r => r || caches.match(new URL('note.html', self.registration.scope).pathname))));
});
