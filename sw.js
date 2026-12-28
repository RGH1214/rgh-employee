/* RGH Employee Management — service worker.
   Caches only the app screens (HTML/CSS/JS/icons) so the app opens fast.
   Data (attendance, leave, salary, chat) is NEVER cached: it always needs internet.
   Also shows phone notifications (Firebase Cloud Messaging) when the app is closed. */
const CACHE = 'rgh-app-v34';
const SHELL = ['./', './index.html', './styles.css', './app.js', './extras.js', './config.js', './manifest.json',
  './icons/icon-192.png', './icons/icon-512.png', './icons/favicon-64.png'];
try { importScripts('./config.js'); } catch (e) {}
const FB = (self.RGH_CONFIG && self.RGH_CONFIG.FIREBASE) || {};
if (FB.apiKey && FB.projectId && FB.messagingSenderId && FB.appId) {
  try {
    importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js', 'https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
    firebase.initializeApp({ apiKey: FB.apiKey, authDomain: FB.authDomain, projectId: FB.projectId, messagingSenderId: FB.messagingSenderId, appId: FB.appId });
    firebase.messaging();   // messages with a notification part are shown automatically
  } catch (e) {}
}
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;   // API calls go straight to the network
  const isPage = e.request.mode === 'navigate';
  if (/[?&]v=\d/.test(url.search) || /\/icons\//.test(url.pathname)) {      // versioned files never change: phone copy first (fast)
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return res; })));
    return;
  }
  if (isPage) {                                                               // the page: show the saved copy at once, check for a new one in the background
    const key = './index.html';
    e.respondWith(caches.match(key).then(hit => {
      const net = fetch(e.request, { cache: 'no-cache' }).then(async res => {
        if (res.ok) {
          const text = await res.clone().text(), old = hit ? await hit.clone().text() : '';
          await caches.open(CACHE).then(x => x.put(key, res.clone()));
          if (hit && text !== old) self.clients.matchAll({ type: 'window' }).then(l => l.forEach(c => c.postMessage({ updated: true })));
        }
        return res;
      }).catch(() => hit);
      if (hit) { e.waitUntil(net); return hit; }
      return net.then(r => r || caches.match(key));
    }));
    return;
  }
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(res => {       // anything else: network first
    const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
});
self.addEventListener('notificationclick', e => {
  const n = e.notification; n.close();
  const page = (n.data && (n.data.page || (n.data.FCM_MSG && n.data.FCM_MSG.data && n.data.FCM_MSG.data.page))) || '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) { if ('focus' in c) { c.postMessage({ page }); return c.focus(); } }
    return self.clients.openWindow('./#' + page);
  }));
});
