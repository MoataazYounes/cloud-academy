const CACHE = 'cloud-academy-v32';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
self.addEventListener('message', e => { const m = e.data || {}; if (m.t === 'tok' && m.tok && /^https:/.test(m.api || '')) e.waitUntil(caches.open('ca-meta').then(c => c.put('/__meta', new Response(JSON.stringify({ tok: m.tok, api: m.api }))))); });
self.addEventListener('push', e => {
  e.waitUntil((async () => {
    let body = 'You have a new alert in CLOUD Academy.', h = '#home';
    try {
      const r = await (await caches.open('ca-meta')).match('/__meta');
      if (r) { const m = await r.json(); const x = await fetch(m.api, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ fn: 'pushPeek', tok: m.tok }) }).then(y => y.json());
        if (x && x.items && x.items.length) { body = x.items.map(i => i.t).join('\n'); h = x.items[0].h || '#home'; } }
    } catch (err) {}
    await self.registration.showNotification('CLOUD Academy', { body, icon: 'icon-192.png', badge: 'icon-192.png', tag: 'ca-alert', renotify: true, data: { h } });
  })());
});
self.addEventListener('notificationclick', e => { e.notification.close(); const h = (e.notification.data && e.notification.data.h) || '#issues'; const u = new URL('./' + (h.startsWith('#') ? h : '#' + h), self.registration.scope).href; e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { for (const c of cs) { if ('focus' in c) { c.focus(); if ('navigate' in c) c.navigate(u); return; } } return clients.openWindow(u); })); });
