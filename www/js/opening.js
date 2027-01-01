/* אנימציית הפתיחה: סמל המועדון כגוף תלת-ממדי שמסתובב מול פסים (opening.frag), על לבן במצב בהיר ועל שחור במצב כהה.
   באנדרואיד האפליקציה עצמה מציירת אותה, עוד לפני שהעמוד נטען (MainActivity, OpeningView): כאן רק מודיעים לה שהעמוד מוכן, והנפשות
   הכניסה של העמוד מחכות שהיא תיגמר. בדפדפן היא מצוירת מכאן, ב-Worker (opening-gl.js).
   פעם אחת בכל פתיחה (לא כשהעמוד נטען מחדש, למשל בהחלפת שפה); נגיעה במסך מדלגת. ההגדרה: hpj-open = '0' מבטלת.
   סקריפט רגיל ולא מודול: הוא חייב לרוץ לפני הציור הראשון */
(function () {
  var C = window.Capacitor, NATIVE = !!(C && C.isNativePlatform && C.isNativePlatform()), el = document.getElementById('op'), root = document.documentElement, done = false, worker = null, seen = false;
  function native(o) { try { var P = C && C.Plugins && C.Plugins.LiveActivity; if (P && P.opening) P.opening(o).catch(function () { }); } catch (e) { } }
  function gone() { if (el) el.remove(); el = null; if (worker) worker.terminate(); worker = null; }
  /* הסוף: האפליקציה נחשפת, והנפשות הכניסה שלה (שחיכו) מתחילות */
  function end(now) {
    if (done) return; done = true; root.classList.remove('op');
    if (NATIVE) native({ skip: true });
    if (now || !el || NATIVE) return gone();
    el.classList.add('out'); setTimeout(gone, 420);
  }
  window.hpjOpening = { end: end, get enabled() { try { return localStorage.getItem('hpj-open') !== '0'; } catch (e) { return true; } },
    set: function (v) { try { localStorage.setItem('hpj-open', v ? '1' : '0'); } catch (e) { } native({ on: !!v }); } };
  try { seen = sessionStorage.getItem('hpj-opened') === '1'; sessionStorage.setItem('hpj-opened', '1'); } catch (e) { }
  if (seen || !window.hpjOpening.enabled || matchMedia('(prefers-reduced-motion: reduce)').matches) return end(true);
  if (NATIVE) {
    root.classList.add('op'); setTimeout(end, 9000);
    return window.addEventListener('load', function () { requestAnimationFrame(function () { requestAnimationFrame(function () { native({ ready: true }); }); }); });
  }
  if (!window.Worker || !window.OffscreenCanvas || !HTMLCanvasElement.prototype.transferControlToOffscreen) return end(true);
  root.classList.add('op'); el.classList.add('on');
  el.addEventListener('pointerdown', function () { end(); });
  setTimeout(end, 6000); /* בכל תקלה: האפליקציה לא נשארת מכוסה */
  try {
    var r = Math.min(window.devicePixelRatio || 1, 2), o = el.firstElementChild.transferControlToOffscreen();
    worker = new Worker('js/opening-gl.js');
    worker.onmessage = function (m) { if (m.data !== 'drawn') end(); }; worker.onerror = function () { end(); };
    worker.postMessage({ cv: o, W: Math.round(el.clientWidth * r), H: Math.round(el.clientHeight * r), r: r, light: !root.classList.contains('dark'), at: window.__openAt }, [o]);
  } catch (e) { end(); }
})();
