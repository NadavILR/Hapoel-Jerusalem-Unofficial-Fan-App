/* אנימציית הפתיחה: סמל המועדון כגוף תלת-ממדי שמסתובב מול פסים אדומים. הציור עצמו ב-opening-gl.js (ב-Worker, ולכן הוא חלק גם
   בזמן שהאפליקציה נטענת מתחתיו). סקריפט רגיל ולא מודול: הוא חייב לכסות את המסך לפני הציור הראשון.
   פעם אחת בכל פתיחה (לא כשהעמוד נטען מחדש, למשל בהחלפת שפה); נגיעה במסך מדלגת. ההגדרה: hpj-open = '0' מבטלת */
(function () {
  var el = document.getElementById('op'), root = document.documentElement, done = false, worker = null, seen = false, off = false;
  function native(o) { try { var P = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LiveActivity; if (P && P.opening) P.opening(o).catch(function () { }); } catch (e) { } }
  function gone() { if (el) el.remove(); el = null; if (worker) worker.terminate(); worker = null; }
  /* הסוף: האפליקציה נחשפת, והנפשות הכניסה שלה (שחיכו) מתחילות */
  function end(now) {
    if (done) return; done = true;
    root.classList.remove('op'); native({ end: true });
    if (now || !el) return gone();
    el.classList.add('out'); setTimeout(gone, 420);
  }
  window.hpjOpening = { end: end, get on() { return !done; }, get enabled() { try { return localStorage.getItem('hpj-open') !== '0'; } catch (e) { return true; } },
    set: function (v) { try { localStorage.setItem('hpj-open', v ? '1' : '0'); } catch (e) { } native({ on: !!v }); } };
  try { seen = sessionStorage.getItem('hpj-opened') === '1'; sessionStorage.setItem('hpj-opened', '1'); } catch (e) { }
  off = seen || !window.hpjOpening.enabled || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (off || !window.Worker || !window.OffscreenCanvas || !HTMLCanvasElement.prototype.transferControlToOffscreen) return end(true);
  root.classList.add('op');
  el.addEventListener('pointerdown', function () { end(); });
  setTimeout(end, 6000); /* בכל תקלה: האפליקציה לא נשארת מכוסה */
  var img = new Image(); img.src = 'icons/crest.svg';
  img.decode().then(function () {
    if (done) return;
    var w = img.naturalWidth, h = img.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0, w, h);
    return createImageBitmap(c).then(function (bmp) {
      if (done) return;
      var cv = el.firstElementChild, r = Math.min(window.devicePixelRatio || 1, 2), W = el.clientWidth, H = el.clientHeight, o = cv.transferControlToOffscreen();
      worker = new Worker('js/opening-gl.js');
      worker.onmessage = function () { end(); }; worker.onerror = function () { end(); };
      worker.postMessage({ cv: o, bmp: bmp, W: Math.round(W * r), H: Math.round(H * r), r: r, at: window.__openAt }, [o, bmp]);
    });
  }).catch(function () { end(); });
})();
