// ファイルを更新したら v1 を v2、v3… と変える
const CACHE = 'suika-tap-v12';
const FILES = ['./', 'index.html', 'three.min.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k.startsWith('suika-tap-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const save = (req, res) => {
  if (res.ok || res.type === 'opaque') {
    const copy = res.clone();
    caches.open(CACHE).then(c => c.put(req, copy));
  }
  return res;
};

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.mode === 'navigate') {
    // ページ本体:新しい版を優先し、圏外なら保存済みを使う
    e.respondWith(fetch(req).then(r => save(req, r)).catch(() => caches.match('index.html')));
  } else {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => save(req, r))));
  }
});
