/* מעטפת האפליקציה: כותרת, סרגל ניווט, תפריט "עוד", לייב, התראות, תזכורות, עדכונים וחיבור לחלק הנייטיב */
import { html, useState, useEffect, useRef, useCallback, useLayoutEffect, cx, portal } from './ui/html.js';
import './core/wide.js';
import { Icon } from './ui/icons.js';
import { Skeletal } from './ui/skeleton.js';
import { AppCtx, useDB, Crest, VIDC, Sheet, Skel } from './ui/kit.js';
import { storyImage } from './features/story.js';
import { HeadScore } from './ui/score.js';
import { isEn, lang, namesEn, teamNameHe } from './core/i18n.js';
import './core/design.js';
import { NATIVE, LS, H, MIN, plug, SEASON, fmt, every, visible } from './core/env.js';
import { ME, LINKS, PF0 } from './data/constants.js';
import { DB, markResult, liveGsCache, egCode, compLabel, crestNet, jerseyMap, changed, gsOf } from './data/store.js';
import { refresh, prime, loadOnce, status } from './data/refresh.js';
import { gsScan, squadOf } from './data/s365.js';
import { hlScan } from './data/media.js';
import { pollLive, savedLive, saveLive } from './data/live.js';
import { mkDemo, demoNames, demoRun, demoAt, demoSoon, STEP } from './data/demo.js';
import { checkUpdate } from './data/updates.js';
import { NT, LN, permOf, syncReminders, deviceNotify, firedOnce } from './features/notify.js';
import Home, { carHome } from './pages/home.js';
import Schedule from './pages/schedule.js';
import Standings from './pages/standings.js';
import Roster, { Player } from './pages/roster.js';
import Game from './pages/game.js';
import MyTickets from './pages/mytickets.js';
import External, { FR, EXT } from './pages/external.js';
import * as air from './pages/air.js';
import { WORLDS } from './pages/worlds/index.js';
import { getDesign, isAir } from './core/design.js';
import { StatsPage, ClipsPage, NewsPage } from './pages/looks/season.js';
import { AboutPage } from './pages/about.js';
import Settings from './pages/settings.js';
import Drawer from './pages/drawer.js';
import UpdateGate from './pages/updategate.js';

/* מצב כהה / בהיר לפי המכשיר */
const mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
const applyTheme = () => { const d = !!(mq && mq.matches); document.documentElement.classList.toggle('dark', d); const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = d ? '#282828' : '#FFFFFF'; };
applyTheme(); if (mq) (mq.addEventListener ? mq.addEventListener('change', applyTheme) : mq.addListener(applyTheme));
/* כמה גללו: הסינון בכותרת מתכווץ */
let sq = 0; addEventListener('scroll', () => { if (sq) return; sq = requestAnimationFrame(() => { sq = 0; document.documentElement.classList.toggle('scrolled', scrollY > 24); }); }, { passive: true });

const NAV = [['home', 'בית', 'home'], ['sched', 'משחקים', 'cal'], ['stand', 'טבלאות', 'table'], ['roster', 'סגל', 'users'], ['more', 'עוד', 'more']];
const MORE = [['mytix', 'הכרטיסים שלי', 'qr', 'כרטיסים ומנויים ששמרת'], ['tix', 'כרטיסים', 'tix', 'רכישת כרטיסים למשחקים'], ['shop', 'חנות', 'bag', 'החנות הרשמית'], ['mem', 'מנוי', 'card', 'אזור המנויים']];
/* עמודי הנתונים (pages/looks/season.js) */
const DATA = [['stats', 'סטטיסטיקה', 'chart', 'העונה במספרים'], ['clips', 'תקצירים', 'play', 'כל תקצירי העונה'], ['news', 'חדשות', 'news', 'כל הכתבות מהמועדון'], ['about', 'אודות המועדון', 'cup', 'היסטוריה ותארים']];
const TITLES = { stats: 'סטטיסטיקה', clips: 'תקצירים', news: 'חדשות המועדון', about: 'אודות המועדון', stick: 'אלבום המדבקות', more: 'עוד', sched: 'משחקים ותוצאות', stand: 'טבלאות', roster: 'סגל הקבוצה', mytix: 'הכרטיסים שלי', tix: 'כרטיסים', shop: 'חנות המועדון', mem: 'מנוי ואזור אישי' };
const TK = () => plug('Tickets');
/* העמודים שנפתחים מעמוד "עוד" – כפתור החזרה שלהם מחזיר לשם */
const SUB = ['mytix', 'tix', 'shop', 'mem', 'stats', 'clips', 'news', 'about', 'stick'], SITES = ['tix', 'shop', 'mem'], isStore = k => k === 'tix' || k === 'shop';

/* משיכה למטה לרענון */
const PULL = '#hd .logo, main.wrap, .pull-bar';
function PullRefresh({ onRefresh, off, onShow }) {
  const [d, setD] = useState(0), [busy, setBusy] = useState(false), st = useRef(null), offR = useRef(off), fnR = useRef(onRefresh), busyR = useRef(false), dR = useRef(0), topR = useRef(0);
  offR.current = off; fnR.current = onRefresh;
  const set = v => { dR.current = v; setD(v); };
  useEffect(() => {
    const start = e => { if (offR.current || busyR.current || window.scrollY > 0 || e.touches.length !== 1) return; for (let el = e.target; el && el !== document.body; el = el.parentElement) if (el.scrollTop > 0) return; const t = e.touches[0]; st.current = { x: t.clientX, y: t.clientY, on: false }; };
    const move = e => {
      const s = st.current; if (!s) return; const t = e.touches[0], dy = t.clientY - s.y, dx = t.clientX - s.x;
      if (!s.on) { if (dy > 8 && dy > Math.abs(dx) * 1.5 && window.scrollY <= 0) { s.on = true; const h = document.getElementById('hd'); topR.current = h ? h.getBoundingClientRect().bottom : 0; } else if (Math.abs(dx) > 8 || dy < -4) { st.current = null; return; } else return; }
      set(Math.max(0, Math.min(120, dy * .5))); if (e.cancelable) e.preventDefault();
    };
    const end = () => { const s = st.current; st.current = null; if (!s || !s.on) return; if (dR.current >= 64) { busyR.current = true; setBusy(true); set(64); const t0 = Date.now(); Promise.resolve().then(() => fnR.current()).catch(() => { }).finally(() => setTimeout(() => { busyR.current = false; setBusy(false); set(0); }, Math.max(0, 700 - (Date.now() - t0)))); } else set(0); };
    addEventListener('touchstart', start, { passive: true }); addEventListener('touchmove', move, { passive: false }); addEventListener('touchend', end); addEventListener('touchcancel', end);
    return () => { removeEventListener('touchstart', start); removeEventListener('touchmove', move); removeEventListener('touchend', end); removeEventListener('touchcancel', end); };
  }, []);
  /* במקום אייקון שצף: סמל המועדון בכותרת מסתובב עם המשיכה, פס אדום מתחת לכותרת מתמלא עד נקודת הרענון,
     והתוכן יורד מעט עם האצבע. בזמן הרענון הסמל קופץ כמו כדור בכדרור והפס זורם */
  useLayoutEffect(() => {
    const de = document.documentElement, k = Math.min(d / 64, 1.4);
    /* רק על מה שזז עם האצבע, ולא על כל המסמך: אחרת כל הסגנונות מחושבים מחדש בכל תזוזה */
    document.querySelectorAll(PULL).forEach(e => e.style.setProperty('--pull', String(busy ? 1 : k)));
    de.classList.toggle('pulling', !!st.current && d > 0 && !busy);
    de.classList.toggle('pull-on', d > 0 || busy);
    de.classList.toggle('pull-ready', d >= 64 && !busy);
    de.classList.toggle('refreshing', busy); onShow(busy || d >= 32);
  }, [d, busy]);
  useEffect(() => () => { const de = document.documentElement; de.classList.remove('pulling', 'pull-on', 'pull-ready', 'refreshing'); document.querySelectorAll(PULL).forEach(e => e.style.removeProperty('--pull')); }, []);
  return d || busy ? html`<div class="pull-bar" aria-hidden="true"></div>` : null;
}

function App() {
  useDB();
  /* פתיחה ישירה ללשונית (#sched וכו׳ – מסרגל הניווט שמעל אתר הכרטיסים) */
  const [pg, setPg] = useState(() => { const h = (location.hash || '').slice(1); try { if (h) history.replaceState(null, '', location.pathname + location.search); } catch (e) { } return ['sched', 'stand', 'roster', 'mytix', 'shop', 'mem'].includes(h) ? h : 'home'; });
  useEffect(() => { const f = () => { const h = (location.hash || '').slice(1); if (['home', 'sched', 'stand', 'roster', 'mytix'].includes(h)) { retR.current = false; setPg(h); setGame(null); setPlayer(null); window.scrollTo(0, 0); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { } } }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  const [arg, setArg] = useState(null), [game, setGame] = useState(null), [player, setPlayer] = useState(null), [menu, setMenu0] = useState(false), [menuOut, setMenuOut] = useState(false), [settings, setSettings] = useState(false), [drawer, setDrawer] = useState(false), [upd, setUpd] = useState(null);
  /* כל עמוד נפתח בראש העמוד: גם אחרי שהתוכן שלו נטען. רק "חזרה" מעמוד משחק ללוח המשחקים משחזרת את המקום שבו היו */
  const retR = useRef(false);
  useLayoutEffect(() => { try { history.scrollRestoration = 'manual'; } catch (e) { } }, []);
  /* כל עמוד נפתח בראש העמוד: גוללים למעלה מיד, ושוב כמה פעמים בשבריר השנייה הראשון (אם התוכן עוד משנה גובה) – אלא אם המשתמש כבר גולל */
  useLayoutEffect(() => {
    const keep = () => isAir() && retR.current && pg === 'home' && !game && !player || (isAir() || WORLDS[getDesign()]) && pg === 'sched' && !game && !player || retR.current && ['sched', 'stats', 'clips', 'news', 'stick'].includes(pg) && !game && !player; if (keep()) return;
    let user = false; const u = () => { user = true; }, top = () => { if (!user && !keep() && window.scrollY) window.scrollTo(0, 0); };
    window.scrollTo(0, 0); addEventListener('touchstart', u, { passive: true }); addEventListener('wheel', u, { passive: true });
    const r = requestAnimationFrame(top), ts = [80, 200, 450].map(d => setTimeout(top, d));
    return () => { cancelAnimationFrame(r); ts.forEach(clearTimeout); removeEventListener('touchstart', u); removeEventListener('wheel', u); };
  }, [pg, arg, game && game.id, player && player[1]]);
  const [toasts, setToasts] = useState([]), [rem, setRem] = useState(() => LS.get('hpj-rem', {})), [notes, setNotes] = useState(() => LS.get('hpj-notes', [])), [pf, setPf] = useState(() => ({ ...PF0, ...LS.get('hpj-pf', {}) }));
  const [perm, setPerm] = useState(NATIVE ? 'default' : typeof Notification !== 'undefined' ? Notification.permission : 'denied');
  const [live, setLive] = useState(savedLive), liveR = useRef(live), demoR = useRef(null), [demo, setDemo] = useState(() => { const d = savedDemo(); demoR.current = d; return d && demoAt(d); }), [demoAsk, setDemoAsk] = useState(null), taps = useRef([]);
  useEffect(() => LS.set('hpj-notes', notes.slice(0, 30)), [notes]); useEffect(() => LS.set('hpj-pf', pf), [pf]); useEffect(() => LS.set('hpj-rem', rem), [rem]);
  /* הודעה בתוך האפליקציה: נכנסת מלמטה, ואחרי 3.5 שניות יוצאת (אנימציית יציאה) ורק אז יורדת */
  const toast = useCallback(t => { const id = Math.random(); setToasts(x => [...x.slice(-2), { id, t }]); setTimeout(() => setToasts(x => x.map(y => y.id === id ? { ...y, out: 1 } : y)), 3500); setTimeout(() => setToasts(x => x.filter(y => y.id !== id)), 3500 + 280); }, []);

  /* תפריט "עוד": כשנסגר נשאר על המסך לרגע לאנימציית הסגירה (ההפך של אנימציית הפתיחה) */
  const menuWas = useRef(false);
  /* useLayoutEffect: מתחלף לפני שהמסך מצויר – בלי פריים שבו התפריט נעלם ומופיע שוב */
  useLayoutEffect(() => { if (menuWas.current && !menu) { setMenuOut(true); const t = setTimeout(() => setMenuOut(false), 200); menuWas.current = false; return () => clearTimeout(t); } menuWas.current = menu; if (menu) setMenuOut(false); }, [menu]);
  /* ---------- נתונים ---------- */
  useEffect(() => { refresh(); loadOnce(); }, []);
  useEffect(() => DB.shape ? undefined : every(() => hlScan().then(n => { if (n) changed(); }).catch(() => { }), 10 * MIN), [DB.F.length, DB.shape]);
  useEffect(() => DB.shape ? undefined : every(() => gsScan().then(([n, res]) => { res.forEach(([id, r]) => markResult(id, r)); if (n) changed(); }).catch(() => { }), 15 * MIN), [DB.F.length, DB.shape]);

  /* ---------- התראות ---------- */
  useEffect(() => { const L = LN(); if (!L) return; L.checkPermissions().then(r => { const p = permOf(r); setPerm(p);
  }).catch(() => { }); }, []);
  /* פתיחה ראשונה באנדרואיד: המכשיר שואל על התראות ועל פעולה ברקע (AppActivity), והתוצאה מגיעה לכאן –
     ההתראות והמעקב ברקע מופעלים באפליקציה מיד */
  useEffect(() => { window.hpjFirstRun = granted => { setPerm(granted ? 'granted' : 'denied'); if (granted) setPf(x => ({ ...x, on: 1, bg: 1 })); }; return () => { delete window.hpjFirstRun; }; }, []);
  const nfR = useRef(); nfR.current = (t, c, k, m) => {
    if (pf.on === 0) return; if (k && !pf[k]) return; if (c && pf.comps && !pf.comps[c]) return;
    setNotes(n => [{ id: Date.now() + Math.random(), t, ts: Date.now(), r: 0 }, ...n].slice(0, 30)); toast(t);
    /* בזמן משחק החלק הנייטיב שולח בעצמו את עדכוני הרבעים (גם כשהאפליקציה סגורה) */
    if (!(k === 'quarter' && pf.live !== 0 && plug('LiveActivity'))) deviceNotify(t, m);
  };
  const notify = useCallback((t, c, k, m) => nfR.current(t, c, k, m), []);
  /* תזכורות בדפדפן (באנדרואיד – מתוזמנות במערכת) */
  useEffect(() => { if (LN() || DB.shape) return; const chk = () => { const now = Date.now(), fired = LS.get('hpj-fired', {}); let ch = 0; for (const f of DB.F) { if (!rem[f.id] || f.r || fired[f.id] || f.tbd) continue; if (now >= f.t - H && now < f.t) { fired[f.id] = 1; ch = 1; const m = NT.hour(f); notify(NT.line(m), f.c, 'hour', m); } } if (ch) LS.set('hpj-fired', fired); }; chk(); const i = setInterval(chk, 3e4); return () => clearInterval(i); }, [rem, DB.F, pf]);
  /* תזכורות שהוגדרו: הרשימה נשלחת שוב בכל עדכון של לוח המשחקים (שעה שהשתנתה, או שנקבעה סופית) ובכל שינוי בהגדרות.
     כשההתראות או התזכורות כבויות – רשימה ריקה */
  useEffect(() => { if (!LN() || DB.shape || !DB.F.length) return; syncReminders(pf.on !== 0 && pf.hour ? DB.F.filter(f => rem[f.id]) : []); }, [DB.F, rem, pf.hour, pf.on]);
  const togRem = f => { const on = !rem[f.id]; setRem(r => ({ ...r, [f.id]: on })); toast(on ? 'תזכורת שעה לפני המשחק הוגדרה' : 'התזכורת בוטלה'); };

  /* ---------- לייב: מ-10 דקות לפני שריקת הפתיחה ועד הסיום ---------- */
  /* מצב בדיקה: הצעד שמתאים לשעון, גם אחרי שהאפליקציה לא הייתה על המסך */
  useEffect(() => { if (!demo) return; const f = () => setDemo(demoR.current && demoAt(demoR.current)), i = setInterval(f, 500); document.addEventListener('visibilitychange', f); return () => { clearInterval(i); document.removeEventListener('visibilitychange', f); }; }, [!!demo]);
  useEffect(() => {
    if (DB.shape) return; let stop = false, tm = null;
    const tick = async () => {
      let wait = 60000;
      try {
        /* המשחק הבא שעוד לא נגמר: משחק ישן בלי תוצאה (נדחה, או שהתוצאה שלו לא הגיעה) לא חוסם את הלייב של המשחק של היום */
        const n = DB.F.filter(f => !f.r && f.t > Date.now() - 5 * H).sort((a, b) => a.t - b.t)[0];
        /* תוצאה בלייב שכבר לא שייכת למשחק שעוקבים אחריו – המשחק קיבל תוצאה ממקור אחר (למשל מהאתר של המועדון) לפני שהלייב
           ראה את הסיום, או שלא התקבל עדכון חצי שעה: מנקים אותה, כדי שהמשחק לא יוצג "בלייב" אחרי שנגמר, ועמוד המשחק יטען את
           המשחק המלא (כל הרבעים) מהמקור הרשמי */
        const cur = liveR.current;
        if (cur && cur.status === 'live') { const g = DB.F.find(f => f.id === cur.app); if (!g || g.r || !n || n.id !== g.id || Date.now() - (cur.at || 0) > 30 * MIN) { liveR.current = null; setLive(null); LS.set('hpj-live-L', null); } }
        if (n && Date.now() >= n.t - 10 * MIN && Date.now() < n.t + 5 * H && visible()) {
          wait = 20000; const t0 = Date.now(), prev = liveR.current, L = await pollLive(n, prev && prev.app === n.id ? prev : null).catch(() => null);
          if (L && !stop) {
            if (L.status === 'live') wait = n.c === 'euro' ? Math.max(250, 2000 - (Date.now() - t0)) : 3000; /* יורוקאפ: קצב קבוע של 2 שניות; שאר המפעלים כמו קודם */ else if (L.status === 'pre' && Math.abs(Date.now() - n.t) < 10 * MIN) wait = 5000;
            liveR.current = L; setLive(L); saveLive(L, n);
            /* "המשחק התחיל" – פעם אחת בכל משחק, ורק סביב שריקת הפתיחה (עד 45 דקות אחריה); פתיחת האפליקציה באמצע המשחק לא מודיעה שוב */
            if (L.status === 'live' && (!prev || prev.app !== n.id || prev.status !== 'live') && Date.now() < n.t + 45 * MIN && firedOnce('hpj-start', n.id)) { const m = NT.start(n); notify(NT.line(m), n.c, 'quarter', m); }
            if (L.status === 'end') {
              if (firedOnce('hpj-final', n.id)) { const m = NT.fin(n, L.r, (L.q || []).length > 4); notify(NT.line(m), n.c, 'quarter', m); }
              if (L.gs) { const c = liveGsCache(); c[n.id] = { ...L.gs, src: L.src }; LS.set('hpj-livegs' + (isEn() ? '-en' : ''), c); }
              markResult(n.id, L.r); hlScan().catch(() => { }); return;
            }
          }
        }
      } catch (e) { }
      if (!stop) tm = setTimeout(tick, wait);
    };
    tick(); const v = () => { if (document.visibilityState === 'visible') { clearTimeout(tm); tick(); } };
    document.addEventListener('visibilitychange', v);
    return () => { stop = true; clearTimeout(tm); document.removeEventListener('visibilitychange', v); };
  }, [DB.F]);
  const L = demo || live;

  /* ---------- חיבור לחלק הנייטיב: המשחקים הבאים לכרטיס הלייב ולווידג'ט ---------- */
  useEffect(() => {
    const P = plug('LiveActivity'); if (!P || !DB.ok) return;
    const sync = () => {
      const games = DB.F.filter(f => !f.r && !f.tbd && f.t > Date.now() - 3 * H && (!f.c || !pf.comps || pf.comps[f.c])).sort((a, b) => a.t - b.t).slice(0, 8)
        .map(f => ({ t: f.t, c: f.c || '', eg: f.c === 'euro' ? egCode(f) || 0 : 0, l: compLabel(f), o: teamNameHe(f.o), h: f.h ? 1 : 0, v: f.v || '', img: crestNet(f.o)[0] || '' }));
      P.sync({ on: pf.on !== 0 && pf.live !== 0, games, jer: jerseyMap(), bg: pf.bg === 1, quarter: !!pf.quarter, comps: pf.comps || {}, sched: pf.on !== 0 && !!pf.sched, lang: lang(), ...(isEn() ? { names: namesEn(Object.values(jerseyMap())) } : {}) }).then(() => P.group && P.group()).catch(() => { });
    };
    /* עדכוני לוח המשחקים שנשלחו כשהאפליקציה הייתה סגורה – גם למרכז ההתראות */
    const take = () => P.takeNotes && P.takeNotes().then(r => { const a = (r && r.notes) || []; if (a.length) setNotes(n => [...a.reverse().map(x => ({ id: x.ts + Math.random(), t: x.t, ts: x.ts, r: 0 })), ...n].slice(0, 30)); }).catch(() => { });
    sync(); take(); const v = () => { if (document.visibilityState === 'visible') { sync(); take(); } }; document.addEventListener('visibilitychange', v); return () => document.removeEventListener('visibilitychange', v);
  }, [DB.F, DB.ok, pf]);
  /* מצב בדיקה בחלק הנייטיב: המשחק כולו נשלח מראש, והטלפון מציג אותו לפי השעון (DemoService) – גם כשהאפליקציה סגורה */
  const demoSend = (L0, t0, first) => {
    const d = demoR.current = { t0, run: demoRun(L0) }, n = DB.F.find(f => f.id === L0.app), P = plug('LiveActivity'); LS.set('hpj-demo', { L0, t0 }); setDemo(demoAt(d));
    if (!P || !P.demoGame || !n) return;
    const me = { name: ME }, them = { name: teamNameHe(n.o), img: crestNet(n.o)[0] || null };
    P.demoGame({ game: { t0, every: STEP, t: n.t, c: n.c || '', comp: compLabel(n), home: n.h ? me : them, away: n.h ? them : me, steps: d.run.map(L => { const p = L.pbp[0]; return [L.st, L.clock, p ? (p.clock ? p.clock + ' · ' : '') + p.text : '', L.hs, L.as, +L.el.toFixed(2), L.status === 'end' ? 1 : 0]; }) } })
      .then(x => { if (!first || !x) return; if (x.shown === false) toast('כדי לראות את התוצאה בלייב במגש ההתראות יש לאשר התראות לאפליקציה בהגדרות המכשיר'); else if (x.alerts === false) toast('התראות המשחק כבויות בהגדרות, ולכן לא יישלחו גם במצב בדיקה'); }).catch(() => { });
  };
  const demoWas = useRef(false);
  useEffect(() => {
    if (demo) { if (!demoWas.current && demoR.current && demoR.current.L0) demoSend(demoR.current.L0, demoR.current.t0); demoWas.current = true; return; } // האפליקציה נפתחה מחדש באמצע הבדיקה
    if (!demoWas.current && !LS.get('hpj-demo', null)) return; demoWas.current = false; // גם כשהבדיקה נגמרה בזמן שהאפליקציה הייתה סגורה: הכרטיס יורד
    demoR.current = null; LS.set('hpj-demo', null); const P = plug('LiveActivity'); if (P && P.demoGame) P.demoGame({}).catch(() => { });
  }, [!!demo]);

  /* במצב בדיקה, כמו במשחק אמיתי: הודעה באפליקציה בתחילת המשחק ובסיומו (באנדרואיד ההתראות עצמן נשלחות מהחלק הנייטיב) */
  const demoSt = useRef(demo ? demo.status : '');
  useEffect(() => {
    const st = demo ? demo.status : '', was = demoSt.current; if (st === was) return; demoSt.current = st;
    const n = demo && DB.F.find(f => f.id === demo.app); if (!n || pf.on === 0 || !pf.quarter || (n.c && pf.comps && !pf.comps[n.c])) return;
    const m = st === 'end' ? NT.fin(n, demo.r, demo.qa.length > 4) : NT.start(n); toast(NT.line(m)); if (!(pf.live !== 0 && plug('LiveActivity'))) deviceNotify(NT.line(m), m);
  }, [demo]);

  /* ---------- ניווט ---------- */
  const botPx = () => { const n = document.getElementById('nav'); return Math.round((n ? n.offsetHeight : 64) * (window.devicePixelRatio || 1)); };
  /* האתר נפתח מתחת לכותרת של האפליקציה (בה "חזרה" במקום הסמל) */
  const topPx = () => { const h = document.getElementById('hd'); return Math.round((h ? h.getBoundingClientRect().bottom : 64) * (window.devicePixelRatio || 1)); };
  /* כרטיסים / חנות / מנוי באנדרואיד: חלון נייטיב לכל אתר (עם משיכה לרענון), מעל האפליקציה וסרגל הניווט גלוי מתחתיו */
  const OVL = { tix: LINKS.tickets, shop: EXT.shop, mem: EXT.mem }, isOvl = k => !!(TK() && OVL[k]);
  const ovlShow = (k, home) => { const T = TK(); if (T) return T.show({ key: k, url: OVL[k], bottom: botPx(), top: topPx(), home }); };
  useEffect(() => { const T = TK(); if (!T) return; /* הכרטיסים והחנות נטענים מראש ברקע, כך שהם נפתחים מיד */ let shopT; T.preload({ key: 'tix', url: OVL.tix }).catch(() => { }).then(() => { shopT = setTimeout(() => T.preload({ key: 'shop', url: OVL.shop }).catch(() => { }), 2500); }); let h; try { h = T.addListener('closed', e => { const k = (e && e.key) || 'tix'; setPg(x => x === k ? 'more' : x); }); } catch (e) { } return () => { clearTimeout(shopT); try { h && h.then ? h.then(r => r.remove()) : h && h.remove && h.remove(); } catch (e) { } }; }, []);
  const setMenu = v => { const T = TK(); if (v && isOvl(pg)) T.hide().catch(() => { }); if (!v && menu && isOvl(pg)) ovlShow(pg, false).catch(() => { }); setMenu0(v); };
  /* ret: חזרה (לא מעבר) – העמוד שנפתח משחזר את המקום שבו היו */
  const go = (p, a, ret) => {
    retR.current = ret === true; setMenu0(false); const T = TK();
    if (isOvl(p)) { ovlShow(p, pg === p).catch(() => location.assign(OVL[p])); setPg(p); setGame(null); setPlayer(null); return; }
    /* בדפדפן: אתרי הכרטיסים והחנות אוסרים הצגה בתוך אתר אחר – נפתחים בלשונית חדשה */
    if (isStore(p)) { window.open(OVL[p], '_blank', 'noopener'); return; }
    if (T) T.hide().catch(() => { });
    FR.n = 0; FR.skip = 0; plFrom.current = null; const set = () => { if (SUB.includes(p)) subFrom.current = pg === 'home' || pg === 'sched' ? pg : 'more'; setPg(p); setArg(a || null); setGame(null); setPlayer(null); window.scrollTo(0, 0); };
    if (isAir() && (p !== pg || game || player)) air.wipe(set, p, pg); else set();
  };
  /* "חזרה" בכותרת של אתר: קודם לעמוד הקודם בתוך האתר, ומהעמוד הראשון שלו – לעמוד "עוד" */
  const siteBack = () => { const T = TK(); if (isOvl(pg)) { T.back({ key: pg }).catch(() => go('more')); return; } if (FR.n > 1) { FR.n--; FR.skip++; history.back(); return; } go('more'); };
  /* מרכז ההתראות נפתח מעל האתר: החלון של האתר מוסתר בינתיים */
  useEffect(() => { if (!isOvl(pg)) return; const T = TK(); if (drawer) T.hide().catch(() => { }); else ovlShow(pg, false).catch(() => { }); }, [drawer]);
  const openGame = g => { retR.current = false; const T = TK(); if (isOvl(pg)) T.hide().catch(() => { }); setGame(g); window.scrollTo(0, 0); };
  /* מאיפה נפתח עמוד משנה: "חזרה" מחזיר לשם */
  const subFrom = useRef('more');
  const plFrom = useRef(null); // the page the player page was opened from (e.g. home): back returns there
  const openPlayer = p => { retR.current = false; setGame(null); plFrom.current = pg !== 'roster' ? pg : null; if (pg !== 'roster') setPg('roster'); setPlayer(p); window.scrollTo(0, 0); };
  const closePlayer = () => { const f = plFrom.current; plFrom.current = null; setPlayer(null); if (f) setPg(f); };
  const back = () => { retR.current = true; if (game) setGame(null); else if (player) closePlayer(); else if (SUB.includes(pg)) go(subFrom.current, null, subFrom.current === 'home'); };
  /* לחיצה על כרטיס הלייב במגש ההתראות או על ווידג'ט: האפליקציה נפתחת בעמוד המשחק. בווידג'טים של השעון גם: 2 – עמוד הבית, 3 – אודות המועדון */
  const openAt = t => { if (VIDC.close) VIDC.close(); if (t === 2 || t === 3) { setSettings(false); setDrawer(false); setDemoAsk(null); go(t === 2 ? 'home' : 'about'); return; }
    retR.current = false; const f = DB.F.slice().sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0], no = !f || Math.abs(f.t - t) > 6 * H; const T = TK(); if (T) T.hide().catch(() => { }); setSettings(false); setMenu0(false); setDrawer(false); setPlayer(null);
    /* התראה על כמה משחקים (t=1), או משחק שהמועד החדש שלו עוד לא נטען: לוח המשחקים */
    if (no) { setGame(null); setPg('sched'); window.scrollTo(0, 0); return; }
    setPg('home'); setGame(f); window.scrollTo(0, 0); };
  const openR = useRef(); openR.current = openAt;
  useEffect(() => { const P = plug('LiveActivity'); if (!P || !P.takeOpen || DB.shape) return; const f = () => P.takeOpen().then(r => { if (r && r.t) openR.current(+r.t); }).catch(() => { }); f(); const v = () => { if (document.visibilityState === 'visible') f(); }; document.addEventListener('visibilitychange', v); return () => document.removeEventListener('visibilitychange', v); }, [DB.ok]);

  /* ---------- עדכונים ---------- */
  const checkUpd = useCallback(async () => { const r = await checkUpdate(); if (r.s === 'new') setUpd(r.r); return r.s; }, []);
  useEffect(() => { if (!NATIVE) return; checkUpd(); const f = () => { if (document.visibilityState === 'visible') checkUpd(); }; document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f); }, []);
  useEffect(() => { if (!upd) return; setSettings(false); setDrawer(false); setMenu0(false); const T = TK(); if (T) T.hide().catch(() => { }); }, [upd]);

  /* ---------- כפתור "חזור" ---------- */
  const backR = useRef(); backR.current = () => {
    if (VIDC.close) { VIDC.close(); return true; } if (demoAsk) { setDemoAsk(demoAsk.list ? { g: demoAsk.g } : null); return true; } if (menu) { setMenu(false); return true; } if (settings) { setSettings(settings === 'notif'); return true; } if (drawer) { setDrawer(false); return true; }
    if (game || player || SUB.includes(pg)) { back(); return true; }
    if (pg !== 'home') { go('home', null, true); return true; } return false;
  };
  useEffect(() => { window.hpjBack = () => backR.current(); }, []);
  const atRoot = !demoAsk && !settings && !drawer && !game && !player && !menu && pg === 'home', skipPop = useRef(false);
  useEffect(() => { if (NATIVE) return; const f = () => { if (skipPop.current) { skipPop.current = false; return; } backR.current(); }; addEventListener('popstate', f); return () => removeEventListener('popstate', f); }, []);
  useEffect(() => { if (NATIVE) return; const marked = !!(history.state && history.state.hpj); try { if (!atRoot && !marked) history.pushState({ hpj: 1 }, ''); else if (atRoot && marked) { skipPop.current = true; history.back(); } } catch (e) { } }, [atRoot]);
  /* גלילה נעולה מאחורי מסכים מלאים */
  useEffect(() => { const lock = !!settings || !!upd; document.documentElement.style.overflow = lock ? 'hidden' : ''; }, [settings, upd]);

  /* ---------- מצב בדיקה של משחק לייב: 3 לחיצות על כפתור הבית בפס הניווט, בכל העיצובים. לפני ההתחלה בוחרים משחק, וכמה הארכות יהיו ---------- */
  const demoGs = DB.F.filter(f => !f.r && f.t > Date.now() - 4 * H).sort((a, b) => a.t - b.t); // הראשון – המשחק הבא, כמו במסך הבית
  const tapHome = () => {
    const t = Date.now(); taps.current = taps.current.filter(x => t - x < 700).concat(t); if (taps.current.length < 3) return; taps.current = [];
    if (demo) { demoR.current = null; setDemo(null); toast('מצב בדיקה כובה'); }
    else if (demoGs.length) setDemoAsk({ g: demoGs[0] });
  };
  const startDemo = ot => {
    const n = demoAsk && DB.F.find(f => f.id === demoAsk.g.id); setDemoAsk(null); if (n) { const L0 = mkDemo(n, gsOf, ot), t0 = Date.now(); demoSend(L0, t0, true); toast('מצב בדיקה: משחק מדומה מול ' + n.o); squadOf(n).then(s => { const d = demoR.current; if (d && d.t0 === t0 && demoSoon(demoAt(d))) demoSend(demoNames(L0, s), t0); }).catch(() => { }); }
  };

  /* ---------- גובה הכותרת (לכפתורי חזרה ולתוצאה הנצמדת) ---------- */
  useLayoutEffect(() => { const h = document.getElementById('hd'); if (!h) return; let was = ''; const set = () => { const v = h.getBoundingClientRect().height + 'px'; if (v !== was) document.documentElement.style.setProperty('--hdh', was = v); }; set(); let ro = null; try { ro = new ResizeObserver(set); ro.observe(h); } catch (e) { } return () => ro && ro.disconnect(); }, []);

  /* ---------- סטורי: בחירת גרסה וחיווי הכנה ---------- */
  const [pick, setPick] = useState(null), [busy, setBusy] = useState(null);
  const storyUI = { toast, pick: (g, kicker) => new Promise(done => setPick({ g, kicker, done })), busy: () => { setBusy(0); return { set: p => setBusy(p), done: () => setBusy(null) }; } };

  /* פס הלייב: בכל העמודים, חוץ מעמוד המשחק עצמו וממסך הבית (שם הכרטיס האדום כבר מציג את התוצאה) */
  const dockL = !upd && L && L.status === 'live' && !(game && game.id === L.app) && !(pg === 'home' && !game && !player) ? L : null, dockG = dockL ? DB.F.find(f => f.id === dockL.app) : null;
  useLayoutEffect(() => { document.documentElement.classList.toggle('ld-on', !!(dockL && dockG)); }, [!!(dockL && dockG)]);
  useEffect(() => { if (isOvl(pg) && !menu) { const x = ovlShow(pg, false); if (x && x.catch) x.catch(() => { }); } }, [!!(dockL && dockG)]);
  const navOn = pg === 'more' || SUB.includes(pg) ? 'more' : pg, navI = NAV.findIndex(x => x[0] === navOn), unread = notes.filter(n => !n.r).length, ext = pg === 'mem';
  const navGo = k => { go(k); if (k === 'home') tapHome(); };
  const A = { returning: () => retR.current, pg, go, navGo, openGame, openPlayer, back, toast, rem, togRem, notes, setNotes, pf, setPf, perm, setPerm, notify, live: L, refresh, checkUpdate: checkUpd, openSettings: () => setSettings(true), openNotifSettings: () => setSettings('notif'), openDrawer: () => setDrawer(true), storyUI };
  /* בעמוד משחק: המפעל והשלב ככותרת, והמשחק (בשמות המלאים) ככותרת משנה */
  const title = game ? compLabel(game) : player ? player[1] : TITLES[pg], gsub = game ? (game.h ? ME + ' – ' + game.o : game.o + ' – ' + ME) : '';
  const X = isAir() ? air : WORLDS[getDesign()];
  /* העיצוב הוחלף בהגדרות בזמן שעמוד המדבקות פתוח: רק באלבום יש עמוד כזה */
  useEffect(() => { if (pg === 'stick' && !(X && X.Stickers)) setPg('more'); });
  /* בעיצובים שיש להם עמודים משלהם "חזרה" הוא חץ בכותרת, רק בעמודים הפנימיים. בעמודים הראשיים (אלה שבפס הניווט) מופיע הסמל, כמו ב"ללא רקע" */
  const inner = !!(game || player || SUB.includes(pg));
  const page = game ? html`<${Game} g=${game} Hero=${X && X.GameHero}/>` : player ? html`<${Player} p=${player} Hero=${X && X.PlayerHero}/>` : X && pg === 'home' ? html`<${X.Home}/>` : X && pg === 'sched' ? html`<${X.Sched}/>` : X && pg === 'stand' ? html`<${X.Stand} arg=${arg}/>` : X && pg === 'roster' ? html`<${X.Squad}/>` : X && pg === 'more' ? html`<${X.Guide}/>` : pg === 'stick' ? (X && X.Stickers ? html`<${X.Stickers}/>` : null) : pg === 'home' ? html`<${Home}/>` : pg === 'sched' ? html`<${Schedule}/>` : pg === 'stand' ? html`<${Standings} arg=${arg}/>` : pg === 'roster' ? html`<${Roster}/>` : pg === 'more' ? html`<${MorePage} go=${go} settings=${() => setSettings(true)}/>` : pg === 'stats' ? html`<${StatsPage}/>` : pg === 'clips' ? html`<${ClipsPage}/>` : pg === 'news' ? html`<${NewsPage}/>` : pg === 'about' ? html`<${AboutPage}/>` : pg === 'mytix' ? html`<${MyTickets}/>` : isStore(pg) || isOvl(pg) ? html`<div class="t-s mu" style=${{ textAlign: 'center', padding: 40 }}>טוען את האתר…</div>` : html`<${External} k=${pg}/>`;
  /* בזמן משיכה לרענון (וגם בפתיחה): שלד שנבנה מהעמוד עצמו (ui/skeleton.js), ולכן הוא תמיד תואם לעמוד ולעיצוב. לפני שהנתונים נטענו העמוד
     נבנה מהעותק האחרון שנשמר (DB.shape). רק כשאין שום עותק והטעינה נמשכת יותר מרגע – מלבנים כלליים */
  const [pull, setPull] = useState(false), load = status.loading && !game && !player && ['home', 'sched', 'stand', 'roster', ...(DB.shape ? ['stats', 'clips', 'news', 'stick'] : [])].includes(pg), skel = load && !DB.ok && !DB.shape, sk = !skel && !isStore(pg) && (load || pull);
  const skeleton = pg === 'home' ? html`<div class="stack sk-late" aria-busy="true" aria-label="טוען"><div class="sk" style=${{ height: 420, borderRadius: 16 }}></div><div class="grid2"><div class="sk" style=${{ height: 92 }}></div><div class="sk" style=${{ height: 92 }}></div></div><div class="sk" style=${{ height: 260 }}></div></div>` : html`<${Skel} n=${8} h=${pg === 'roster' ? 120 : 64}/>`;

  return html`<${AppCtx.Provider} value=${A}>
    <${PullRefresh} onRefresh=${() => { carHome(); return refresh(); }} off=${!!(ext || drawer || settings || menu || upd || pg === 'more')} onShow=${setPull}/>
    <header id="hd" class="bar" data-pg=${game ? 'game' : player ? 'player' : pg}><div class="wrap">
      <div class="hd-in">${inner ? html`<button onClick=${SITES.includes(pg) && !game && !player ? siteBack : back} class="icon-btn hd-bk press" aria-label="חזרה"><${Icon} n="back" s=${22}/></button>` : html`<span class="lg"><img src="icons/club-logo.png" alt="הפועל ירושלים" class="logo"/></span>`}
        <div class="grow">${title ? html`<h1 class="ttl trunc" style=${{ margin: 0 }}>${title}</h1>${game ? html`<div class="sub trunc">${gsub}</div>` : player || pg === 'more' || SUB.includes(pg) ? null : html`<div class="sub">עונת ${SEASON}</div>`}` : html`<h1 class="ttl" style=${{ margin: 0 }}>${ME}</h1><span class="unofficial">אפליקציית אוהדים · לא רשמית</span>`}</div>
        ${pg === 'home' && !game && !player ? html`<button onClick=${() => setSettings(true)} class="icon-btn press" aria-label="הגדרות"><${Icon} n="cog" s=${22}/></button>` : null}
        <span id="hd-act"></span><button onClick=${() => setDrawer(true)} class="icon-btn press" aria-label=${'התראות' + (unread ? ', ' + unread + ' חדשות' : '')}><${Icon} n="bell" s=${22}/>${unread > 0 ? html`<span class="badge">${unread}</span>` : null}</button>
      </div>
      ${X && X.Top ? html`<${X.Top} on=${navOn} go=${go}/>` : null}<div id="hd-slot"></div></div></header>
    <div class="toasts" aria-live="polite">${toasts.map(t => html`<div key=${t.id} class=${cx('toast', t.out && 'out')}>${t.t}</div>`)}</div>
    <main class="wrap"><div key=${game ? 'g' + game.id : player ? 'p' + player[1] : 'p' + pg} data-k=${game ? 'g:' + game.id : player ? 'p:' + player[1] : pg} class=${ext ? '' : 'pg-in'}>${skel ? skeleton : null}${skel && pg === 'home' ? null : html`<${Skeletal} on=${sk} hidden=${skel}>${page}<//>`}</div></main>
    <nav id="nav" class="bar" aria-label="ניווט ראשי" ref=${el => { if (el) document.documentElement.style.setProperty('--navh', el.offsetHeight + 'px'); }}>
      ${dockL && dockG ? html`<button class="dock press" onClick=${() => openAt(dockG.t)} aria-label=${'משחק בלייב: ' + ME + ' ' + dockL.r[0] + ' – ' + dockL.r[1] + ' ' + dockG.o + '. לעמוד המשחק'}><${HeadScore} g=${dockG} L=${dockL}/></button>` : null}
      ${X && X.Remote ? html`<${X.Remote} pg=${pg} sub=${game ? 'g' : player ? 'p' : ''}/>` : html`${X ? X.Nav ? html`<${X.Nav} on=${navOn} go=${navGo}/>` : null : html`<div class="nav-in"><span class="nav-ind" style=${{ transform: `translateX(${(isEn() ? 1 : -1) * navI * 100}%)`, opacity: navI < 0 ? 0 : 1 }}></span>
        ${NAV.map(([k, l, ic]) => { const on = k === navOn; return html`<button key=${k} class=${cx('nav-b', on && 'on')} aria-current=${on && k !== 'more' ? 'page' : undefined} onClick=${() => navGo(k)}><span class="pill"><${Icon} n=${ic} s=${22} w=${on ? 2.3 : 2}/></span>${l}</button>`; })}</div>`}`}</nav>
    ${drawer ? html`<${Drawer} onClose=${() => setDrawer(false)}/>` : null}
    ${settings ? html`<${Settings} onClose=${() => setSettings(false)} subOpen=${settings === 'notif'} setSub=${v => setSettings(v ? 'notif' : true)}/>` : null}
    ${pick ? html`<${StoryPick} g=${pick.g} kicker=${pick.kicker} done=${v => { pick.done(v); setPick(null); }}/>` : null}
    ${demoAsk ? html`<${DemoPick} ask=${demoAsk} games=${demoGs} set=${setDemoAsk} start=${startDemo}/>` : null}
    ${busy != null ? html`<div class="glass-3 r-full t-s b" style=${{ position: 'fixed', left: '50%', transform: 'translateX(-50%)', bottom: 'calc(var(--navh, 72px) + 16px)', zIndex: 60, padding: '10px 18px' }}>מכין סרטון לסטורי… ${Math.round(busy * 100)}%</div>` : null}
    ${upd ? html`<${UpdateGate} u=${upd}/>` : null}
  <//>`;
}

/* עמוד "עוד": כפתורים גדולים בשני טורים, ובתחתית שורה אחת להגדרות. ממלאים את המסך */
function MorePage({ go, settings }) {
  /* מוצג ישירות במסך (לא בתוך העמוד, שיש לו אנימציית כניסה), כדי שהמרווחים יחושבו מהכותרת ומסרגל הניווט */
  return portal(html`<div class="more-grid x8 fade-in">${[...DATA, ...MORE].map(([k, l, ic, sub]) => html`<button key=${k} onClick=${() => go(k)} class="more-b glass press">
    <span class="ic-circle" style=${{ width: 64, height: 64 }}><${Icon} n=${ic} s=${30}/></span>
    <span class="t-l xb">${l}</span><span class="t-s mu">${sub}</span></button>`)}
    <button onClick=${settings} class="more-b more-set glass press"><span class="ic-circle"><${Icon} n="cog" s=${22}/></span><span class="t-l xb">הגדרות</span></button></div>`);
}

/* בדיקה שהתחילה לפני שהאפליקציה נסגרה ועוד לא נגמרה */
const savedDemo = () => { try { const x = LS.get('hpj-demo', null); if (!x || !x.L0 || !DB.F.some(f => f.id === x.L0.app)) return null; const d = { L0: x.L0, t0: x.t0, run: demoRun(x.L0) }; if (demoAt(d)) return d; } catch (e) { } return null; };
/* מצב בדיקה: איזה משחק, ומתי הוא ייגמר. בחירת הסיום מתחילה אותו */
const DemoRow = ({ f, on, now, ic, tap }) => html`<button ref=${now} class=${cx('li press', on && 'on')} aria-pressed=${on == null ? undefined : String(on)} onClick=${tap}><${Crest} n=${f.o} s=${36}/>
    <span class="grow"><span class="li-t">${(f.h ? 'מול ' : 'אצל ') + f.o}</span><span class="li-s">${fmt.dmy(f.t) + ' · ' + (f.tbd ? 'שעה טרם נקבעה' : fmt.time(f.t))}</span><span class="li-s">${compLabel(f)}</span></span>${ic || null}</button>`;
function DemoPick({ ask, games, set, start }) {
  const now = useRef(null), g = ask.g, close = useRef(null); close.current = () => set(ask.list ? { g } : null);
  /* הרשימה נפתחת על המשחק שנבחר */
  useLayoutEffect(() => { const e = document.querySelector('.sheet'); if (ask.list && now.current) now.current.scrollIntoView({ block: 'center' }); else if (e) e.scrollTop = 0; }, [ask.list]);
  return html`<${Sheet} onClose=${() => close.current()} label=${ask.list ? 'בחירת משחק' : 'מצב בדיקה'}>${ask.list ? html`<div key="ls" class="demo-g">
    <div class="t-l">בחירת משחק</div><div class="ls">${games.map(f => html`<${DemoRow} key=${f.id} f=${f} on=${f.id === g.id} now=${f.id === g.id ? now : null} tap=${() => set({ g: f })}/>`)}</div></div>` : html`<div key="mn" class="demo-g">
    <div class="t-l">מצב בדיקה</div>
    <div class="ls"><${DemoRow} f=${g} ic=${html`<b class="t-s">החלפה</b><${Icon} n="fwd" s=${18} cls="go-i"/>`} tap=${() => set({ g, list: 1 })}/></div>
    <div class="t-s mu">המשחק יתחיל משריקת הפתיחה. מתי הוא ייגמר?</div>
    <div class="grid2 demo-p">${[['אחרי 4 רבעים', 'כ-6 דקות'], ['אחרי הארכה', 'כ-7 דקות'], ['אחרי 2 הארכות', 'כ-8 דקות'], ['אחרי 3 הארכות', 'כ-9 דקות']].map(([l, m], i) => html`<button key=${i} class="btn press" onClick=${() => start(i)}><span>${l}</span><small>${m}</small></button>`)}</div></div>`}<//>`;
}

/* בחירת גרסת הסטורי של המשחק הבא, עם תצוגה מקדימה של שתי הגרסאות */
function StoryPick({ g, kicker, done }) {
  const [im, setIm] = useState([null, null]);
  useEffect(() => { let on = true; Promise.all([storyImage(g, null, { kicker }), storyImage(g, null, { noCd: true, kicker })]).then(([a, b]) => { if (on) setIm([a.toDataURL('image/jpeg', .7), b.toDataURL('image/jpeg', .7)]); }).catch(() => { }); return () => { on = false; }; }, []);
  return html`<${Sheet} onClose=${() => done(null)} label="שיתוף לסטורי"><div class="stack-s" style=${{ paddingBottom: 6 }}>
    <h2 class="t-l" style=${{ margin: 0 }}>איזה סטורי לשתף?</h2><p class="t-s mu" style=${{ margin: 0 }}>בגרסה בלי הספירה לאחור נשאר מקום ריק – שם שמים את מדבקת הספירה לאחור של אינסטגרם</p>
    <div class="grid2">${[['עם ספירה לאחור', false], ['מקום למדבקה', true]].map(([l, v], i) => html`<button key=${l} onClick=${() => done({ noCd: v })} class="glass r-md press col" style=${{ padding: 8, gap: 8, alignItems: 'center' }}>${im[i] ? html`<img src=${im[i]} alt=${l} style=${{ width: '100%', aspectRatio: '9/16', objectFit: 'cover', borderRadius: 10 }}/>` : html`<div class="sk" style=${{ width: '100%', aspectRatio: '9/16' }}></div>`}<span class="t-s b">${l}</span></button>`)}</div>
    <button onClick=${() => done(null)} class="btn btn-glass press" style=${{ width: '100%' }}>ביטול</button></div><//>`;
}

prime();
ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(App));
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const had = !!navigator.serviceWorker.controller; let done = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !done) { done = true; location.reload(); } });
  addEventListener('load', () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { r.update(); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') r.update().catch(() => { }); }); }).catch(() => { }));
}
