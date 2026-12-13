/* Lưu app để dùng khi không có mạng. Đổi VERSION mỗi lần cập nhật app. */
const VERSION = 'pldc-app-v1.4.0';
const THEORY = 'pldc-theory-v2';
const CORE = ['./', 'index.html', 'app.css', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'apple-touch-icon.png', 'data/questions.json', 'data/theory.json', 'data/cheatsheet.html'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => (k.startsWith('pldc-app-') && k !== VERSION) || (k.startsWith('pldc-theory-') && k !== THEORY)).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.url.includes('.pdf')) return; // để trình duyệt tự tải file PDF
  const isTheory = req.url.includes('/assets/theory/');
  e.respondWith((async () => {
    if (isTheory) {
      const th = await caches.open(THEORY);
      const got = await th.match(req);
      if (got) return got;
      const res = await fetch(req);
      if (res.ok) th.put(req, res.clone());
      return res;
    }
    // các tệp app: lấy bản mới từ mạng trước để cập nhật ngay, mất mạng thì dùng bản đã lưu
    const hit = caches.match(req, { ignoreSearch: true });
    try {
      const res = await Promise.race([fetch(req, { cache: 'no-cache' }), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 5000))]);
      if (res.ok) (await caches.open(VERSION)).put(req, res.clone());
      return res;
    } catch (err) {
      return (await hit) || new Response('Offline', { status: 503 });
    }
  })());
});
