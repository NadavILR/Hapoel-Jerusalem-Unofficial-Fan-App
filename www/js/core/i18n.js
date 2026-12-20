/* שפת הממשק: עברית (ברירת מחדל) או אנגלית. האנגלית מתורגמת על ה-DOM בזמן ריצה:
   מילון ביטויים (הארוך קודם, בגבולות מילה) + כללים לביטויים עם מספרים. שינוי שפה טוען את האפליקציה מחדש. */
const KEY = 'hpj-lang';
let L = 'he';
try { L = localStorage.getItem(KEY) === 'en' ? 'en' : 'he'; } catch (e) { }
export const lang = () => L;
export const isEn = () => L === 'en';
export const setLang = l => { try { localStorage.setItem(KEY, l); } catch (e) { } location.reload(); };

const MONTHS = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];
const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
const DAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/* [עברית, אנגלית] */
const P = [
  ['הפועל ירושלים', 'Hapoel Jerusalem'], ['הפועל י-ם', 'Hapoel Jerusalem'], ['הפועל', 'Hapoel'],
  ['אפליקציית אוהדים לא רשמית', 'Unofficial fan app'], ['אפליקציית אוהדים · לא רשמית', 'Unofficial fan app'], ['לא רשמית', 'Unofficial'],
  ['הפועל לייב', 'Hapoel Live'], ['לייב', 'Live'], ['בית', 'Home'], ['משחקים ותוצאות', 'Games & results'], ['משחקים', 'Games'], ['משחק', 'Game'],
  ['טבלאות', 'Standings'], ['סגל הקבוצה', 'Squad'], ['סגל', 'Squad'], ['עוד', 'More'], ['חדשות המועדון', 'Club news'], ['חדשות', 'News'],
  ['הכרטיסים שלי', 'My tickets'], ['כרטיסים', 'Tickets'], ['כרטיס', 'Ticket'], ['מנוי ואזור אישי', 'Membership & account'], ['מנוי', 'Membership'], ['אזור המנויים', 'Members area'],
  ['חנות המועדון', 'Club store'], ['החנות הרשמית', 'Official store'], ['חנות', 'Store'], ['הגדרות התראות', 'Notification settings'], ['הגדרות', 'Settings'],
  ['מרכז התראות', 'Notifications'], ['התראות', 'Notifications'], ['על האפליקציה', 'About'], ['עיצוב האפליקציה', 'App design'], ['עיצוב', 'Design'],
  ['קלאסי', 'Classic'], ['ללא רקע מונפש', 'No animated background'], ['שפה', 'Language'], ['עברית', 'עברית'],
  ['המשחק הבא', 'Next game'], ['המשחק הקודם', 'Previous game'], ['המשחק שאחריו', 'The game after'], ['המשחקים הבאים', 'Upcoming games'], ['משחקי הבית הקרובים', 'Upcoming home games'],
  ['תחילת המשחק', 'Game start'], ['סיום המשחק', 'Game over'], ['מהלך המשחק', 'Play by play'], ['פרטי המשחק', 'Game details'], ['לעמוד המשחק', 'To game page'], ['תקציר המשחק', 'Game recap'], ['תקציר', 'Recap'],
  ['משחק בית', 'Home game'], ['משחק חוץ', 'Away game'], ['חוץ', 'Away'], ['מול', 'vs'], ['נגד', 'vs'], ['ניצחון', 'Win'], ['הפסד', 'Loss'], ['ניצחה ב', 'Won by '],
  ['ליגת ווינר סל', 'Winner League'], ['גביע ווינר סל', 'Winner Cup'], ['גביע ווינר', 'Winner Cup'], ['גביע המדינה', 'State Cup'], ['יורוקאפ', 'EuroCup'], ['הסופרקאפ הישראלי', 'Israeli Super Cup'], ['משחקי הכנה', 'Friendlies'], ['מפעל', 'Competition'], ['כל המפעלים', 'All competitions'], ['לפי מפעל', 'By competition'],
  ['פלייאוף ליגת ווינר סל', 'Winner League playoffs'], ['פלייאוף היורוקאפ', 'EuroCup playoffs'], ['העפילה לפלייאוף', 'Qualified for playoffs'], ['פלייאוף', 'Playoffs'], ['פליי-אין', 'Play-in'], ['פליי', 'Play'],
  ['רבע גמר', 'Quarter-final'], ['חצי גמר', 'Semi-final'], ['שמינית גמר', 'Round of 16'], ['גמר', 'Final'], ['שלב הנוקאאוט', 'Knockout stage'], ['עולות לשלב הבא', 'Advance to next stage'], ['בית תחתון', 'Lower group'],
  ['הבראקט של עונת', 'Bracket, season'], ['הבראקט', 'Bracket'], ['בראקט', 'Bracket'], ['הטבלאות של עונת', 'Standings, season'], ['עונת', 'Season'], ['עונה', 'Season'],
  ['רבע ראשון', '1st quarter'], ['רבע שני', '2nd quarter'], ['רבע שלישי', '3rd quarter'], ['רבע רביעי', '4th quarter'], ['רבע', 'Quarter'], ['מחצית', 'Halftime'], ['הארכה', 'Overtime'], ['סיום', 'End of'], ['תחילת', 'Start of'],
  ['תוצאה לפי רבעים', 'Score by quarter'], ['התוצאה בלייב', 'Live score'], ['תוצאות', 'Results'], ['תוצאה', 'Score'], ['ממתין לתוצאה', 'Awaiting result'], ['ממתין', 'Waiting'],
  ['שחקנים בולטים', 'Top performers'], ['מובילי הפועל', 'Hapoel leaders'], ['שחקנים', 'Players'], ['שחקן', 'Player'], ['צוות האימון', 'Coaching staff'], ['בעלי תפקידים', 'Staff'], ['מאמן', 'Coach'],
  ['גארדים', 'Guards'], ['פורוורדים', 'Forwards'], ['סנטרים', 'Centers'], ['גארד', 'Guard'], ['פורוורד', 'Forward'], ['סנטר', 'Center'], ['עמדה', 'Position'], ['כל העמדות', 'All positions'], ['גובה', 'Height'], ['תאריך לידה', 'Date of birth'], ['ת.לידה', 'DOB'], ['אזרחות', 'Citizenship'], ['גיל', 'Age'], ['מדינה', 'Country'],
  ['סטטיסטיקה קבוצתית', 'Team stats'], ['סטטיסטיקה אישית', 'Player stats'], ['ממוצע למשחק', 'Per game'], ['המשחק הכי חזק', 'Best game'], ['המשחק האחרון', 'Last game'],
  ['נקודות', 'Points'], ['ריבאונדים', 'Rebounds'], ['ריבאונד התקפה', 'Offensive rebound'], ['ריבאונד הגנה', 'Defensive rebound'], ['אסיסטים', 'Assists'], ['אסיסט', 'Assist'], ['חטיפות', 'Steals'], ['חטיפה', 'Steal'], ['חסימות', 'Blocks'], ['חסימה', 'Block'], ['איבודים', 'Turnovers'], ['איבוד', 'Turnover'], ['עבירות', 'Fouls'],
  ['קליעה מהשדה', 'Field goals'], ['קליעה לשלוש', 'Three-pointers'], ['קליעה מהעונשין', 'Free throws'], ['החטאה לשלוש', 'Missed three'], ['החטאה מהעונשין', 'Missed free throw'], ['שלשה', 'Three-pointer'], ['עונשין', 'Free throw'], ['פסק זמן טלוויזיוני', 'TV timeout'], ['פסק זמן', 'Timeout'],
  ['עבירת התקפה', 'Offensive foul'], ['עבירה טכנית למאמן', 'Coach technical foul'], ['עבירה טכנית', 'Technical foul'], ['עבירה בוטה', 'Flagrant foul'], ['עבירה', 'Foul'], ['סה״כ', 'Total'], ['חמישייה', 'Starters'], ['קבוצתי', 'Team'], ['אישי', 'Personal'],
  ['נצ׳', 'W'], ['הפ׳', 'L'], ['מש׳', 'GP'], ['נק׳', 'Pts'], ['ריב׳', 'Reb'], ['אס׳', 'Ast'], ['חט׳', 'Stl'], ['חס׳', 'Blk'], ['איב׳', 'TO'], ['עב׳', 'PF'], ['דק׳', 'Min'], ['מ׳', 'M'], ['שנ׳', 'sec'],
  ['מקום', 'Rank'], ['קבוצה', 'Team'], ['שם הקבוצה', 'Team name'], ['רצף', 'Streak'], ['מחזור', 'Round'], ['שלב', 'Stage'],
  ['עכשיו', 'now'], ['אתמול', 'yesterday'], ['לפני דקה', 'a minute ago'], ['לפני שעה', 'an hour ago'], ['לפני שעתיים', '2 hours ago'], ['לפני יומיים', '2 days ago'], ['עודכן עכשיו', 'Updated just now'], ['עודכן לפני', 'Updated'],
  ['שעה טרם נקבעה', 'Time TBD'], ['מועד לא סופי', 'Date not final'], ['האולם טרם פורסם', 'Venue not announced'], ['טרם נקבע', 'TBD'], ['לא סופי', 'Not final'],
  ['שיתוף לסטורי', 'Share to story'], ['הצג פחות', 'Show less'], ['עוד כתבות', 'More articles'], ['לכל הכתבות', 'All articles'], ['הצג', 'Show'], ['הכל', 'All'], ['חזרה', 'Back'], ['סגירה', 'Close'], ['ביטול', 'Cancel'], ['שליחה', 'Send'], ['מחיקה', 'Delete'], ['טוען את האתר', 'Loading site'], ['טוען', 'Loading'],
  ['תזכורת שעה לפני המשחק', 'Reminder one hour before game'], ['הגדר תזכורת למשחק', 'Set game reminder'], ['תזכורת', 'Reminder'], ['תזכורות', 'Reminders'],
  ['הפעלת ההתראות', 'Enable notifications'], ['בדיקת התראות', 'Test notifications'], ['התראת בדיקה', 'Test notification'], ['סמן הכל כנקרא', 'Mark all as read'], ['אין התראות חדשות', 'No new notifications'],
  ['עדכוני אפליקציה', 'App updates'], ['עדכונים', 'Updates'], ['עדכון חדש זמין', 'New update available'], ['עדכון עכשיו', 'Update now'], ['חיפוש עדכונים', 'Check for updates'], ['מה חדש', "What's new"], ['גרסה מותקנת', 'Installed version'], ['גרסה', 'Version'], ['בטא', 'Beta'], ['אלפא', 'Alpha'],
  ['הוספת כרטיס או מנוי', 'Add ticket or membership'], ['כרטיס למשחק', 'Game ticket'], ['כרטיסים ומנויים ששמרת', 'Saved tickets & memberships'], ['מחיקת הכרטיס', 'Delete ticket'], ['הכרטיס במסך מלא', 'Ticket full screen'], ['הצגת הקוד במסך מלא', 'Show code full screen'],
  ['רכישת כרטיסים למשחקים', 'Buy game tickets'], ['לאתר הרשמי של המועדון', 'Official club site'], ['לאתר הרשמי של הקבוצה', 'Official team site'], ['האתר הרשמי של היורוקאפ', 'Official EuroCup site'], ['הסגל באתר הרשמי', 'Squad on official site'],
  ['לא שיחק', 'Did not play'], ['אין עדיין נתונים', 'No data yet'], ['אין מהלכים ברבע הזה', 'No plays this quarter'], ['המשחק התחיל', 'Game started'], ['שריקת פתיחה', 'Tip-off'], ['ספירה לאחור', 'Countdown'], ['עם ספירה לאחור', 'With countdown'],
  ['נדב רובינסון', 'Nadav Robinson'], ['לא נמצא קוד', 'No code found'], ['לא ניתן לשתף כרגע', "Can't share right now"], ['ההורדה נכשלה', 'Download failed'], ['בודק אם יש גרסה חדשה', 'Checking for a new version'],
  ['הפועל העמק','Hapoel Emek'],['מכבי תל אביב','Maccabi Tel Aviv'],['מכבי אשדוד','Maccabi Ashdod'],['בני הרצליה','Bnei Herzliya'],['עירוני נס ציונה','Ironi Ness Ziona'],['מכבי רמת גן','Maccabi Ramat Gan'],['רמת גן','Ramat Gan'],['עירוני קריית אתא','Ironi Kiryat Ata'],['הפועל אילת','Hapoel Eilat'],['אילת','Eilat'],['מכבי ראשון לציון','Maccabi Rishon LeZion'],['ראשון לציון','Rishon LeZion'],['גליל עליון','Galil Elyon'],['הפועל חולון','Hapoel Holon'],['הפועל ב״ש/דימונה','Hapoel Beer Sheva/Dimona'],['הפועל תל אביב','Hapoel Tel Aviv'],
  ['אריס סלוניקי','Aris Thessaloniki'],['אריס','Aris'],['סלוניקי','Thessaloniki'],['דרטונה טורטונה','Derthona Tortona'],['לה מאן','Le Mans'],['ריגאס זלי','Rigas Zelli'],['ריגה','Riga'],['רוסטוק סיוולבס','Rostock Seawolves'],['סן פבלו בורגוס','San Pablo Burgos'],['בלגרד','Belgrade'],['צדביטה אולימפיה','Cedevita Olimpija'],['לה לגונה טנריפה','La Laguna Tenerife'],['ונציה','Venezia'],['לונדון ליונס','London Lions'],['מקסימה רומא','Virtus Roma'],['שיאוליאי','Siauliai'],['פרנקפורט','Frankfurt'],['טורק טלקום','Turk Telekom'],['קלוז׳-נאפוקה','Cluj-Napoca'],['נאפולי','Napoli'],['טופאש','Tofas'],['כמניץ','Chemnitz'],['בודוצ׳נוסט','Buducnost'],['בורג-אן-ברס','Bourg-en-Bresse'],['טרנטו','Trento'],['נפטונאס','Neptunas'],['שלונסק','Slask'],['בהצ׳שהיר','Besiktas'],['מנרסה','Manresa'],['אולם','Olm'],['ליטקבליס','Lietkabelis'],['בוסנה','Bosna'],['רומא באסקט','Roma Basket'],['בוטבגרד','Buducnost'],['ריטאס וילנה','Rytas Vilnius'],
  ['לתקציר המשחק','Game recap'],['תופיע כאן ברגע שתתקבל','will appear here once received'],['אין','No'],['להצגה','to show'],['בגביע ווינר','in the Winner Cup'],['במשחקי הכנה','in friendlies'],['ימים','Days'],['שעות','Hours'],['דקות','Minutes'],['שניות','Seconds'],['א׳','A'],['ב׳','B'],['ג׳','C'],['ד׳','D'],['ליגת ווינר','Winner League'],['הערב','Tonight'],
  ['תל אביב', 'Tel Aviv'], ['באר שבע', 'Beer Sheva'], ['מכבי', 'Maccabi'], ['כן', 'Yes'], ['לא', 'No'], ['מתוך', 'of'],
];
const EXTRA = [['בינואר', 'Jan'], ['בפברואר', 'Feb'], ['במרץ', 'Mar'], ['באפריל', 'Apr'], ['במאי', 'May'], ['ביוני', 'Jun'], ['ביולי', 'Jul'], ['באוגוסט', 'Aug'], ['בספטמבר', 'Sep'], ['באוקטובר', 'Oct'], ['בנובמבר', 'Nov'], ['בדצמבר', 'Dec']];
DAYS.forEach((d, i) => { P.push(['יום ' + d, DAYS_EN[i]]); });
MONTHS.forEach((m, i) => P.push([m, MONTHS_EN[i]]));
P.push(...EXTRA);

/* כללים עם מספרים */
const GR = { 'א': 'A', 'ב': 'B', 'ג': 'C', 'ד': 'D' };
const ORD = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10 < 4 ? n % 10 : 0]);
const R = [
  [/מקום (\d+)/g, (m, n) => ORD(+n) + ' place'],
  [/בית ([א-ד])['׳]/g, (m, x) => 'Group ' + GR[x]], [/אין (\S+) להצגה/g, 'No $1 to show'],
  [/לפני (\d+) דקות/g, '$1 minutes ago'], [/לפני (\d+) שעות/g, '$1 hours ago'], [/לפני (\d+) ימים/g, '$1 days ago'],
  [/מחזור (\d+)/g, 'Round $1'], [/רבע (\d)/g, 'Q$1'], [/Q(\d)/g, 'Q$1'],
  [/(\d+) דקות/g, '$1 min'], [/(\d+) שעות/g, '$1 hours'], [/(\d+) ימים/g, '$1 days'], [/(\d+) שניות/g, '$1 sec'],
];
const BOUND = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
P.sort((a, b) => b[0].length - a[0].length);
const MAP = new Map(P);
/* "ה", "ב", "ל", "מ", "ו", "ש" כתחילית דבוקה: ננסה גם בלי התחילית, ואז נשמור את משמעותה לפי כלל פשוט */
const RE = new RegExp('(?<![א-ת])(?:' + P.map(p => BOUND(p[0])).join('|') + ')(?![א-ת])', 'g');
const HEB = /[א-ת]/;

const TL = { א: 'a', ב: 'b', ג: 'g', ד: 'd', ה: 'h', ו: 'v', ז: 'z', ח: 'h', ט: 't', י: 'y', כ: 'k', ך: 'k', ל: 'l', מ: 'm', ם: 'm', נ: 'n', ן: 'n', ס: 's', ע: 'a', פ: 'p', ף: 'f', צ: 'ts', ץ: 'ts', ק: 'k', ר: 'r', ש: 'sh', ת: 't', '׳': '' };
/* תעתיק גס לשמות שאין להם תרגום במילון (שמות שחקנים וכד'), רק לטקסט קצר */
const translit = w => w.replace(/[א-ת]+/g, h => { let o = ''; for (let i = 0; i < h.length; i++) { const c = h[i]; o += c === 'ו' && i > 0 && i < h.length - 1 ? 'o' : c === 'י' && i > 0 && i < h.length - 1 ? 'i' : (TL[c] != null ? TL[c] : ''); if (i === 0 && /[aeiou]/.test(o)) { } } return o.charAt(0).toUpperCase() + o.slice(1); });
const shortName = s => s.length <= 28 && s.trim().split(/\s+/).length <= 3 && !/[.!?:,]/.test(s);
const tr = s => {
  if (!HEB.test(s)) return s;
  let o = s;
  for (const [re, to] of R) o = o.replace(re, to);
  o = o.replace(RE, m => MAP.get(m));
  return HEB.test(o) && shortName(o) ? translit(o) : o;
};
export const t = s => (L === 'en' ? tr(s) : s);

const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
const done = new WeakMap();
const fixText = n => { const v = n.nodeValue; if (!v || !HEB.test(v)) return; const o = tr(v); if (o !== v) n.nodeValue = o; };
const walk = el => {
  if (el.nodeType === 3) return fixText(el);
  if (el.nodeType !== 1) return;
  if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE') return;
  for (const a of ATTRS) { const v = el.getAttribute && el.getAttribute(a); if (v && HEB.test(v)) { const o = tr(v); if (o !== v) el.setAttribute(a, o); } }
  for (let c = el.firstChild; c; c = c.nextSibling) walk(c);
};

if (L === 'en') {
  const root = document.documentElement;
  root.lang = 'en'; root.dir = 'ltr'; root.classList.add('en');
  try { document.title = tr(document.title); } catch (e) { }
  const go = () => {
    walk(document.body);
    new MutationObserver(ms => {
      for (const m of ms) {
        if (m.type === 'characterData') fixText(m.target);
        else if (m.type === 'attributes') walk(m.target);
        else m.addedNodes.forEach(walk);
      }
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  };
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
}
