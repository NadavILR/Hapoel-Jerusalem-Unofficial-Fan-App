/* היסטוריית המועדון: התארים וציר הזמן של עמוד "אודות המועדון" (pages/about.js).
   המקורות: עמוד ההיסטוריה באתר הרשמי (hapoel.co.il/data.asp?id=1126) וויקיפדיה (עברית ואנגלית). כשהמקורות חולקים על תאריך – הוא לא מופיע.
   תואר חדש: מוסיפים את השנה ל-TITLES ופריט ל-STORY. המספרים בעמוד נספרים מכאן */
export const TITLES = [
  ['league', 'אליפות המדינה', 'Israeli League', [2015, 2017]],
  ['state', 'גביע המדינה', 'State Cup', [1996, 1997, 2007, 2008, 2019, 2020, 2023, 2024]],
  ['winner', 'גביע ווינר', 'Winner Cup', [2008, 2009, 2014, 2016, 2019, 2023, 2025]],
  ['uleb', 'גביע יול"ב', 'ULEB Cup', [2004]],
  ['super', 'סופרקאפ', 'Super Cup', [2025]],
];
/* הסמלים של המועדון: [השנה הראשונה, השנה האחרונה (null = הסמל של היום), קובץ] */
export const CRESTS = [[1943, 1991, 'crest-1943.webp'], [1991, 1999, 'crest-1991.webp'], [1999, 2014, 'crest-1999.webp'], [2014, 2026, 'crest-2014.webp'], [2026, null, 'club-logo.png']];
export const crestIn = y => CRESTS.find(c => c[0] === y);
export const FOUNDED = 1943;
export const titlesIn = y => TITLES.filter(t => t[3].includes(y)).map(t => t[0]);
/* תוצאה, המנצחת קודם לפי כיוון הקריאה של השפה */
const h = (a, b) => `${a}\u200f:\u200f${b}`;
/* [שנה, [כותרת, טקסט] בעברית, [כותרת, טקסט] באנגלית] */
export const STORY = [
  [1943, ['כאן זה מתחיל', 'קבוצת הכדורסל של הפועל ירושלים נוסדת ומשחקת באולם קטן ברחוב ההסתדרות, בטורנירים ובמשחקי ידידות.'],
    ['Where it begins', 'The Hapoel Jerusalem basketball team is founded and plays in a small hall on Histadrut Street, in tournaments and friendlies.']],
  [1947, ['אליפות ליגת "הפועל"', 'זכייה בעונת 1946/47 בליגה שקדמה לליגה הלאומית. זכייה שנייה הגיעה בעונת 1949/50.'],
    ['Hapoel League champions', 'Winners in 1946/47 of the league that came before the national league. A second win followed in 1949/50.']],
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
  [1996, ['הסל של עדי', `עדי גורדון קולע מעל תום צ'יימברס, והפועל מנצחת את מכבי תל אביב ${h(67, 65)} בגמר. גביע ראשון בתולדות המועדון, עם המאמן פיני גרשון.`],
    ['Adi\'s shot', 'Adi Gordon scores over Tom Chambers and Hapoel beats Maccabi Tel Aviv 67\u2060–\u206065 in the final. The first State Cup in club history, with coach Pini Gershon.']],
  [1997, ['שוב גביע, שוב מול מכבי', 'גביע המדינה נשאר בירושלים, הפעם עם המאמן גדי קידר.'],
    ['Again, and again over Maccabi', 'The State Cup stays in Jerusalem, this time with coach Gadi Keidar.']],
  [1999, ['סמל אדום-לבן', 'האריה נשאר, עכשיו לצד חצי כדורסל, ושם המועדון מקיף אותו בעברית ובאנגלית.'],
    ['Red and white', 'The lion stays, now beside half a basketball, with the club\'s name around it in Hebrew and English.']],
  [2004, ['אירופה אדומה', `הפועל מנצחת את ריאל מדריד ${h(83, 72)} בגמר גביע היול"ב בשרלרואה, מול אלפי אוהדים ירושלמים. הקבוצה הישראלית הראשונה מלבד מכבי תל אביב שזוכה בתואר אירופי.`],
    ['Europe turns red', 'Hapoel beats Real Madrid 83\u2060–\u206072 in the ULEB Cup final in Charleroi, in front of thousands of Jerusalem fans. The first Israeli club other than Maccabi Tel Aviv to win a European title.']],
  [2007, ['גביע שלישי', `ניצחון ${h(103, 85)} על בני השרון בגמר גביע המדינה.`],
    ['Third State Cup', 'A 103\u2060–\u206085 win over Bnei HaSharon in the State Cup final.']],
  [2008, ['המהפך מ-22 הפרש', `מכבי תל אביב מובילה ב-22 נקודות בגמר גביע המדינה, והפועל מנצחת ${h(93, 89)}. בהמשך השנה מגיע גם גביע ווינר הראשון.`],
    ['Back from 22 down', 'Maccabi Tel Aviv leads the State Cup final by 22 points, and Hapoel wins 93\u2060–\u206089. Later that year comes the first Winner Cup.']],
  [2009, ['גביע ווינר שני ברציפות', 'הפעם אחרי ניצחון על מכבי תל אביב בגמר.'],
    ['Second Winner Cup in a row', 'This time with a win over Maccabi Tel Aviv in the final.']],
  [2013, ['עידן אורי אלון', 'קבוצת רכישה בראשות איש ההייטק אורי אלון קונה את המועדון.'],
    ['The Ori Allon era', 'A group led by tech entrepreneur Ori Allon buys the club.']],
  [2014, ['בית חדש: פיס ארנה', 'הקבוצה עוברת לאולם עם 11,000 מקומות, וזוכה בגביע ווינר כבר במשחקים הראשונים בו. גם הסמל מתחלף: הפועל המניף פטיש חוזר למרכז, ושני אריות משני צדיו.'],
    ['A new home: Pais Arena', 'The team moves to an 11,000-seat arena and wins the Winner Cup in its very first games there. The crest changes too: the Hapoel emblem returns to the centre, with a lion on each side.']],
  [2015, ['אלופת המדינה', `אליפות ראשונה בתולדות המועדון. ${h(88, 68)} על הפועל\u2060 אילת במשחק המכריע, עם המאמן דני פרנקו.`],
    ['Champions of Israel', 'The first championship in club history. 88\u2060–\u206068 over Hapoel Eilat in the deciding game, with coach Danny Franco.']],
  [2016, ['סטודמאייר בירושלים', 'כוכב ה-NBA אמארה סטודמאייר מצטרף, והקבוצה זוכה בגביע ווינר.'],
    ['Stoudemire in Jerusalem', 'NBA star Amar\'e Stoudemire joins, and the team wins the Winner Cup.']],
  [2017, ['אליפות שנייה', `ניצחון ${h(83, 76)} על מכבי חיפה בגמר, עם המאמן סימונה פיאניג'אני. באותה עונה הפועל מגיעה גם לחצי גמר היורוקאפ.`],
    ['Second championship', 'An 83\u2060–\u206076 win over Maccabi Haifa in the final, with coach Simone Pianigiani. That season Hapoel also reaches the EuroCup semi-finals.']],
  [2019, ['שנה של שני גביעים', `גביע המדינה אחרי ${h(82, 67)} על מכבי ראשון לציון, הראשון מאז 2008, ואחריו גביע ווינר. המאמן: עודד קטש.`],
    ['A year of two cups', 'The State Cup after an 82\u2060–\u206067 win over Maccabi Rishon LeZion, the first since 2008, and then the Winner Cup. The coach: Oded Kattash.']],
  [2020, ['גביע שישי', 'גביע המדינה נשאר בירושלים שנה שנייה ברציפות, אחרי ניצחון על עירוני נהריה בגמר.'],
    ['Sixth State Cup', 'The State Cup stays in Jerusalem for a second year in a row, after a win over Ironi Nahariya in the final.']],
  [2021, ['השלשה של אדם אריאל', `סל ניצחון על הבאזר, ${h(83, 82)} על מכבי תל אביב.`],
    ['Adam Ariel\'s three', 'A buzzer-beater to beat Maccabi Tel Aviv 83\u2060–\u206082.']],
  [2023, ['עונה לדורות', `גביע המדינה, גמר ליגת האלופות ושיא קהל בארנה: 11,600 צופים ב-${h(91, 51)} על אא"ק אתונה. ביוני מתן אדלסון רוכש את המועדון, ובתחילת העונה הבאה מגיע גם גביע ווינר.`],
    ['A season for the ages', 'The State Cup, a Champions League final and an arena record crowd: 11,600 at the 91\u2060–\u206051 win over AEK Athens. In June Matan Adelson buys the club, and the next season opens with the Winner Cup.']],
  [2024, ['גביע שמיני', `${h(85, 72)} על מכבי תל אביב בגמר גביע המדינה, עם המאמן יונתן אלון. זכייה שנייה ברציפות.`],
    ['Eighth State Cup', '85\u2060–\u206072 over Maccabi Tel Aviv in the State Cup final, with coach Yonatan Alon. The second in a row.']],
  [2025, ['שני תארים בפתיחת העונה', `הסופרקאפ הראשון בישראל אחרי ${h(84, 79)} על מכבי תל אביב, וגביע ווינר שביעי אחרי ${h(89, 84)} על הפועל תל אביב.`],
    ['Two titles to open the season', 'The first Israeli Super Cup after an 84\u2060–\u206079 win over Maccabi Tel Aviv, and a seventh Winner Cup after an 89\u2060–\u206084 win over Hapoel Tel Aviv.']],
  [2026, ['סמל חדש', 'סשה אובראדוביץ\' מתמנה למאמן, המועדון מחליף את הסמל, ובארנה נחנך יציע לזכר 46 אוהדי הקבוצה שנפלו במלחמות ובפעולות טרור.'],
    ['A new crest', 'Saša Obradović is named coach, the club changes its crest, and a stand is dedicated at the arena in memory of 46 Hapoel fans killed in wars and terror attacks.']],
];
