// Service worker: works offline after the first visit.
// data.json is network-first (fresh results when online, last copy when offline);
// everything else is cache-first with a background refresh.
const CACHE = 'hpj-v2.152';
const CORE = [
  './', './index.html', './manifest.webmanifest', './data.json', './crests.json', './photos.json',
  './icons/icon-192.png', './icons/icon-512.png', './icons/notify-badge.png',
  './version.js', './vendor/capacitor.js', './css/app.css', './css/looks.css', './css/air.css', './css/skeleton.css', './css/worlds.css', './css/replay.css', './css/prime.css', './css/three.css', './css/mono.css', './css/studio.css', './js/pages/worlds/album.js', './js/pages/worlds/base.js', './js/pages/worlds/index.js', './js/pages/worlds/line.js', './js/pages/worlds/liquid.js', './js/pages/worlds/neu.js', './js/pages/worlds/night.js', './js/pages/worlds/paper.js', './js/pages/worlds/replay.js', './js/pages/worlds/tifo.js', './fonts/prime-hebrew-wdth.woff2', './fonts/prime-latin-wdth.woff2', './fonts/prime-latin-ext-wdth.woff2', './fonts/ibm-plex-sans-hebrew-hebrew-500-normal.woff2', './fonts/ibm-plex-sans-hebrew-hebrew-700-normal.woff2', './fonts/ibm-plex-sans-hebrew-latin-500-normal.woff2', './fonts/ibm-plex-sans-hebrew-latin-700-normal.woff2', './fonts/assistant-hebrew-800-normal.woff2', './fonts/assistant-latin-800-normal.woff2', './fonts/david-libre-hebrew-400-normal.woff2', './fonts/david-libre-hebrew-700-normal.woff2', './fonts/david-libre-latin-400-normal.woff2', './fonts/david-libre-latin-700-normal.woff2', './fonts/frank-ruhl-libre-hebrew-700-normal.woff2', './fonts/frank-ruhl-libre-latin-700-normal.woff2', './fonts/heebo-hebrew-200-normal.woff2', './fonts/heebo-hebrew-900-normal.woff2', './fonts/heebo-latin-200-normal.woff2', './fonts/heebo-latin-900-normal.woff2', './fonts/secular-one-hebrew-400-normal.woff2', './fonts/secular-one-latin-400-normal.woff2', './fonts/varela-round-hebrew-400-normal.woff2', './fonts/varela-round-latin-400-normal.woff2', './fonts/sofia-sans-extra-condensed-latin-500-normal.woff2', './fonts/sofia-sans-extra-condensed-latin-800-normal.woff2', './fonts/karantina-hebrew-400-normal.woff2', './fonts/karantina-latin-400-normal.woff2', './fonts/karantina-latin-ext-400-normal.woff2', './fonts/karantina-hebrew-700-normal.woff2', './fonts/karantina-latin-700-normal.woff2', './fonts/karantina-latin-ext-700-normal.woff2', './icons/club-logo.png', './js/main.js', './js/core/env.js', './js/core/design.js', './js/core/i18n.js', './js/core/net.js', './js/data/constants.js', './js/data/crest-map.js', './js/data/team-names.js', './js/data/store.js', './js/data/names.js', './js/data/s365.js', './js/data/basket.js', './js/data/euro.js', './js/data/media.js', './js/data/live.js', './js/data/updates.js', './js/data/refresh.js', './js/data/tickets.js', './js/data/club.js', './js/ui/html.js', './js/ui/icons.js', './js/ui/kit.js', './js/ui/skeleton.js', './js/ui/score.js', './js/features/notify.js', './js/features/story.js', './js/features/liquid.js', './js/pages/home.js', './js/pages/air.js', './js/pages/looks/common.js', './js/pages/looks/cal.js', './js/pages/looks/season.js', './js/data/season.js', './js/data/holidays.js', './js/pages/schedule.js', './js/pages/standings.js', './js/pages/game.js', './js/pages/roster.js', './js/pages/mytickets.js', './js/pages/external.js', './js/pages/settings.js', './js/pages/drawer.js', './js/pages/updategate.js', './vendor/noto-sans-hebrew.css', './bg/pattern-light.jpg', './bg/pattern-dark.jpg', './bg/pattern-light.webp', './bg/pattern-dark.webp', './vendor/mp4-muxer.js', './vendor/fonts/noto-sans-hebrew-vf.woff2', './vendor/react.production.min.js', './vendor/react-dom.production.min.js', './vendor/htm.umd.js'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(CORE.map(u => c.add(u)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === location.origin;
    if (!sameOrigin) return; // photos/crests from other sites: let the browser handle them
  if (sameOrigin && (url.pathname.endsWith('/data.json') || req.mode === 'navigate')) {
    const key = req.mode === 'navigate' ? './index.html' : './data.json';
    // no-store: always take the newest version from the server (GitHub Pages caches HTML for 10 minutes)
    e.respondWith(fetch(req, { cache: 'no-store' }).then(r => {
      if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(key, cp)); }
      return r;
    }).catch(() => caches.match(key)));
    return;
  }
  e.respondWith(caches.match(req).then(hit => {
    const net = fetch(req).then(r => {
      if (r.ok || r.type === 'opaque') { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); }
      return r;
    }).catch(() => hit);
    return hit || net;
  }));
});

// Tapping a notification opens (or focuses) the app.
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) if ('focus' in c) return c.focus();
    return self.clients.openWindow('./');
  }));
});
