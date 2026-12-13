/* Bản cũ của app từng nằm ở thư mục gốc. Tệp này gỡ service worker cũ đó và xóa bộ nhớ đệm cũ,
   để thư mục gốc hiện trang giới thiệu mới. App giờ nằm ở app/ với service worker riêng. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter((k) => k.startsWith('pldc-app-v1.0') || k === 'pldc-theory-v1').map((k) => caches.delete(k)));
    await self.registration.unregister();
    const cs = await self.clients.matchAll({ type: 'window' });
    cs.forEach((c) => c.navigate(c.url));
  })());
});
