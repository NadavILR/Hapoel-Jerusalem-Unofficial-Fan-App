/* עיצוב האפליקציה (הגדרות › עיצוב): קלאסי (הרקע המונפש), "ללא רקע מונפש" (רקע חלק, כותרת וניווט מטושטשים)
   ו"כרזה" (כמו כרזת משחק: משטחים אטומים, כותרת אדומה, מסגרות דיו, פינות חדות), ו"פרקט" (מגרש כדורסל: רצפת עץ עם קווי מגרש, משטחים עגולים, ניווט צף). הכיתה על <html> מוחלת כבר ב-index.html */
const KEY = 'hpj-design', DESIGNS = ['classic', 'flat', 'poster', 'court'];
const apply = v => { const c = document.documentElement.classList; c.toggle('flat', v === 'flat'); c.toggle('poster', v === 'poster'); c.toggle('court', v === 'court'); };
export const getDesign = () => { try { const v = localStorage.getItem(KEY); return DESIGNS.includes(v) ? v : 'classic'; } catch (e) { return 'classic'; } };
export const setDesign = v => { try { localStorage.setItem(KEY, v); } catch (e) { } apply(v); };
apply(getDesign());
