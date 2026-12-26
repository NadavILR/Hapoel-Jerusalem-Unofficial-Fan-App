/* היסטוריית המועדון: התארים וציר הזמן של עמוד "אודות המועדון" (pages/about.js).
   המקורות: עמוד ההיסטוריה באתר הרשמי (hapoel.co.il/data.asp?id=1126) וויקיפדיה (עברית ואנגלית). כשהמקורות חולקים על תאריך – הוא לא מופיע.
   בציר הזמן תארים מופיעים לפי עונה ('2025/26'), וכל שאר האירועים לפי שנה (2026). גם 2024/25 מופיעה כעונה, אף שנגמרה בלי תואר.
   ב-TITLES כל תואר נרשם לפי השנה שבה העונה מסתיימת: סופרקאפ וגביע ווינר של סתיו 2025 = עונת 2025/26 = 2026.
   תואר חדש: מוסיפים את השנה ל-TITLES ופריט ל-STORY. המספרים בעמוד נספרים מכאן */
export const TITLES = [
  ['league', 'אליפות המדינה', 'Israeli League', [2015, 2017]],
  ['state', 'גביע המדינה', 'State Cup', [1996, 1997, 2007, 2008, 2019, 2020, 2023, 2024]],
  ['winner', 'גביע ווינר', 'Winner Cup', [2009, 2010, 2015, 2017, 2020, 2024, 2026]],
  ['uleb', 'גביע יול"ב', 'ULEB Cup', [2004]],
  ['super', 'סופרקאפ', 'Super Cup', [2026]],
];
/* הסמלים של המועדון: [השנה הראשונה, השנה האחרונה (null = הסמל של היום), קובץ] */
export const CRESTS = [[1943, 1991, 'crest-1943.webp'], [1991, 1999, 'crest-1991.webp'], [1999, 2014, 'crest-1999.webp'], [2014, 2026, 'crest-2014.webp'], [2026, null, 'club-logo.png']];
export const crestIn = y => CRESTS.find(c => c[0] === y);
export const FOUNDED = 1943;
/* התארים של עונה, לפי הסדר שבו משחקים עליהם */
const ORDER = ['super', 'winner', 'state', 'uleb', 'league'];
export const titlesIn = y => typeof y === 'string' ? ORDER.filter(k => TITLES.find(t => t[0] === k)[3].includes(parseInt(y, 10) + 1)) : [];
/* תוצאה, המנצחת קודם לפי כיוון הקריאה של השפה */
const h = (a, b) => `${a}\u200f:\u200f${b}`;
/* [עונה או שנה, [כותרת, טקסט] בעברית, [כותרת, טקסט] באנגלית]. \n בטקסט = פסקה חדשה */
export const STORY = [
  [1943, ['כאן זה מתחיל', 'קבוצת הכדורסל של הפועל ירושלים נוסדת ומשחקת באולם קטן ברחוב ההסתדרות, בטורנירים ובמשחקי ידידות.'],
    ['Where it begins', 'The Hapoel Jerusalem basketball team is founded and plays in a small hall on Histadrut Street, in tournaments and friendlies.']],
  ['1946/47', ['אליפות ליגת "הפועל"', 'זכייה בליגה שקדמה לליגה הלאומית. זכייה שנייה הגיעה בעונת 1949/50.'],
    ['Hapoel League champions', 'Winners of the league that came before the national league. A second win followed in 1949/50.']],
  [1948, ['מלחמת העצמאות', 'הפעילות נעצרת. יהושע ויסמן, כוכב הקבוצה ושחקן נבחרת ארץ ישראל, נפל במלחמה. בסיומה הקבוצה חוזרת להתאמן, באולם ימק"א.'],
    ['War of Independence', 'Activity stops. Yehoshua Weissman, the team\'s star and a member of the first national team, fell in the war. When it ended the team returned to practice, at the YMCA hall.']],
  [1955, ['הליגה הבכירה ואולם שטראוס', 'הפועל משתתפת בעונה הראשונה של הליגה הבכירה. באמצע העשור היא עוברת לאולם ברחוב שטראוס, המקורה היחיד בארץ באותם ימים, עם כ-500 מקומות.'],
    ['The top league and Straus', 'Hapoel plays in the first season of the top league. In the middle of the decade it moves to the hall on Straus Street, the only indoor court in the country at the time, with about 500 seats.']],
  [1961, ['מקום רביעי עם קמינסקי', 'דוד קמינסקי, מגדולי השחקנים בתולדות המועדון, מוביל את הקבוצה להישג השיא של אותן שנים.'],
    ['Fourth place with Kaminsky', 'David Kaminsky, one of the greatest players in club history, leads the team to its best finish of those years.']],
  [1965, ['ניצחון ראשון על מכבי תל אביב', `בעונת 1964/65, בתוצאה ${h(63, 60)}.`],
    ['First win over Maccabi Tel Aviv', 'In the 1964/65 season, 63\u2060–\u206060.']],
  [1985, ['שלום שטראוס, שלום מלחה', 'הקבוצה עוברת להיכל הספורט במלחה, הבית שלה בכמעט 30 השנים הבאות.'],
    ['Goodbye Straus, hello Malha', 'The team moves to the Malha Arena, its home for almost 30 years.']],
  [1986, ['עולים ולא יורדים יותר', 'עם המאמן שימי ריגר הקבוצה עולה לליגה הבכירה. מאז היא לא ירדה ליגה.'],
    ['Promoted for good', 'With coach Simi Riger the team returns to the top league, and has never been relegated since.']],
  [1991, ['האריה נכנס לסמל', 'סמל חדש למועדון: אריה שחור וכדורסל על רקע אדום.'],
    ['The lion joins the crest', 'A new crest for the club: a black lion and a basketball on red.']],
  ['1995/96', ['הסל של עדי', `עדי גורדון קולע מעל תום צ'יימברס, והפועל מנצחת את מכבי תל אביב ${h(67, 65)} בגמר. גביע ראשון בתולדות המועדון, עם המאמן פיני גרשון.`],
    ['Adi\'s shot', 'Adi Gordon scores over Tom Chambers and Hapoel beats Maccabi Tel Aviv 67\u2060–\u206065 in the final. The first State Cup in club history, with coach Pini Gershon.']],
  ['1996/97', ['שוב גביע, שוב מול מכבי', 'גביע המדינה נשאר בירושלים, הפעם עם המאמן גדי קידר.'],
    ['Again, and again over Maccabi', 'The State Cup stays in Jerusalem, this time with coach Gadi Keidar.']],
  [1999, ['סמל אדום-לבן', 'האריה נשאר, עכשיו לצד חצי כדורסל, ושם המועדון מקיף אותו בעברית ובאנגלית.'],
    ['Red and white', 'The lion stays, now beside half a basketball, with the club\'s name around it in Hebrew and English.']],
  ['2003/04', ['אירופה אדומה', `הפועל מנצחת את ריאל מדריד ${h(83, 72)} בגמר גביע היול"ב בשרלרואה, מול אלפי אוהדים ירושלמים. הקבוצה הישראלית הראשונה מלבד מכבי תל אביב שזוכה בתואר אירופי.`],
    ['Europe turns red', 'Hapoel beats Real Madrid 83\u2060–\u206072 in the ULEB Cup final in Charleroi, in front of thousands of Jerusalem fans. The first Israeli club other than Maccabi Tel Aviv to win a European title.']],
  ['2006/07', ['גביע שלישי', `ניצחון ${h(103, 85)} על בני השרון בגמר גביע המדינה.`],
    ['Third State Cup', 'A 103\u2060–\u206085 win over Bnei HaSharon in the State Cup final.']],
  ['2007/08', ['המהפך מ-22 הפרש', `מכבי תל אביב מובילה ב-22 נקודות בגמר גביע המדינה, והפועל מנצחת ${h(93, 89)}.`],
    ['Back from 22 down', 'Maccabi Tel Aviv leads the State Cup final by 22 points, and Hapoel wins 93\u2060–\u206089.']],
  ['2008/09', ['גביע ווינר ראשון', 'הזכייה הראשונה של המועדון במפעל, בפתיחת העונה.'],
    ['First Winner Cup', 'The club\'s first win in the competition, at the start of the season.']],
  ['2009/10', ['גביע ווינר שני ברציפות', 'הפעם אחרי ניצחון על מכבי תל אביב בגמר.'],
    ['Second Winner Cup in a row', 'This time with a win over Maccabi Tel Aviv in the final.']],
  [2013, ['עידן אורי אלון', 'קבוצת רכישה בראשות איש ההייטק אורי אלון קונה את המועדון.'],
    ['The Ori Allon era', 'A group led by tech entrepreneur Ori Allon buys the club.']],
  [2014, ['בית חדש: פיס ארנה', 'הקבוצה עוברת לאולם עם 11,000 מקומות. גם הסמל מתחלף: הפועל המניף פטיש חוזר למרכז, ושני אריות משני צדיו.'],
    ['A new home: Pais Arena', 'The team moves to an 11,000-seat arena. The crest changes too: the Hapoel emblem returns to the centre, with a lion on each side.']],
  ['2014/15', ['גביע ווינר ואליפות ראשונה', `העונה נפתחת בגביע ווינר, כבר במשחקים הראשונים בארנה, ונגמרת באליפות הראשונה בתולדות המועדון: ${h(88, 68)} על הפועל עירוני אילת במשחק המכריע, עם המאמן דני פרנקו.`],
    ['Winner Cup and first championship', 'The season opens with the Winner Cup, in the very first games at the arena, and ends with the first championship in club history: 88\u2060–\u206068 over Hapoel Ironi Eilat in the deciding game, with coach Danny Franco.']],
  [2016, ['סטודמאייר בירושלים', 'כוכב ה-NBA אמארה סטודמאייר מצטרף לקבוצה.'],
    ['Stoudemire in Jerusalem', 'NBA star Amar\'e Stoudemire joins the team.']],
  ['2016/17', ['גביע ווינר ואליפות שנייה', `גביע ווינר בפתיחת העונה, ובסופה אליפות אחרי ${h(83, 76)} על מכבי חיפה בגמר, עם המאמן סימונה פיאניג'אני. בדרך הפועל מגיעה גם לחצי גמר היורוקאפ.`],
    ['Winner Cup and second championship', 'The Winner Cup to open the season, and the championship to end it, after an 83\u2060–\u206076 win over Maccabi Haifa in the final, with coach Simone Pianigiani. Along the way Hapoel also reaches the EuroCup semi-finals.']],
  ['2018/19', ['גביע חמישי', `גביע המדינה אחרי ${h(82, 67)} על מכבי ראשון לציון, הראשון מאז 2008, עם המאמן עודד קטש.`],
    ['Fifth State Cup', 'An 82\u2060–\u206067 win over Maccabi Rishon Lezion in the State Cup final, the first since 2008, with coach Oded Kattash.']],
  ['2019/20', ['עונה של שני גביעים', 'גביע ווינר בפתיחת העונה, ואחריו גביע המדינה, השישי במספר והשני ברציפות, אחרי ניצחון על עירוני נהריה בגמר.'],
    ['A season of two cups', 'The Winner Cup to open the season, and then the State Cup, the sixth in all and the second in a row, after a win over Ironi Nahariya in the final.']],
  [2021, ['השלשה של אדם אריאל', `סל ניצחון על הבאזר, ${h(83, 82)} על מכבי תל אביב.`],
    ['Adam Ariel\'s three', 'A buzzer-beater to beat Maccabi Tel Aviv 83\u2060–\u206082.']],
  ['2022/23', ['עונה לדורות', `גביע המדינה, גמר ליגת האלופות ושיא קהל בארנה: 11,600 צופים ב-${h(91, 51)} על אא"ק אתונה.`],
    ['A season for the ages', 'The State Cup, a Champions League final and an arena record crowd: 11,600 at the 91\u2060–\u206051 win over AEK Athens.']],
  [2023, ['עידן מתן אדלסון', 'ביוני מתן אדלסון רוכש 90% מהמועדון. 10% נשארים בידי עמותת האוהדים.'],
    ['The Matan Adelson era', 'In June Matan Adelson buys 90% of the club. The other 10% stays with the fans\' association.']],
  ['2023/24', ['שוב שני גביעים', `גביע ווינר בפתיחת העונה, ואחריו גביע מדינה שמיני, השני ברציפות: ${h(85, 72)} על מכבי תל אביב בגמר, עם המאמן יונתן אלון.`],
    ['Two cups again', 'The Winner Cup to open the season, and then an eighth State Cup, the second in a row: 85\u2060–\u206072 over Maccabi Tel Aviv in the final, with coach Yonatan Alon.']],
  ['2024/25', ['השלשה של הארפר, וגמר בלי אלופה', `חצי הגמר מול הפועל תל אביב, מחזיקת היורוקאפ, מגיע למשחק שלישי ומכריע ביד אליהו. הפועל ירושלים נכנסת לרבע האחרון בפיגור 14, וחוזרת עם רועי הובר, יובל זוסמן וג'ארד הארפר. זוסמן משווה ל-${h(81, 81)} כדקה לסיום, ובשוויון ${h(83, 83)}, שנייה לסיום, הארפר קולע שלשת ניצחון: ${h(86, 83)}. ירושלים בגמר מול מכבי תל אביב, לראשונה מאז 2007.\nבגמר היא מנצחת את מכבי ${h(77, 74)} בהארכה ומשווה את הסדרה ל-${h(1, 1)}. המשחק השלישי והמכריע לא שוחק בגלל המלחמה עם איראן, הסדרה בוטלה ולא הוכרזה אלופה. באותה עונה הפועל מגיעה גם לגמר גביע המדינה.`],
    ['Harper\'s three, and a final with no champion', 'The semi-final against Hapoel Tel Aviv, the EuroCup holders, goes to a deciding third game at Yad Eliyahu. Hapoel Jerusalem enters the fourth quarter 14 points down and comes back with Roi Huber, Yovel Zoosman and Jared Harper. Zoosman ties it at 81\u2060–\u206081 with about a minute left, and at 83\u2060–\u206083, with one second to go, Harper hits the winning three: 86\u2060–\u206083. Jerusalem is in the final against Maccabi Tel Aviv for the first time since 2007.\nIn the final it beats Maccabi 77\u2060–\u206074 in overtime to level the series at 1\u2060–\u20601. The deciding third game was never played because of the war with Iran: the series was cancelled and no champion was named. That season Hapoel also reaches the State Cup final.']],
  ['2025/26', ['סופרקאפ וגביע ווינר', `שני תארים בפתיחת העונה: הסופרקאפ הראשון בישראל אחרי ${h(84, 79)} על מכבי תל אביב, וגביע ווינר שביעי אחרי ${h(89, 84)} על הפועל תל אביב.`],
    ['Super Cup and Winner Cup', 'Two titles to open the season: the first Israeli Super Cup after an 84\u2060–\u206079 win over Maccabi Tel Aviv, and a seventh Winner Cup after an 89\u2060–\u206084 win over Hapoel Tel Aviv.']],
  [2026, ['סמל חדש', 'המועדון מחליף את הסמל, סשה אובראדוביץ\' מתמנה למאמן, ובארנה נחנך יציע לזכר 46 אוהדי הקבוצה שנפלו במלחמות ובפעולות טרור.'],
    ['A new crest', 'The club changes its crest, Saša Obradović is named coach, and a stand is dedicated at the arena in memory of 46 Hapoel fans killed in wars and terror attacks.']],
];
