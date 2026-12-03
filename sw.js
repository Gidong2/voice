// משק גרתי – מקבל איש קשר ששותף מאנשי הקשר ("שתף" ← "משק גרתי"), שומר אותו, ופותח את הדף במצב שיתוף
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method === 'POST' && url.pathname.endsWith('/share')) {
    e.respondWith((async () => {
      let text = '';
      try {
        const fd = await e.request.formData();
        const f = fd.get('contact');
        if (f && typeof f !== 'string') text = await f.text();
        if (!text) text = [fd.get('title'), fd.get('text')].filter(Boolean).join('\n');
      } catch (err) {}
      const cache = await caches.open('share');
      await cache.put('shared-contact', new Response(text));
      return Response.redirect(new URL('./?mode=share', self.registration.scope).href, 303);
    })());
  }
});
