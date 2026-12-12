/* עיצוב האפליקציה (הגדרות › עיצוב): קלאסי (הרקע המונפש) או "ללא רקע מונפש" – רקע חלק, והכותרת וסרגל הניווט נשארים מטושטשים.
   הכיתה flat על <html> מוחלת כבר ב-index.html לפני הציור הראשון */
const KEY = 'hpj-design', DESIGNS = ['classic', 'flat'];
export const getDesign = () => { try { const v = localStorage.getItem(KEY); return DESIGNS.includes(v) ? v : 'classic'; } catch (e) { return 'classic'; } };
export const setDesign = v => { try { localStorage.setItem(KEY, v); } catch (e) { } document.documentElement.classList.toggle('flat', v === 'flat'); };
document.documentElement.classList.toggle('flat', getDesign() === 'flat');
