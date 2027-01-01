/* אנימציית הפתיחה בדפדפן, ב-Worker: מריץ את opening.frag. באנדרואיד מציירת OpeningView.java, עם אותו קובץ */
const T = 3.1; // משך ההנפשה בשניות, עד שהאפליקציה מתחילה להיחשף (כמו ב-OpeningView.java)
onmessage = async ({ data: D }) => {
  const img = async n => createImageBitmap(await (await fetch('../icons/opening-' + n + '.png')).blob());
  const [FS, M, G] = await Promise.all([fetch('opening.frag').then(r => r.text()), img('color'), img('height')]);
  const g = D.cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: D.at != null });
  if (!g) return postMessage('no');
  const sh = (type, src) => { const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s); return s; }, P = g.createProgram(), f = sh(g.FRAGMENT_SHADER, FS);
  g.attachShader(P, sh(g.VERTEX_SHADER, '#version 300 es\nin vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }')); g.attachShader(P, f); g.linkProgram(P);
  if (!g.getProgramParameter(P, g.LINK_STATUS)) { console.error(g.getShaderInfoLog(f)); return postMessage('no'); }
  g.useProgram(P); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const p = g.getAttribLocation(P, 'p'); g.enableVertexAttribArray(p); g.vertexAttribPointer(p, 2, g.FLOAT, false, 0, 0);
  const u = n => g.getUniformLocation(P, n), ut = u('t'), uS = u('S'), ud = u('dp');
  [M, G].forEach((b, i) => {
    g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, b); g.generateMipmap(g.TEXTURE_2D);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    g.uniform1i(u('MG'[i]), i);
  });
  const size = q => { const W = D.cv.width = Math.round(D.W * q), H = D.cv.height = Math.round(D.H * q); g.viewport(0, 0, W, H); g.uniform2f(uS, W, H); g.uniform1f(ud, D.r * q); };
  const draw = t => { g.uniform1f(ut, t); g.drawArrays(g.TRIANGLES, 0, 3); };
  size(1); g.uniform1f(u('light'), D.light ? 1 : 0);
  if (D.at != null) { draw(D.at); return postMessage('drawn'); }
  let t0 = 0, n = 0, said = false; const next = self.requestAnimationFrame ? f => requestAnimationFrame(f) : f => setTimeout(() => f(performance.now()), 16);
  const loop = now => {
    t0 = t0 || now; const t = (now - t0) / 1e3;
    if (++n === 12 && t > .3) size(.6); // מכשיר איטי: פחות פיקסלים, אותה תנועה
    draw(t); if (t >= T && !said) { said = true; postMessage('end'); } if (t < T + .5) next(loop);
  };
  next(loop);
};
