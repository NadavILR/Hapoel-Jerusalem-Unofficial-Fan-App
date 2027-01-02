// Service worker: works offline after the first visit.
// data.json is network-first (fresh results when online, last copy when offline);
// everything else is cache-first with a background refresh.
const CACHE = 'hpj-v3.24';
const CORE = [
  './', './index.html', './manifest.webmanifest', './data.json', './crests.json', './photos.json',
  './pl/26038.webp', './pl/26039.webp', './pl/26040.webp', './pl/26041.webp', './pl/26042.webp', './pl/26043.webp', './pl/26044.webp', './pl/26045.webp', './pl/26046.webp', './pl/26047.webp', './pl/26048.webp', './pl/26049.webp', './pl/26132.webp', './pl/26156.webp', './pl/27222.webp',
  './crests/10884-d.webp', './crests/10884.webp', './crests/27923.webp', './crests/632.webp', './crests/633.webp', './crests/635-d.webp', './crests/635.webp', './crests/641.webp', './crests/652.webp', './crests/654.webp', './crests/686.webp', './crests/91167.webp', './crests/9900.webp',
  './crests/1043-d.webp', './crests/1043.webp', './crests/10504-d.webp', './crests/10504.webp', './crests/1052-d.webp', './crests/1052.webp', './crests/10590.webp', './crests/11776-d.webp', './crests/11776.webp', './crests/11778-d.webp', './crests/11778.webp', './crests/11794-d.webp', './crests/11794.webp', './crests/12439.webp', './crests/12440.webp', './crests/14051.webp', './crests/17443.webp', './crests/17467-d.webp', './crests/17467.webp', './crests/21208-d.webp', './crests/21208.webp', './crests/217.webp', './crests/24779-d.webp', './crests/24779.webp', './crests/283-d.webp', './crests/283.webp', './crests/378-d.webp', './crests/378.webp', './crests/380.webp', './crests/49974.webp', './crests/50290.webp', './crests/542.webp', './crests/5510-d.webp', './crests/5510.webp', './crests/5520-d.webp', './crests/5520.webp', './crests/6351-d.webp', './crests/6351.webp', './crests/6384.webp', './crests/6782-d.webp', './crests/6782.webp', './crests/6951.webp', './crests/7023.webp', './crests/96062-d.webp', './crests/96062.webp', './crests/969-d.webp', './crests/969.webp', './crests/9899-d.webp', './crests/9899.webp',
  './icons/icon-192.png', './icons/icon-512.png', './icons/notify-badge.png',
  './version.js', './vendor/capacitor.js', './css/app.css', './css/looks.css', './css/air.css', './css/skeleton.css', './css/worlds.css', './css/studio.css', './css/head.css', './css/notes.css', './css/bracket.css', './css/motion.css', './css/about.css', './css/controls.css', './css/spacing.css', './css/headscore.css', './css/wide.css', './css/opening.css', './css/gate.css', './js/pages/updatetest.js', './js/opening.js', './js/core/theme.js', './js/ui/spot.js', './js/data/clips.js', './js/data/clip-list.js', './js/opening-gl.js', './js/opening.frag', './icons/opening-color.png', './icons/opening-height.png', './js/pages/about.js', './js/data/history.js', './js/ui/trophies.js', './js/pages/worlds/album.js', './js/pages/worlds/base.js', './js/pages/worlds/index.js', './fonts/prime-hebrew-wdth.woff2', './fonts/prime-latin-wdth.woff2', './fonts/prime-latin-ext-wdth.woff2', './fonts/secular-one-hebrew-400-normal.woff2', './fonts/secular-one-latin-400-normal.woff2', './fonts/secular-one-digits-tab.woff2', './fonts/sofia-sans-extra-condensed-latin-500-normal.woff2', './fonts/sofia-sans-extra-condensed-latin-800-normal.woff2', './icons/club-logo.png', './icons/crest-1943.webp', './icons/crest-1991.webp', './icons/crest-1999.webp', './icons/crest-2014.webp', './js/main.js', './js/core/env.js', './js/core/wide.js', './js/core/design.js', './js/core/i18n.js', './js/core/net.js', './js/data/constants.js', './js/data/crest-map.js', './js/data/team-names.js', './js/data/store.js', './js/data/names.js', './js/data/s365.js', './js/data/basket.js', './js/data/euro.js', './js/data/media.js', './js/data/live.js', './js/data/demo.js', './js/data/updates.js', './js/data/refresh.js', './js/data/tickets.js', './js/data/club.js', './js/ui/html.js', './js/ui/icons.js', './js/ui/kit.js', './js/ui/skeleton.js', './js/ui/motion.js', './js/ui/score.js', './js/features/notify.js', './js/features/story.js', './js/features/story-art.js', './js/pages/home.js', './js/pages/air.js', './js/pages/looks/common.js', './js/pages/looks/cal.js', './js/pages/looks/season.js', './js/data/season.js', './js/data/holidays.js', './js/pages/schedule.js', './js/pages/standings.js', './js/pages/game.js', './js/pages/roster.js', './js/pages/mytickets.js', './js/pages/external.js', './js/pages/settings.js', './js/pages/drawer.js', './js/pages/updategate.js', './vendor/noto-sans-hebrew.css', './bg/pattern-light.jpg', './bg/pattern-dark.jpg', './bg/pattern-light.webp', './bg/pattern-dark.webp', './vendor/mp4-muxer.js', './vendor/fonts/noto-sans-hebrew-vf.woff2', './vendor/react.production.min.js', './vendor/react-dom.production.min.js', './vendor/htm.umd.js'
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
