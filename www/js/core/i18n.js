/* שפת הממשק: עברית (ברירת מחדל) או אנגלית. האנגלית מתורגמת על ה-DOM בזמן ריצה:
   מילון ביטויים (הארוך קודם, בגבולות מילה) + כללים לביטויים עם מספרים. שינוי שפה טוען את האפליקציה מחדש. */
import { TEAM_NAMES } from '../data/team-names.js';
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
  ['לאורך העונה', 'Along the season'], ['מצטיין המשחק האחרון', 'Star of the last game'],  ['שבדיה', 'Sweden'], ['הפועל בפסגה', 'Hapoel on top'], ['הבא', 'Next'], ['רצף', 'Streak'],  ['כפולה', 'Duplicate'], ['המדבקות של היום', 'Today\'s stickers'], ['חבילה חדשה מחכה לך', 'A new pack is waiting'], ['שלוש מדבקות', 'Three stickers'], ['לחיצה פותחת', 'Tap to open'], ['באלבום', 'in the album'], ['העונה עד כה', 'The season so far'], ['הסגל', 'Squad'], ['מדבקה שעוד לא יצאה מחבילה מופיעה בשחור-לבן. לחיצה פותחת את עמוד השחקן.', 'Stickers you haven\'t pulled yet are shown in black and white. Tap one to open the player\'s page.'], ['תוכן האלבום', 'In this album'], ['משחקי העונה עוד לא נטענו לאפליקציה', 'The season\'s games haven\'t loaded yet'], ['לוח המשחקים עוד לא נטען לאפליקציה', 'The schedule hasn\'t loaded yet'], ['הסגל עוד לא נטען לאפליקציה', 'The squad hasn\'t loaded yet'], ['הבולט מול', 'Top performer vs'], ['הבולט', 'Top man'], ['עשרת המשחקים האחרונים', 'Last ten games'], ['בהמשך הדרך', 'Further up the road'], ['מודעות על הקיר', 'Notices on the wall'], ['החמישייה שלי', 'My starting five'], ['בחרו שחקנים מהספסל', 'Pick players from the bench'], ['לחיצה על שחקן מחזירה אותו לספסל', 'Tap a player to send him back to the bench'], ['הספסל', 'The bench'], ['להוציא מהחמישייה', 'Remove from the five'], ['להכניס לחמישייה', 'Add to the five'], ['החמישייה מלאה', 'The five is full'], ['מדי בית', 'Home kit'], ['מדי חוץ', 'Away kit'], ['הטלאים', 'The patches'], ['בסל הכביסה', 'In the laundry'], ['לחיצה הופכת את הגופייה', 'Tap a jersey to flip it'], ['להפוך בחזרה', 'Flip back'], ['לעמוד השחקן', 'Player page'], ['תווית המוצר', 'Care label'], ['התחנה הקודמת', 'Previous stop'], ['הרכבת בתחנה', 'Train at the station'], ['אתם כאן', 'You are here'], ['התחנה הבאה', 'Next stop'], ['תחנה שעברנו', 'A stop we passed'], ['תחנות מעבר', 'Interchanges'], ['עדכוני נוסעים', 'Service updates'], ['קרון', 'Car'], ['יציאות ומעברים', 'Exits and transfers'], ['הקודם', 'Last'], ['אחריו', 'After'], ['הקלע', 'Scorer'], ['המקום בטבלה מתוך', 'Place in the table out of'], ['מוביל בנקודות', 'Leading scorer'], ['נקודות למשחק', 'points per game'], ['לטבלה המלאה', 'Full table'], ['לסטטיסטיקה', 'Statistics'], ['לוח שנה', 'Calendar'], ['המשחק הקרוב', 'Next game'], ['רשימה', 'List'], ['אין משחקים בחודש הזה', 'No games this month'], ['היום', 'Today'], ['החודש הקודם', 'Previous month'], ['החודש הבא', 'Next month'], ['תפריט', 'Menu'], ['החלק המואר גדל עם ההפרש לטובת הפועל', 'The lit part grows with Hapoel\'s winning margin'], ['השחקן הבא', 'Next player'], ['מדורים', 'Sections'], ['גיליון', 'Issue'], ['לא רשמי', 'Unofficial'], ['הטבלה', 'The table'], ['הקלעים', 'Top scorers'], ['לוח המודעות', 'Notice board'], ['עוד חדשות', 'More news'], ['קו עבה', 'Heavy rule'], ['מוסף מיוחד', 'Special supplement'], ['תוכן העניינים', 'Contents'], ['מוסף המספרים', 'The numbers supplement'], ['כל משחק הוא כרזה על כל המסך: שם היריבה ענק, וכל עמוד נצבע מחדש באדום, שחור או לבן.', 'Every game is a full-screen poster: the opponent in giant letters, and each page repainted in red, black or white.'], ['האפליקציה היא מגרש. הטבלה והמשחקים עומדים על הפרקט, ואת החמישייה שלכם בוחרים מהספסל.', 'The app is a court. The table and the games stand on the parquet, and you pick your own five from the bench.'], ['עיתון ספורט על נייר ורוד: כותרת ראשית, כתבה שנכתבת מהנתונים, ותוכן עניינים במקום תפריט.', 'A sports daily on pink paper: a front-page headline, a story written from the data, and a table of contents instead of a menu.'], ['לוח תוצאות של אולם: אותיות מתהפכות, ספרות מוארות וטבלה שנראית כמו לוח טיסות.', 'An arena scoreboard: flipping letters, lit digits and a table that looks like a departures board.'], ['כל משחק הוא גופייה עם המספר שלה. לוח המשחקים הוא ארון, ובסגל לחיצה הופכת את הגופייה לתמונת השחקן.', 'Every game is a jersey with its own number. The schedule is a wardrobe, and in the squad a tap flips the jersey to the player.'], ['שמש ביום וירח בלילה. גודל החלק המואר הוא ההפרש במשחק, והתפריט נפתח כמניפה מכפתור אחד.', 'A sun by day and a moon by night. The lit part is the winning margin, and the menu fans out from a single button.'], ['שלטי רחוב מקרמיקה על קיר אבן. לוח המשחקים הוא מדרגות של סמטה, והסגל תלוי בקשתות ובכוכבים.', 'Ceramic street signs on a stone wall. The schedule is an alley of steps, and the squad hangs in arches and stars.'], ['מכשיר אחד מחומר אחד: צג, מקשים ומחוונים. לוח השנה הוא מקלדת. הזיזו את האור וכל הצללים יזוזו איתו.', 'One device made of one material: a display, keys and faders. The calendar is a keypad. Move the light and every shadow moves with it.'], ['מרכז בקרה מזכוכית: מיכלים שמתמלאים לפי אחוז הניצחונות, וארנק של משחקים שנפתחים בלחיצה.', 'A glass control centre: tanks that fill with the win percentage, and a wallet of games that open with a tap.'], ['בכל יום נפתחת חבילה עם שלוש מדבקות של שחקנים ויריבות. מה שיצא נשאר באלבום שלכם.', 'Every day you open a pack of three stickers of players and opponents. What you pull stays in your album.'], ['העונה היא קו רכבת: המשחקים הם תחנות, הקבוצות מתקדמות על מסילות והסגל יושב בקרונות.', 'The season is a train line: games are stations, teams advance along tracks and the squad rides in the cars.'], ['היציע מדבר: קיר קלפים שמתחלף בין הספירה, המקום והתוצאה, כרטיס לכל משחק וכרטיס לכל שחקן.', 'The stand speaks: a card wall that switches between countdown, place and result, a card for every game and every player.'],
  ['הפועל ירושלים', 'Hapoel Jerusalem'], ['הפועל י-ם', 'Hapoel Jerusalem'], ['הפועל', 'Hapoel'],
  ['אפליקציית אוהדים לא רשמית', 'Unofficial fan app'], ['אפליקציית אוהדים · לא רשמית', 'Unofficial fan app'], ['לא רשמית', 'Unofficial'],
  ['הפועל לייב', 'Hapoel Live'], ['לייב', 'Live'], ['בית', 'Home'], ['משחקים ותוצאות', 'Games & results'], ['משחקים', 'Games'], ['משחק', 'Game'],
  ['טבלאות', 'Standings'], ['סגל הקבוצה', 'Squad'], ['סגל', 'Squad'], ['עוד', 'More'], ['חדשות המועדון', 'Club news'], ['חדשות', 'News'],
  ['הכרטיסים שלי', 'My tickets'], ['כרטיסים', 'Tickets'], ['כרטיס', 'Ticket'], ['מנוי ואזור אישי', 'Membership & account'], ['מנוי', 'Membership'], ['אזור המנויים', 'Members area'],
  ['חנות המועדון', 'Club store'], ['החנות הרשמית', 'Official store'], ['חנות', 'Store'], ['הגדרות התראות', 'Notification settings'], ['הגדרות', 'Settings'],
  ['מרכז התראות', 'Notifications'], ['התראות', 'Notifications'], ['על האפליקציה', 'About'], ['עיצוב האפליקציה', 'App design'], ['עיצוב', 'Design'],
  ['קלאסי', 'Classic'], ['כרזה', 'Poster'], ['פרקט', 'Parquet'], ['עיתון', 'Newspaper'], ['לוח תוצאות', 'Scoreboard'], ['מדים', 'Uniform'], ['יום/לילה', 'Day/Night'], ['ירושלים', 'Jerusalem'], ['זכוכית נוזלית', 'Liquid Glass'], ['אלבום מדבקות', 'Sticker Album'], ['הקו האדום', 'Red Line'], ['שידור', 'Broadcast'], ['ספרד', 'Spain'], ['מדריך הערוצים', 'Channel guide'], ['הערוץ הקודם', 'Previous channel'], ['הערוץ הבא', 'Next channel'], ['הפועל מארחת את', 'Hapoel host'], ['הפועל מתארחת אצל', 'Hapoel visit'], ['אצל', 'at'], ['שחקן המשחק', 'Player of the game'], ['יעילות', 'Efficiency'], ['לכל החדשות', 'All news'], ['לכל המשחקים', 'All games'], ['בהמשך', 'Coming up'], ['ניצחונות ברצף', 'straight wins'], ['הפסדים ברצף', 'straight losses'], ['עד כאן פלייאוף', 'Playoff line'], ['עד כאן פליי-אין', 'Play-in line'], ['עד כאן השלב הבא', 'Next stage line'], ['אורך הפס: אחוז הניצחונות', 'Bar length: win rate'], ['המספר הקטן: הפרש הסלים', 'Small number: point difference'], ['הנתונים: הטבלאות הרשמיות של המפעלים ו-365Scores', 'Data: official competition standings and 365Scores'], ['הצוות', 'Staff'], ['ניצחונות והפסדים', 'Wins and losses'], ['השידור המרכזי', 'The main broadcast'], ['סרטונים', 'Videos'], ['האפליקציה כשידור טלוויזיה: תמונות על כל המסך, חמישה ערוצים בפס אחד למטה. כל המשחקים על ציר אחד, וכל שחקן מקבל מסך משלו.', 'The app as a TV broadcast: full-screen photos, five channels in one bar at the bottom. All games run on one timeline, and every player gets a full screen.'], ['סטטיסטיקה מלאה', 'Full stats'], ['סטטיסטיקה', 'Stats'], ['תקצירים', 'Highlights'], ['העונה במספרים', 'The season in numbers'], ['כל תקצירי העונה', 'Every highlight of the season'], ['כל הכתבות מהמועדון', 'All the club news'], ['לכל הסטטיסטיקה', 'All stats'], ['תקצירי המשחקים', 'Game highlights'], ['ניצחונות', 'Wins'], ['הפסדים', 'Losses'], ['אחוז הצלחה', 'Win rate'], ['הצלחה העונה', 'win rate this season'], ['היריבות', 'Opponents'], ['% הצלחה', '% win rate'], ['הצלחה', 'win rate'], ['המשחקים האחרונים', 'Last games'], ['הפסד אחד', '1 Loss'], ['אחוזי קליעה', 'Shooting'], ['מהשדה', 'Field goals'], ['שלשות', 'Threes'], ['נקודות בכל רבע', 'Points by quarter'], ['דירוג השחקנים', 'Player rankings'], ['בית וחוץ', 'Home and away'], ['שיאי העונה', 'Season highs'], ['הניצחון הגדול ביותר', 'Biggest win'], ['הכי הרבה נקודות', 'Most points'], ['ההגנה הטובה ביותר', 'Best defence'], ['נקודות לשחקן במשחק', 'Points by a player in a game'], ['ריבאונדים לשחקן במשחק', 'Rebounds by a player in a game'], ['אסיסטים לשחקן במשחק', 'Assists by a player in a game'], ['המאזן: הטבלאות הרשמיות', 'Record: official standings'], ['בלי משחקי הכנה', 'Friendlies not included'], ['אין עדיין תקצירים', 'No highlights yet'], ['תקצירי המשחקים יופיעו כאן אחרי שיעלו ליוטיוב.', 'Game highlights will appear here once they are on YouTube.'], ['התקצירים: יוטיוב – ערוץ הפועל ירושלים, מנהלת הליגה והיורוקאפ', 'Highlights: YouTube – Hapoel Jerusalem, league and EuroCup channels'], ['לא נמצאו כתבות', 'No articles found'], ['הכתבות של המועדון נמצאות באתר הרשמי.', 'Club news is on the official site.'], ['לכל הכתבות באתר המועדון', 'All articles on the club site'], ['כדורסל אדום ענק ואותיות של כרזה. לוח המשחקים בנוי כמו ליינאפ של פסטיבל.', 'A giant red basketball and poster-size letters. The schedule reads like a festival line-up.'], ['הכל על הפרקט: שעון זריקות, משחקי בית וחוץ משני צדי קו האמצע, והשחקנים עומדים בעמדות שלהם.', 'Everything on the hardwood: a shot clock, home and away games on either side of the halfway line, and the players standing in their positions.'], ['שער של עיתון ספורט על נייר ורוד: המשחק הבא הוא הכותרת הראשית, והתמונות בשחור-לבן.', 'The front page of a pink sports paper: the next game is the lead story, and the photos are black and white.'], ['הלוח שמעל המגרש: ספרות LED אמיתיות, גם אלה שכבויות.', 'The board above the court: real LED digits, including the ones that are off.'], ['חדר ההלבשה: כל משחק הוא חולצה על מוט, והיום בחודש הוא המספר. לכל שחקן ארונית.', 'The locker room: every game is a jersey on a rail with the date as its number. Every player has a locker.'], ['ביום שמש ובלילה ירח, שנעים בקשת מהמשחק הקודם אל הבא. לוח המשחקים הוא לוח שנה.', 'A sun by day and a moon by night, moving along an arc from the last game to the next. The schedule is a calendar.'], ['קירות אבן וקשתות: העיר נראית מבעד לחלון, והמשחקים הם אבנים בחומה.', 'Stone walls and arches: the city seen through a window, and the games are stones in the wall.'], ['מכשיר אחד מחומר אחד: חוגה גדולה, כפתורים שעוברים בין המשחקים ומקשים. הזיזו את האור וכל הצללים יזוזו איתו.', 'One device, one material: a big dial, buttons that step through the games, and keys. Move the light and every shadow follows.'], ['מסך נעילה מזכוכית: הקבוצה ברקע, השעון סופר למשחק, והסמל של היריבה צובע כל כרטיס.', 'A glass lock screen: the team behind it, a clock counting to the game, and the opponent\u2019s crest colouring every card.'], ['העונה כמפת רכבת: קו מתפתל שכל תחנה בו היא משחק, ושלט תחנה עם הספירה למשחק הבא.', 'The season as a rail map: a winding line where every stop is a game, and a station sign counting down to the next one.'], ['מארחים את', 'Hosting'], ['מתארחים אצל', 'Away to'], ['עכשיו על הפרקט מול', 'On court now against'], ['ניצחון על', 'A win over'], ['הפסד ל', 'A loss to'], ['ואחר כך', 'And after that'], ['ראשונה בטבלה', 'Top of the table'], ['מארחת', 'Home'], ['אורחת', 'Guest'], ['משחקי בית', 'Home games'], ['משחקי חוץ', 'Away games'], ['הפרש הנקודות במשחקים האחרונים', 'Point difference in recent games'], ['תפאורה', 'Tifo'], ['כמו תפאורה ביציע: פסי צבע מקצה לקצה, ומספר ענק שבנוי ממאות קלפים שמתהפכים. גם הסידור של העמודים אחר.', 'Like a tifo in the stands: bands of colour from edge to edge, and one huge number built from hundreds of flipping cards. The pages are laid out differently too.'], ['יום אחד עד המשחק', 'day until the game'], ['המאזן, הממוצעים והמובילים', 'Record, averages and leaders'], ['ימים עד המשחק', 'days until the game'], ['שעות ודקות עד המשחק', 'hours and minutes until the game'], ['העונה כקו רכבת: כל משחק הוא תחנה, והרכבת בסרגל התחתון נוסעת בין העמודים. גם הסידור של העמודים אחר.', 'The season as a train line: every game is a stop, and the train in the bottom bar travels between the pages. The pages are laid out differently too.'], ['עד המשחק', 'Until the game'], ['שיתוף', 'Share'], ['העונה כאלבום: משחק ששוחק הוא מדבקה, ומשחק עתידי הוא משבצת ריקה. גם הסידור של העמודים אחר.', 'The season as an album: a played game is a sticker, a future one is an empty slot. The pages are laid out differently too.'], ['משחקים שוחקו העונה', 'games played this season'], ['קפסולות זכוכית צפות שמכופפות את מה שעובר מתחתן, ועדשה שנוסעת בין הלשוניות.', 'Floating glass capsules that bend whatever passes beneath them, and a lens that travels between the tabs.'], ['כיוון האור', 'Light direction'], ['חומר אחד ואור אחד: מה שאפשר ללחוץ עליו בולט, ומה שפעיל שקוע. הזיזו את האור וכל הצללים יזוזו איתו.', 'One material, one light: what you can press is raised, what is active is sunk. Move the light and every shadow follows.'], ['בראש כל מסך איור אחר: חומות העיר העתיקה, גשר המיתרים, פודיום, סל והאולם, עם כדורסל בתור שמש. במצב כהה – ירושלים בלילה.', 'A different illustration tops each screen: the Old City walls, the Chords Bridge, a podium, a hoop and the arena, with a basketball for a sun. In dark mode, Jerusalem at night.'], ['דשבורד עם זוהר אדום, מספרים גדולים וסרגל צף. ביום אריחים בהירים ובלילה כהים, לפי הגדרת הטלפון.', 'A dashboard with a red glow, big numbers and a floating bar. Light tiles by day and dark at night, following the phone setting.'], ['כמו חולצת המשחק: רקע אדום עם פסים, כרטיסים לבנים ועיטור צווארון. במצב כהה – המדים השחורים.', 'Like the game jersey: a striped red background, white cards and collar trim. In dark mode, the black kit.'], ['כמו לוח התוצאות באולם: מסכים שחורים, ספרות אדומות ומסגרת מתכת.', 'Like the arena scoreboard: black screens, red digits and a metal frame.'], ['כמו עמוד ספורט בעיתון: בלי כרטיסים, קווים דקים, כותרות גדולות ואדום כצבע הדפסה.', 'Like a newspaper sports page: no cards, thin rules, big headlines and red as the print colour.'], ['כמו על המגרש: רצפת פרקט עם קווי מגרש, כרטיסים עגולים וסרגל ניווט צף.', 'Like on the court: a parquet floor with court lines, rounded cards and a floating navigation bar.'], ['כמו כרזת משחק: כותרת אדומה, מסגרות כהות, פינות חדות ומספרים גדולים.', 'Like a match-day poster: red header, dark frames, sharp corners and big numbers.'], ['ללא רקע מונפש', 'No animated background'], ['ללא רקע', 'No background'], ['שפה', 'Language'], ['עברית', 'Hebrew'],
  ['המשחק הבא', 'Next game'], ['המשחק הקודם', 'Previous game'], ['המשחק שאחריו', 'The game after'], ['המשחקים הבאים', 'Upcoming games'], ['משחקי הבית הקרובים', 'Upcoming home games'],
  ['תחילת המשחק', 'Game start'], ['סיום המשחק', 'Game over'], ['מהלך המשחק', 'Play by play'], ['פרטי המשחק', 'Game details'], ['לעמוד המשחק', 'To game page'], ['תקציר המשחק', 'Game recap'], ['תקציר', 'Recap'],
  ['משחק בית', 'Home game'], ['משחק חוץ', 'Away game'], ['חוץ', 'Away'], ['מול', 'vs'], ['נגד', 'vs'], ['ניצחון', 'Win'], ['הפסד', 'Loss'], ['ניצחה ב', 'Won by '],
  ['ליגת ווינר סל', 'Winner League'], ['גביע ווינר סל', 'Winner Cup'], ['גביע ווינר', 'Winner Cup'], ['גביע המדינה', 'State Cup'], ['יורוקאפ', 'EuroCup'], ['הסופרקאפ הישראלי', 'Israeli Super Cup'], ['משחקי הכנה', 'Friendlies'], ['מפעל', 'Competition'], ['כל המפעלים', 'All competitions'], ['לפי מפעל', 'By competition'],
  ['פלייאוף ליגת ווינר סל', 'Winner League playoffs'], ['פלייאוף היורוקאפ', 'EuroCup playoffs'], ['העפילה לפלייאוף', 'Made the playoffs'], ['פלייאוף', 'Playoffs'], ['פליי-אין', 'Play-in'], ['פליי', 'Play'],
  ['רבע גמר', 'Quarter-final'], ['חצי גמר', 'Semi-final'], ['שמינית גמר', 'Round of 16'], ['גמר', 'Final'], ['שלב הנוקאאוט', 'Knockout stage'], ['עולות לשלב הבא', 'Advance to next stage'], ['בית תחתון', 'Lower group'],
  ['הבראקט של עונת', 'Bracket, season'], ['הבראקט', 'Bracket'], ['בראקט', 'Bracket'], ['הטבלאות של עונת', 'Standings, season'], ['עונת', 'Season'], ['עונה', 'Season'],
  ['רבע ראשון', '1st quarter'], ['רבע שני', '2nd quarter'], ['רבע שלישי', '3rd quarter'], ['רבע רביעי', '4th quarter'], ['רבע', 'Quarter'], ['מחצית', 'Halftime'], ['הארכה', 'Overtime'], ['סיום', 'Final'], ['תחילת', 'Start of'],
  ['תוצאה לפי רבעים', 'Score by quarter'], ['התוצאה בלייב', 'Live score'], ['תוצאות', 'Results'], ['תוצאה', 'Score'], ['ממתין לתוצאה', 'Awaiting result'], ['ממתין', 'Waiting'],
  ['שחקנים בולטים', 'Top performers'], ['מובילי הפועל', 'Hapoel leaders'], ['שחקנים', 'Players'], ['שחקן', 'Player'], ['צוות', 'Staff'], ['צוות האימון', 'Coaching staff'], ['בעלי תפקידים', 'Staff'], ['מאמן', 'Coach'],
  ['גארדים', 'Guards'], ['פורוורדים', 'Forwards'], ['סנטרים', 'Centers'], ['גארד', 'Guard'], ['פורוורד', 'Forward'], ['סנטר', 'Center'], ['עמדה', 'Position'], ['כל העמדות', 'All positions'], ['גובה', 'Height'], ['תאריך לידה', 'Date of birth'], ['ת.לידה', 'DOB'], ['אזרחות', 'Citizenship'], ['גיל', 'Age'], ['מדינה', 'Country'],
  ['סטטיסטיקה קבוצתית', 'Team stats'], ['סטטיסטיקה אישית', 'Player stats'], ['ממוצע למשחק', 'Per game'], ['המשחק הכי חזק', 'Best game'], ['המשחק האחרון', 'Last game'],
  ['נקודות', 'Points'], ['ריבאונדים', 'Rebounds'], ['ריבאונד התקפה', 'Offensive rebound'], ['ריבאונד הגנה', 'Defensive rebound'], ['אסיסטים', 'Assists'], ['אסיסט', 'Assist'], ['חטיפות', 'Steals'], ['חטיפה', 'Steal'], ['חסימות', 'Blocks'], ['חסימה', 'Block'], ['איבודים', 'Turnovers'], ['איבוד', 'Turnover'], ['עבירות', 'Fouls'],
  ['קליעה מהשדה', 'Field goals'], ['קליעה לשלוש', 'Three-pointers'], ['קליעה מהעונשין', 'Free throws'], ['החטאה לשלוש', 'Missed three'], ['החטאה מהעונשין', 'Missed free throw'], ['שלשה', 'Three-pointer'], ['עונשין', 'Free throw'], ['פסק זמן טלוויזיוני', 'TV timeout'], ['פסק זמן', 'Timeout'],
  ['עבירת התקפה', 'Offensive foul'], ['עבירה טכנית למאמן', 'Coach technical foul'], ['עבירה טכנית', 'Technical foul'], ['עבירה בוטה', 'Flagrant foul'], ['עבירה', 'Foul'], ['סה״כ', 'Total'], ['חמישייה', 'Starters'], ['קבוצתי', 'Team'], ['אישי', 'Personal'],
  ['נצ׳', 'W'], ['הפ׳', 'L'], ['מש׳', 'GP'], ['נק׳', 'Pts'], ['ריב׳', 'Reb'], ['אס׳', 'Ast'], ['חט׳', 'Stl'], ['חס׳', 'Blk'], ['איב׳', 'TO'], ['עב׳', 'PF'], ['דק׳', 'Min'], ['מ׳', 'M'], ['שנ׳', 'sec'],
  ['מקום', 'Rank'], ['קבוצה', 'Team'], ['שם הקבוצה', 'Team name'], ['רצף', 'Strk'], ['מחזור', 'Round'], ['שלב', 'Stage'],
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
P.push(...[
  ["לפני שריקת הפתיחה","Before tip-off"],
  ["הרבעים","Quarters"],
  ["קליעה ל-2","2-point shots"],
  ["החטאה ל-2","Missed 2-pointer"],
  ["– קליעה ל-2","– 2-point shot"],
  ["מהשדה","from the field"],
  ["שלוש","three"],
  ["כל המשחק","Full game"],
  ["אתגר מאמן","Coach challenge"],
  ["יריבה","Opponent"],
  ["הערוץ","The channel"],
  ["תוצאה בלייב","Live score"],
  ["לחיצה","tap"],
  ["לחיצות","taps"],
  ["לביטול גרסאות בטא","To disable beta versions"],
  ["לגרסאות בטא","To enable beta versions"],
  ["חסומות בהגדרות המכשיר","blocked in device settings"],
  ["לכרטיסים","To tickets"],
  ["עמוד","Page"],
  ["של הכרטיס","of the ticket"],
  ["הכרטיס","The ticket"],
  ["הצגה","Display"],
  ["סוג","Type"],
  ["· הטוב מ-","· best of"],
  ["גרסה חדשה","New version"],
  ["עדכון","Update"],
  ["קבוצת הפועל ירושלים","Hapoel Jerusalem team"],
  ["ממתינים לשריקת הפתיחה","Waiting for tip-off"],
  ["מקום למדבקה","Space for the sticker"],
  ["כדי לראות את התוצאה בלייב במגש ההתראות יש לאשר התראות לאפליקציה בהגדרות המכשיר","To see the live score in the notification tray, allow notifications for the app in device settings"],
  ["מצב בדיקה: המשחק הבא מוצג כמשחק בלייב","Test mode: the next game is shown as live"],
  ["משחק בלייב:","Live game:"],
  ["משחק עכשיו:","Game now:"],
  ["בגרסה בלי הספירה לאחור נשאר מקום ריק – שם שמים את מדבקת הספירה לאחור של אינסטגרם","In the version without the countdown, a blank space is left – that is where you place the Instagram countdown sticker"],
  ["LiveStats של מנהלת ליגת ווינר סל","LiveStats of the Winner League management"],
  ["התוצאה מוצגת עכשיו גם ב-Now Bar","The score is now also shown in the Now Bar"],
  ["אנדרואיד לא הציג את התוצאה ב-Now Bar","Android did not show the score in the Now Bar"],
  ["כדי לראות את התוצאה ב-Now Bar יש להפעיל","To see the score in the Now Bar, turn on"],
  ["לאפליקציה בהגדרות ההתראות של המכשיר","for the app in the device notification settings"],
  ["כרטיס התוצאה כבוי בהגדרות האפליקציה","The score card is off in the app settings"],
  ["כבוי בהגדרות ההתראות של המכשיר","off in the device notification settings"],
  ["פועל – הכרטיס מוצג","active – the card is shown"],
  ["משחק עכשיו, אבל הכרטיס לא מוצג","game now, but the card is not shown"],
  ["הכרטיס הוסר במשחק הזה – ייפתח שוב כשפותחים את האפליקציה","The card was dismissed for this game – it will reopen when the app is opened"],
  ["אין משחק עכשיו (מופעל 10 דקות לפני שריקת הפתיחה)","No game now (turns on 10 minutes before tip-off)"],
  ["· ברשימה:","· in list:"],
  ["· מוצג:","· shown:"],
  ["· ערוץ:","· channel:"],
  ["· רקע:","· background:"],
  ["· שורה","· line"],
  ["· טקסט","· text"],
  ["סיום רבע רביעי (משחק עם הארכה)","End of 4th quarter (game with overtime)"],
  ["הסמלים, התוצאה, הרבע, השעון ומהלך המשחק (נעלם אחרי 20 שניות)","Logos, score, quarter, clock and play by play (disappears after 20 seconds)"],
  ["התראת בדיקה: ההתראות של הפועל ירושלים פועלות","Test notification: Hapoel Jerusalem notifications are working"],
  ["כל ההתראות של האפליקציה בנוסח המדויק.","All app notifications, word for word."],
  ["שולחת עכשיו למכשיר. הנתונים מהמשחק הבא (","sends to the device now. The data is from the next game ("],
  ["); התוצאות לדוגמה.","); the scores are samples."],
  ["לוח המשחקים באתר הרשמי","Schedule on the official site"],
  ["Now Bar · שורה","Now Bar · line"],
  ["Now Bar · טקסט","Now Bar · text"],
  ["פעילות – יופיעו גם במגש ההתראות של המכשיר","on – they will also appear in the device notification tray"],
  ["כבויות. הפעילו כדי לקבל תזכורות ועדכוני תוצאות","off. Turn on to get reminders and score updates"],
  ["אפשר לאשר התראות בהגדרות המכשיר › אפליקציות","You can allow notifications in device settings › Apps"],
  ["לפתיחת הגדרות ההתראות במכשיר","Open the device notification settings"],
  ["במגש ההתראות ובמסך הנעילה","In the notification tray and on the lock screen"],
  ["איך להציג את התוצאה בלייב","How to show the live score"],
  ["כרטיס התוצאה של האפליקציה, עם סמלי הקבוצות.","The app score card, with team logos."],
  ["מופעלים לאפליקציה). במכשיר אחר – כרטיס התוצאה של האפליקציה.","turned on for the app). On another device – the app score card."],
  ["להמשיך לעקוב ברקע גם כשהאפליקציה סגורה","Keep following in the background even when the app is closed"],
  ["כרטיס התוצאה ממשיך להתעדכן גם כשהאפליקציה סגורה לגמרי. אנדרואיד ישאל אם לאפשר פעולה בלי חיסכון בסוללה – כדאי לאשר.","The score card keeps updating even when the app is fully closed. Android will ask whether to allow running without battery saving – it is worth allowing."],
  ["לא הצלחנו לקרוא את ה-PDF. נסו צילום מסך של הכרטיס","We could not read the PDF. Try a screenshot of the ticket"],
  ["המכשיר לא מאפשר לשמור קבצים באפליקציה.","The device does not allow saving files in the app."],
  ["מעלים צילום מסך או PDF של הכרטיס, והאפליקציה מציגה רק את קוד ה-QR שלו. הקובץ נשמר רק בטלפון שלך. כרטיס למשחק נמחק אחרי שבוע; מנוי נשמר עד שתמחקו אותו.","Upload a screenshot or PDF of the ticket, and the app shows only its QR code. The file is saved only on your phone. A game ticket is deleted after a week; a membership is kept until you delete it."],
  ["הטבלאות והבראקט: 365Scores","Standings and bracket: 365Scores"],
  ["הטבלאות והבראקט","Standings and bracket"],
  ['סיום רבע ראשון','End of 1st quarter'],['התחלת רבע ראשון','Start of 1st quarter'],['סיום רבע שני','End of 2nd quarter'],['התחלת רבע שני','Start of 2nd quarter'],['סיום רבע שלישי','End of 3rd quarter'],['התחלת רבע שלישי','Start of 3rd quarter'],['סיום רבע רביעי','End of 4th quarter'],['התחלת רבע רביעי','Start of 4th quarter'],['סיום הארכה','End of overtime'],['התחלת הארכה','Start of overtime'],['סיום אחרי הארכה – ניצחון','Final after overtime – win'],['סיום אחרי הארכה – הפסד','Final after overtime – loss'],['סיום המשחק – ניצחון','Final – win'],['סיום המשחק – הפסד','Final – loss'],['סיום המשחק (לאחר הארכה)','Game over (after overtime)'],['סיום המשחק','Game over'],
  ['בורגוס','Burgos'],['וילנה','Vilnius'],['טורטונה','Tortona'],['לובליאנה','Ljubljana'],['מלחה','Malha Arena'],['רוסטוק','Rostock'],['ספורט1','Sport 1'],['ספורט3','Sport 3'],['ספורט4','Sport 4'],['(לא סופי)','(not final)'],
  ["סשה אוברדוביץ׳","Sasa Obradovic"],
  ["מאמן ראשי","Head Coach"],
  ["שי אולארצ׳יק","Shai Olerarczyk"],
  ["עוזר מאמן","Assistant Coach"],
  ["תאודורוס ינאקופולוס","Theodoros Giannakopoulos"],
  ["בוריס פטה","Boris Pete"],
  ["בעלים","Owner"],
  ["מתן אדלסון","Matan Adelson"],
  ["בעלים שותף","Co-Owner"],
  ["גל מקל","Gal Mekel"],
  ["מנכ\"ל","CEO"],
  ["אורן אריאלי","Oren Arieli"],
  ["מנהל מקצועי","Professional Director"],
  ["דן שמיר","Dan Shamir"],
  ["מנהל קבוצה","Team Manager"],
  ["גיא לביא","Guy Lavi"],
  ["מאמן יכולות אישיות","Personal Skills Coach"],
  ["יאיר שבח","Yair Shevach"],
  ["ראש מחלקת ביצועים","Head of performance"],
  ["גיא גפני","Guy Gafni"],
  ["מאמן יכולות גופניות","Physical Performance Coach"],
  ["אפי אביב","Efi Aviv"],
  ["רופא","Doctor"],
  ["ד\"ר רון רוזנטל","Dr. Ron Rosenthal"],
  ["פיזיותרפיסט","Physiotherapist"],
  ["גיא בר זכאי","Guy Bar Zakai"],
  ["מנהלת מחלקת הכנסות","Head of Sales Department"],
  ["ליאת קידר","Liat Kedar"],
  ["מנהל שיווק","Marketing"],
  ["נועם פיקסלר","Noam Pixlar"],
  ["מנכ״ל","CEO"],
  ["ד״ר רון רוזנטל","Ron Rosenthal"],
  ['מהלך','Plays'],
  ['כל השלבים','All stages'],['שמינית גמר, רבע גמר, חצי גמר וגמר','Round of 16, quarter-final, semi-final and final'],
  ['לתוצאה','result'],['ממתין','Awaiting'],
  ['לב המושבה, נס ציונה','Lev HaMoshava, Ness Ziona'],['היובל, הרצליה','HaYovel, Herzliya'],['פיס ארנה, ירושלים','Pais Arena, Jerusalem'],['היכל מנורה מבטחים, ת״א','Menora Mivtachim Arena, Tel Aviv'],['היכל קבוצת שלמה, ת״א','Shlomo Group Arena, Tel Aviv'],['היכל טוטו, חולון','Toto Arena, Holon'],['אנרבוקס, חדרה','Enerbox, Hadera'],['הקריה, אשדוד','HaKirya, Ashdod'],['היכל הספורט, ','Sports Hall, '],['הבתים','Group stage'],['ירושלים','Jerusalem'],['חדרה','Hadera'],['אשדוד','Ashdod'],['חולון','Holon'],['הרצליה','Herzliya'],['נס ציונה','Ness Ziona'],['ת״א','Tel Aviv'],['באר שבע','Beer Sheva'],['רעננה','Ra\'anana'],['קריית אתא','Kiryat Ata'],['דימונה','Dimona'],['עפולה','Afula'],['חיפה','Haifa'],
  ['אפליקציית אוהדים לא רשמית של הפועל ירושלים בכדורסל: לוח המשחקים והתוצאות, משחקים בלייב עם סטטיסטיקה ומהלך המשחק, הטבלאות והבראקטים, הסגל, החדשות והתקצירים, התראות על המשחקים, וגישה לכרטיסים, לחנות ולמנוי – הכל במקום אחד. האפליקציה לא שייכת למועדון ולא פועלת מטעמו.','Unofficial Hapoel Jerusalem basketball fan app: schedule and results, live games with stats and play by play, standings and brackets, the squad, news and highlights, game notifications, and access to tickets, the store and membership – all in one place. The app is not affiliated with the club and does not act on its behalf.'],
  ['בגרסת הדפדפן האפליקציה מתעדכנת לבד.','In the browser version the app updates itself.'],
['מאמן ראשי','Head coach'],['עוזר מאמן','Assistant coach'],['רכז','Point guard'],['פורוורד-סנטר','Forward-Center'],['גארד-פורוורד','Guard-Forward'],['ישראל','Israel'],['סרביה','Serbia'],['ארה׳׳ב','USA'],["ארה''ב",'USA'],['ארה״ב','USA'],['גאורגיה','Georgia'],
  ['2 נק׳ לניצחון, נקודה להפסד','2 pts per win, 1 per loss'],['לפלייאוף','playoffs'],['לפליי-אין','play-in'],['בסדרות הטוב מ-3','best-of-3 series'],['בסדרות הטוב מ-5','best-of-5 series'],['בסדרות הטוב מ','best-of'],['נוקאאוט במשחק אחד','Single-game knockout'],['וגמר','and final'],
  ['עוד לא פורסם. הצמדים יופיעו כאן כשייקבעו.','Not published yet. Matchups will appear here once set.'],['במפעל הזה עוד לא פורסמו.','Not published yet for this competition.'],
  ['הטבלה: האתר הרשמי של מנהלת ליגת ווינר סל','Standings: official Winner League site'],['הטבלאות: האתר הרשמי של היורוקאפ (EuroLeague API)','Standings: official EuroCup site (EuroLeague API)'],['שמות הקבוצות, הסמלים, המפעל והשלב','Team names, logos, competition and stage'],['שמות הקבוצות, הסמלים והמפעלים','Team names, logos and competitions'],['שמות הקבוצות, הסמלים, המפעלים והשלבים','Team names, logos, competitions and stages'],['המועד והמיקום: האתר הרשמי של הפועל ירושלים','Date and venue: official Hapoel Jerusalem site'],['לוח המשחקים, התאריכים, השעות והמיקומים: האתר הרשמי של הפועל ירושלים','Schedule, dates, times and venues: official Hapoel Jerusalem site'],['השחקנים ותמונותיהם, צוות האימון ובעלי התפקידים: האתר הרשמי של הפועל ירושלים','Players and photos, coaching staff and staff: official Hapoel Jerusalem site'],['הסטטיסטיקה, התוצאות לפי רבעים ומהלך המשחק','Stats, quarter scores and play by play'],['המידע והסטטיסטיקה של השחקן','Player info and stats'],['הנתונים מ','Data from'],['האתר הרשמי','Official site'],['האתר הרשמי של היורוקאפ','Official EuroCup site'],['מנהלת ליגת ווינר סל','Winner League management'],['של הפועל ירושלים','of Hapoel Jerusalem'],
  ['הסגל עוד לא נטען לאפליקציה.','The squad has not loaded yet.'],['לוח המשחקים עוד לא נטען לאפליקציה.','The schedule has not loaded yet.'],['משחקי העונה עוד לא נטענו לאפליקציה.','Season games have not loaded yet.'],['הסטטיסטיקה האישית של המשחק לא נטענה לאפליקציה.','Player stats for this game have not loaded.'],['הסטטיסטיקה המפורטת של המשחק לא נטענה לאפליקציה.','Detailed stats for this game have not loaded.'],['הסטטיסטיקה הקבוצתית של המשחק לא נטענה לאפליקציה.','Team stats for this game have not loaded.'],['סיכום הרבעים של המשחק לא נטען לאפליקציה.','Quarter summary for this game has not loaded.'],['הסטטיסטיקה של המשחק תופיע כאן אחרי שריקת הסיום','Game stats will appear here after the final whistle'],['השחקן לא נמצא ב-365Scores, ולכן אין לו סטטיסטיקה אישית.','Player not found on 365Scores, so no personal stats.'],['השחקן עוד לא נכלל בסגל של משחק עם נתונים העונה.','The player has not yet been in a game roster with data this season.'],
  ['התוצאה תופיע כאן כשתתעדכן מהמקור הרשמי','The score will appear here once updated from the official source'],['התוצאה בלייב תופיע כאן ברגע שתתקבל','Live score will appear here once received'],['הסטטיסטיקה של המשחק','Game stats'],['המפגש הקודם העונה','Previous meeting this season'],['המשחקים האחרונים של הפועל','Hapoel recent games'],['המשחק האחרון','Last game'],['הרבעים וההארכות','Quarters and overtime'],['טבלה – אפשר לגלול לצד','Table – scroll sideways'],['משחק בית מול','Home game vs'],['משחק חוץ מול','Away game vs'],['משחק אחר משחק','Game by game'],['חמישייה · ר״ה = ריבאונד התקפה · ר״ג = ריבאונד הגנה','Starters · OR = offensive rebound · DR = defensive rebound'],['מש׳ = משחקים שבהם נכלל בסגל · ר״ה = ריבאונד התקפה · ר״ג = ריבאונד הגנה · בלי משחקי הכנה','GP = games on the roster · OR = offensive rebound · DR = defensive rebound · excludes friendlies'],['ר״ה','OR'],['ר״ג','DR'],
  ['אנדרואיד','Android'],['כרטיס התוצאה בלייב קיים רק באפליקציית האנדרואיד','The live score card exists only in the Android app'],['האפליקציה בודקת עדכונים בכל פתיחה. כשיש גרסה חדשה צריך לעדכן כדי להמשיך.','The app checks for updates on every launch. When a new version is available you must update to continue.'],['האפליקציה מעודכנת לגרסה האחרונה','The app is up to date'],['לא ניתן לבדוק כרגע. נסו שוב בעוד כמה דקות','Cannot check right now. Try again in a few minutes'],['גרסאות בטא הופעלו','Beta versions enabled'],['גרסאות בטא בוטלו – יוצעו רק גרסאות רשמיות','Beta versions disabled – only official versions will be offered'],['גרסת אלפא חדשה','New alpha version'],['גרסת בטא חדשה','New beta version'],['כדי להמשיך להשתמש באפליקציה צריך לעדכן','You must update to keep using the app'],['מוריד את העדכון','Downloading update'],['הורדה דרך הדפדפן','Download via browser'],['נסו שוב, או הורידו את העדכון דרך הדפדפן ופתחו את הקובץ','Try again, or download the update via the browser and open the file'],['אשרו בהגדרות שנפתחו','Approve in the settings that opened'],['חזרו לכאן ולחצו שוב','Come back here and tap again'],['התרת התקנה ממקור זה','Allow installs from this source'],['במסך ההתקנה שנפתח לחצו','On the install screen, tap'],['אם הוא לא נפתח, לחצו שוב','If it did not open, tap again'],
  ['אפליקציית אוהדים לא רשמית של הפועל ירושלים בכדורסל','Unofficial Hapoel Jerusalem basketball fan app'],['לא שייכת למועדון','not affiliated with the club'],['העיצוב המקורי של האפליקציה: זכוכית מעל הרקע האדום המונפש.','The original design: glass over the animated red background.'],['רקע חלק בלי הפסים המונפשים. הכותרת וסרגל הניווט נשארים מטושטשים.','Plain background without the animated stripes. The header and navigation bar stay blurred.'],
  ['ההתראות הופעלו – עדכונים יופיעו גם במגש ההתראות של המכשיר','Notifications enabled – updates will also appear in the device notification tray'],['ההרשאה להתראות לא אושרה – אפשר לאשר אותה בהגדרות המכשיר','Notification permission was not granted – you can allow it in device settings'],['ההתראות כובו','Notifications turned off'],['ההתראות של האפליקציה חסומות בהגדרות המכשיר','App notifications are blocked in device settings'],['המכשיר או הדפדפן לא תומכים בהתראות','This device or browser does not support notifications'],['התזכורת בוטלה','Reminder cancelled'],['תזכורת שעה לפני המשחק הוגדרה','One-hour game reminder set'],['תזכורת פעילה – לחצו לביטול','Reminder active – tap to cancel'],['תזכורת למשחק','Game reminder'],['ביטול תזכורת','Cancel reminder'],['תזכורת שעה לפני שריקת הפתיחה','Reminder one hour before tip-off'],['כל ההתראות נקראו','All notifications read'],['החליקו התראה הצידה כדי למחוק אותה','Swipe a notification aside to delete it'],['פתיחת מכירת כרטיסים ומבצעים בחנות','Ticket sales and store promotions'],['עדכוני תוצאה בהתחלה ובסיום של כל רבע ובסיום המשחק','Score updates at the start and end of each quarter and at game end'],['עדכונים חיים','Live updates'],['במהלך המשחק','During the game'],['לפני המשחק','Before the game'],['תחילת רבע','Quarter start'],['סיום רבע','Quarter end'],['מצב בדיקה','Test mode'],['מצב בדיקה כובה','Test mode off'],['כרטיס התוצאה','Score card'],['כרטיס התוצאה בלייב','Live score card'],['מצב כרטיס התוצאה בטלפון','Phone score card mode'],['תצוגת הלייב','Live display'],['כללי','General'],['נתונים','Data'],['תצוגה','Display'],['ניווט ראשי','Main navigation'],['ניווט','Navigation'],['שליחה','Send'],['נשלחה:','Sent:'],['מרכז ההתראות','Notification center'],
  ['הכרטיס נשמר – יימחק אוטומטית בעוד שבוע','Ticket saved – it will be deleted automatically in a week'],['יימחק אוטומטית בעוד','Deleted automatically in'],['יימחק אוטומטית היום','Deleted automatically today'],['נשמר עד שתמחקו אותו','Kept until you delete it'],['המנוי נשמר באפליקציה','Membership saved in the app'],['עוד לא שמרת כרטיסים. הכרטיס יופיע כאן, ובלחיצה ייפתח במסך מלא לסריקה בכניסה.','No tickets saved yet. A ticket will appear here and open full screen for scanning at the entrance.'],['למחוק את הכרטיס מהאפליקציה?','Delete the ticket from the app?'],['למחוק את המנוי מהאפליקציה?','Delete the membership from the app?'],['העלאת כרטיס (תמונה או PDF)','Upload ticket (image or PDF)'],['העלאת מנוי (תמונה או PDF)','Upload membership (image or PDF)'],['אפשר להעלות תמונה או PDF בלבד','Only an image or PDF can be uploaded'],['הקובץ גדול מדי (עד 25MB)','File too large (up to 25MB)'],['לא הצלחנו לשמור את הקובץ','Could not save the file'],['הגבירו את בהירות המסך לסריקה בכניסה','Turn up screen brightness for scanning at the entrance'],['קוד QR של הכרטיס','Ticket QR code'],['לא נמצא קוד QR בקובץ – מוצג הקובץ המלא','No QR code found in the file – showing the full file'],['מחפש את קוד ה-QR…','Looking for the QR code…'],['מחפש את הקוד…','Looking for the code…'],['ממיר את ה-PDF…','Converting the PDF…'],['שומר את הכרטיס…','Saving the ticket…'],['משחק אחר / לא מהרשימה','Other game / not on the list'],['לאיזה משחק?','Which game?'],['כרטיס למשחק','Game ticket'],['מנוי','Membership'],['לרכישת כרטיסים באתר הרשמי','Buy tickets on the official site'],['לחנות הרשמית','To the official store'],['למנוי ולאזור האישי','To membership and personal area'],['לתקציר המשחק ביוטיוב','Game recap on YouTube'],['מעלים צילום מסך או PDF של הכרטיס','Upload a screenshot or PDF of the ticket'],
  ['האתר הרשמי לא מאפשר הצגה בתוך אפליקציות אחרות, ולכן הוא נפתח בלשונית נפרדת. אחרי הפעולה אפשר לחזור לכאן.','The official site cannot be shown inside other apps, so it opens in a separate tab. Afterwards you can return here.'],['התצוגה הנוכחית חוסמת אתרים חיצוניים בתוך האפליקציה, ולכן האתר נפתח בלשונית נפרדת.','This view blocks external sites inside the app, so the site opens in a separate tab.'],['טוען את האתר…','Loading site…'],['שיתוף לסטורי','Share to story'],['איזה סטורי לשתף?','Which story to share?'],['מכין תמונה לשיתוף…','Preparing image to share…'],['מכין סרטון לסטורי…','Preparing story video…'],['הסרטון נשמר – אפשר להעלות אותו לסטורי','Video saved – you can upload it to your story'],['התמונה נשמרה – אפשר להעלות אותה לסטורי','Image saved – you can upload it to your story'],
  ['יושב סופר את הדקות... עוד שעה מתחילים!!!','Counting the minutes... one hour to go!!!'],['אין משחקים קרובים ברשימה של הטלפון','No upcoming games in the phone list'],['מה חדש','What is new'],['לכל הכתבות','All articles'],['חדשות המועדון','Club news'],['בטא','Beta'],['על האפליקציה','About'],
  ['דקות','Minutes'],['עונת','Season'],
]);
P.push(...[
  ["דבונטה קייקוק","Devontae Cacok"],
  ["ג׳ארד הארפר","Jared Harper"],
  ["קנת׳ לופטון ג׳וניור","Kenneth Lofton Jr."],
  ["ג׳יילן סמית׳","Jaleen Smith"],
  ["לורנזו בראון","Lorenzo Brown"],
  ["שחר לוברבוים","Shahar Luberboim"],
  ["יותם חנוכי","Yotam Hanochi"],
  ["שייק מילטון","Shake Milton"],
  ["דושאן מילטיץ׳","Dusan Miletic"],
  ["רועי הובר","Roi Huber"],
  ["נמרוד לוי","Nimrod Levi"],
  ["ליאור הרשקו","Lior Hershko"],
  ["דייויד רודי","David Roddy"],
  ["גבריאל צאצאשוילי","Gabriel Chachashvili"],
  ["איתן בורג","Ethan Burg"],
  ["יובל זוסמן","Yovel Zoosman"],
  ["דבונטיי קאקוק","Devontae Cacok"],
  ["דבונטה קאקוק","Devontae Cacok"],
  ["ג׳יילן סמית׳","Jaylen Smith"],
  ["ג׳יילן סמית","Jaylen Smith"],
  ["קנת לופטון ג׳וניור","Kenneth Lofton Jr."],
  ["קנת׳ לופטון","Kenneth Lofton Jr."],
  ["דייויד רודי","David Roddy"],
  ["שייק מילטון","Shake Milton"],
  ["דושאן מילטיץ׳","Dusan Miletic"],
  ["סשה אוברדוביץ׳","Sasa Obradovic"],
  ["סשה אוברדוביץ","Sasa Obradovic"],
  ["סמית׳","Smith"],
  ["קאקוק","Cacok"],
  ["מילטון","Milton"],
  ["לופטון","Lofton"],
  ["רודי","Roddy"],
  ["בראון","Brown"],
  ["הארפר","Harper"],
  ["מילטיץ׳","Miletic"],
  ["הובר","Huber"],
  ["חנוכי","Hanochi"],
  ["לוברבוים","Luberboim"],
  ["זוסמן","Zoosman"],
  ["בורג","Burg"],
]);
const EXTRA = [['בינואר', 'Jan'], ['בפברואר', 'Feb'], ['במרץ', 'Mar'], ['באפריל', 'Apr'], ['במאי', 'May'], ['ביוני', 'Jun'], ['ביולי', 'Jul'], ['באוגוסט', 'Aug'], ['בספטמבר', 'Sep'], ['באוקטובר', 'Oct'], ['בנובמבר', 'Nov'], ['בדצמבר', 'Dec']];
DAYS.forEach((d, i) => { P.push(['יום ' + d, DAYS_EN[i]]); });
MONTHS.forEach((m, i) => P.push([m, MONTHS_EN[i]]));
P.push(...EXTRA);

/* כללים עם מספרים */
const GR = { 'א': 'A', 'ב': 'B', 'ג': 'C', 'ד': 'D' };
const ORD = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10 < 4 ? n % 10 : 0]);
const R = [
  [/^נ(\d+)$/, '$1W'], [/^ה(\d+)$/, '$1L'],
  [/אין משחק עכשיו \(מופעל 10 דקות לפני שריקת הפתיחה\)/g, 'No game now (turns on 10 minutes before tip-off)'], [/הסמלים, התוצאה, הרבע, השעון ומהלך המשחק \(נעלם אחרי 20 שניות\)/g, 'Logos, score, quarter, clock and play by play (disappears after 20 seconds)'],
  [/סיום Q(\d)/g, 'End of Q$1'], [/תחילת Q(\d)/g, 'Start of Q$1'],
  [/ניצחה ב-(\d+) מתוך (\d+) הרבעים וההארכות/g, 'won $1 of $2 quarters and overtimes'], [/ניצחה ב-(\d+) מתוך (\d+) הרבעים/g, 'won $1 of $2 quarters'],
  [/^נ$/, 'W'], [/^ה$/, 'L'], [/^(\d+) נ$/, '$1 W'], [/^(\d+) ה$/, '$1 L'],
  [/מקום (\d+)/g, (m, n) => ORD(+n) + ' place'],
  [/בית ([א-ד])['׳]/g, (m, x) => 'Group ' + GR[x]], [/אין (\S+) להצגה/g, 'No $1 to show'],
  [/לפני (\d+) דקות/g, '$1 minutes ago'], [/לפני (\d+) שעות/g, '$1 hours ago'], [/לפני (\d+) ימים/g, '$1 days ago'],
  [/מחזור (\d+)/g, 'Round $1'], [/רבע (\d)/g, 'Q$1'], [/Q(\d)/g, 'Q$1'],
  [/(\d+) דקות/g, '$1 min'], [/(\d+) שעות/g, '$1 hours'], [/(\d+) ימים/g, '$1 days'], [/(\d+) שניות/g, '$1 sec'],
];
const BOUND = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/* שמות קבוצות כמו ב-365Scores. שם שהוא גם מילה רגילה או שם עיר (אולם, ריגה…) מוחלף רק כשהוא כל הטקסט */
const CITY = new Set(['בוטבגרד', 'בוסנה', 'כמניץ', 'אולם', 'ריגה', 'רומא', 'ונציה', 'נאפולי', 'טרנטו', 'פרנקפורט', 'מנרסה', 'לה מאן']);
const TEAM_EN = new Map(), TEAM_HE = new Map(), EXACT_EN = new Map();
for (const [app, he, en] of TEAM_NAMES) for (const k of [app, he]) {
  TEAM_HE.set(k, he);
  if (CITY.has(k)) EXACT_EN.set(k, en); else TEAM_EN.set(k, en);
}
/* 365Scores עדיין כותבים את השם הישן */
TEAM_HE.set('מכבי אשדוד/באר טוביה', 'מכבי אשדוד'); TEAM_EN.set('מכבי אשדוד/באר טוביה', 'Maccabi Ashdod');
for (const [k, v] of TEAM_EN) P.push([k, v]);
const teamRE = keys => new RegExp('(?<![א-תA-Za-z])(?:' + [...keys].sort((a, b) => b.length - a.length).map(BOUND).join('|') + ')(?![א-תA-Za-z])', 'g');
P.sort((a, b) => b[0].length - a[0].length);
const MAP = new Map(P);
/* "ה", "ב", "ל", "מ", "ו", "ש" כתחילית דבוקה: ננסה גם בלי התחילית, ואז נשמור את משמעותה לפי כלל פשוט */
const DYN_KEY = 'hpj-names';
let DYN = new Map(), DRE = null;
try { DYN = new Map(Object.entries(JSON.parse(localStorage.getItem(DYN_KEY) || '{}'))); } catch (e) { }
const buildDyn = () => { DRE = DYN.size ? new RegExp('(?<![א-ת])(?:' + [...DYN.keys()].sort((a, b) => b.length - a.length).map(BOUND).join('|') + ')(?![א-ת])', 'g') : null; };
buildDyn();
/* שמות שנלמדו מהאתר הרשמי (עברית → אנגלית), נשמרים במכשיר */
export const addNames = pairs => { let ch = 0; for (const [h, e] of pairs) if (h && e && DYN.get(h) !== e) { DYN.set(h, e); ch = 1; } if (ch) { buildDyn(); try { localStorage.setItem(DYN_KEY, JSON.stringify(Object.fromEntries(DYN))); } catch (e) { } } };
const HE_RE = teamRE([...TEAM_HE.keys()].filter(k => !CITY.has(k)));
/* שם קבוצה לתצוגה (גם לציור על קנבס ולהתראות) */
export const teamName = s => { const v = String(s || ''); if (L === 'en') return EXACT_EN.get(v) || t(v); return TEAM_HE.get(v) || v.replace(HE_RE, m => TEAM_HE.get(m)); };
/* לחלק הנייטיב (ווידג'טים, כרטיס לייב) שהוא בעברית בלבד */
export const teamNameHe = s => TEAM_HE.get(String(s || '')) || String(s || '');
/* עיר המשחק: שלא תוחלף בשם הקבוצה שנקראת כמוה */
const VENUE_EN = { 'אולם': 'Ulm', 'ריגה': 'Riga', 'רומא': 'Rome', 'ונציה': 'Venice', 'נאפולי': 'Naples', 'טרנטו': 'Trento', 'פרנקפורט': 'Frankfurt', 'מנרסה': 'Manresa', 'לה מאן': 'Le Mans' };
export const venueName = v => L === 'en' && VENUE_EN[String(v || '').trim()] || v;
const RE = new RegExp('(?<![א-ת])(?:' + P.map(p => BOUND(p[0])).join('|') + ')(?![א-ת])', 'g');
const HEB = /[א-ת]/;

const TL = { א: 'a', ב: 'b', ג: 'g', ד: 'd', ה: 'h', ו: 'v', ז: 'z', ח: 'h', ט: 't', י: 'y', כ: 'k', ך: 'k', ל: 'l', מ: 'm', ם: 'm', נ: 'n', ן: 'n', ס: 's', ע: 'a', פ: 'p', ף: 'f', צ: 'ts', ץ: 'ts', ק: 'k', ר: 'r', ש: 'sh', ת: 't', '׳': '' };
/* תעתיק גס לשמות שאין להם תרגום במילון (שמות שחקנים וכד'), רק לטקסט קצר */
const translit = w => w.replace(/[א-ת]+/g, h => { let o = ''; for (let i = 0; i < h.length; i++) { const c = h[i]; o += c === 'ו' && i > 0 && i < h.length - 1 ? 'o' : c === 'י' && i > 0 && i < h.length - 1 ? 'i' : (TL[c] != null ? TL[c] : ''); if (i === 0 && /[aeiou]/.test(o)) { } } return o.charAt(0).toUpperCase() + o.slice(1); });
export const _audit = { translit: true };
const shortName = s => s.length <= 28 && s.trim().split(/\s+/).length <= 3 && !/[.!?:,]/.test(s);
const tr = s => {
  if (!HEB.test(s)) return s;
  const ex = EXACT_EN.get(s.trim()); if (ex) return s.replace(s.trim(), ex);
  let o = s;
  for (const [re, to] of R) o = o.replace(re, to);
  if (DRE) o = o.replace(DRE, m => DYN.get(m));
  o = o.replace(RE, m => MAP.get(m));
  return HEB.test(o) && _audit.translit && shortName(o) ? translit(o) : o;
};
export const hasHeb = s => HEB.test(String(s || ''));
export const t = s => (L === 'en' ? tr(s) : s);

const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
const done = new WeakMap();
const fix = s => L === 'en' ? tr(s) : teamName(s);
const need = s => L !== 'en' || HEB.test(s);
const fixText = n => { const v = n.nodeValue; if (!v || !need(v)) return; const o = fix(v); if (o !== v) n.nodeValue = o; };
const walk = el => {
  if (el.nodeType === 3) return fixText(el);
  if (el.nodeType !== 1) return;
  if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE') return;
  for (const a of ATTRS) { const v = el.getAttribute && el.getAttribute(a); if (v && need(v)) { const o = fix(v); if (o !== v) el.setAttribute(a, o); } }
  for (let c = el.firstChild; c; c = c.nextSibling) walk(c);
};

if (L === 'en') {
  const root = document.documentElement;
  root.lang = 'en'; root.dir = 'ltr'; root.classList.add('en');
  try { document.title = tr(document.title); } catch (e) { }
}
{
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
