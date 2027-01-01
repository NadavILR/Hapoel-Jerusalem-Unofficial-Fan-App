/* הציור של אנימציית הפתיחה (opening.js), ב-Worker. הכול בהצללה אחת: הפסים, ומעליהם הסמל – גוף בצורת הסמל עם דופן אדומה, שהחלקים
   האדומים והלבנים של הסמל הרשמי בולטים ממנו. כשהוא פונה ישר לצופה הצבעים הם בדיוק צבעי המועדון */
const T = 3.1; // משך ההנפשה בשניות, עד שהאפליקציה מתחילה להיחשף
const VS = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }`;
const FS = `#version 300 es
precision highp float;
uniform vec2 S; uniform float t, a, unit, show, sheen, bars; uniform sampler2D M; out vec4 O;
const float R = .8083, L = .1917, H = .115, B = .022, UP = .034; // יחידה = חצי גובה הסמל
float hash(float n) { return fract(sin(n * 12.9898 + 4.1) * 43758.5453); }
vec2 uv(vec3 p) { return vec2((p.z < 0. ? -p.x : p.x) / (2. * .8125) + .5 - .0027, .5 - p.y / 2.); }
float map(vec3 p) {
  float d = length(vec2(p.x, max(abs(p.y) - L, 0.))) - R, z = abs(p.z) - H;
  if (d < 0. && z > -.03 && z < .09) z -= UP * textureLod(M, uv(p), 0.).a;
  vec2 w = vec2(d, z) + B; return min(max(w.x, w.y), 0.) + length(max(w, 0.)) - B;
}
vec3 stripes(vec2 q) { // q: ביחידות של חצי רוחב המסך הקצר
  float row = floor(q.y / .15), y = fract(q.y / .15) - .5, dir = mod(row, 2.) * 2. - 1.;
  float x = q.x / 1.06 + hash(row) * .35 + mod(row, 2.) * .5 + dir * t * .05, c = floor(x), f = fract(x) * 1.06;
  float len = .42 + .2 * hash(row * 3.1 + c * 7.7), k = .5 + .5 * sin(t * 2.3 - row * .33 + c * 2.1 + hash(row + c * 13.) * 2.);
  float th = .2 * bars * smoothstep(.0, 1., k + bars - .55), e = fwidth(q.y) / .15, ex = fwidth(q.x);
  float in_ = smoothstep(th + e * .5, th - e * .5, abs(y)) * smoothstep(0., ex * 1.5, f) * smoothstep(len + ex, len - ex * .5, f) * step(e * .3, th);
  return mix(vec3(.588, .078, .118) * .8, vec3(.824, .098, .098), step(.5, hash(row * 5.3 + c * 3.7))) * in_;
}
void main() {
  vec2 q = (gl_FragCoord.xy - S * .5), s = q / unit; vec3 col = stripes(q / (min(S.x, S.y) * .5));
  float px = 1. / unit;
  if (abs(s.x) < 1. && abs(s.y) < 1.15) {
    vec3 ro = vec3(0., 0., 7.), rd = normalize(vec3(s, -7.)); float c = cos(a), n = sin(a); mat3 m = mat3(c, 0., n, 0., 1., 0., -n, 0., c);
    ro = m * ro; rd = m * rd; float d = 6.05, near = 1e3, h = 1.; bool hit = false;
    for (int i = 0; i < 72; i++) { h = map(ro + rd * d); near = min(near, h); if (h < .0012) { hit = true; break; } d += h * .72; if (d > 8.) break; }
    float cov = hit ? 1. : clamp(1. - near / px, 0., 1.);
    if (cov > 0.) {
      vec3 p = ro + rd * d; vec2 e = vec2(.0035, 0.);
      vec3 N = hit ? normalize(vec3(map(p + e.xyy) - map(p - e.xyy), map(p + e.yxy) - map(p - e.yxy), map(p + e.yyx) - map(p - e.yyx))) : vec3(0., 0., 1.);
      float face = hit ? smoothstep(H - B * 1.2, H - B * .4, abs(p.z)) : 0.;
      vec3 base = mix(vec3(.824, .098, .098), texture(M, uv(p)).rgb, face);
      vec3 V = -rd * m, Nw = N * m; // חזרה לעולם
      vec3 K = normalize(vec3(-.42, .62, .9)); float flat_ = dot(vec3(0., 0., 1.), K);
      float dif = max(dot(Nw, K), 0.) / flat_, rim = pow(1. - max(dot(Nw, V), 0.), 3.);
      float lit = .3 + .7 * dif;
      vec3 Rf = reflect(-V, Nw); float soft = smoothstep(.16, .0, abs(Rf.x + .62)) * smoothstep(-.9, .2, Rf.y + .3); // פנס ארוך מהצד: מבריק כשהסמל מסתובב
      col = mix(col, base * clamp(lit, .22, 1.28) + vec3(.34) * soft * (.35 + .65 * face) + vec3(.5, .06, .06) * rim * .25, cov);
      float b = s.x * .9 - s.y * .38 - sheen; // ההברקה בסוף
      col += cov * vec3(.62) * (smoothstep(.2, .0, abs(b)) * .75 + smoothstep(.035, .0, abs(b + .3)) * .6) * (.55 + .45 * Nw.z);
    }
    col = mix(stripes(q / (min(S.x, S.y) * .5)), col, show);
  }
  O = vec4(col, 1.);
}`;
const cl = (x, a, b) => Math.max(0, Math.min(1, (x - a) / (b - a))), io = x => x * x * (3 - 2 * x), out = x => 1 - (1 - x) ** 4;

onmessage = ({ data: D }) => {
  const g = D.cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: D.at != null });
  if (!g) return postMessage('no');
  /* הסמל כמרקם: הצבעים, ובערוץ השקיפות הגובה (כהה 0, אדום .5, לבן 1), עם שיפוע קטן בקצוות */
  const w = D.bmp.width, h = D.bmp.height, c = new OffscreenCanvas(w, h), x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(D.bmp, 0, 0); const im = x.getImageData(0, 0, w, h), d = im.data, hi = new ImageData(w, h), u = hi.data;
  for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 255) { d[i] = 210; d[i + 1] = d[i + 2] = 25; } const v = d[i + 1] > 60 ? 128 + (d[i + 1] - 60) * .65 : Math.max(0, (d[i] - 40) * .75); u[i] = u[i + 1] = u[i + 2] = v; u[i + 3] = 255; }
  const k = new OffscreenCanvas(w, h), y = k.getContext('2d', { willReadFrequently: true }); y.putImageData(hi, 0, 0);
  const z = new OffscreenCanvas(w, h), zx = z.getContext('2d', { willReadFrequently: true }); zx.filter = 'blur(2.5px)'; zx.drawImage(k, 0, 0);
  const b = zx.getImageData(0, 0, w, h).data; for (let i = 0; i < d.length; i += 4) d[i + 3] = b[i];
  const sh = (type, src) => { const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s); return s; }, P = g.createProgram();
  const f = sh(g.FRAGMENT_SHADER, FS); g.attachShader(P, sh(g.VERTEX_SHADER, VS)); g.attachShader(P, f); g.linkProgram(P);
  if (!g.getProgramParameter(P, g.LINK_STATUS)) throw new Error(g.getShaderInfoLog(f) || 'link');
  g.useProgram(P); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  g.enableVertexAttribArray(0); g.bindAttribLocation(P, 0, 'p'); g.vertexAttribPointer(g.getAttribLocation(P, 'p'), 2, g.FLOAT, false, 0, 0);
  g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); g.generateMipmap(g.TEXTURE_2D);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
  const U = n => g.getUniformLocation(P, n), us = { S: U('S'), t: U('t'), a: U('a'), unit: U('unit'), show: U('show'), sheen: U('sheen'), bars: U('bars') };
  /* הסמל: שלושה רבעים מרוחב המסך (ובמסך רחב – לפי הגובה). הוא גדל מגודל הסמל שבמסך הפתיחה של אנדרואיד */
  let big, small;
  const size = q => { D.W = D.cv.width = Math.round(D.W * q); D.H = D.cv.height = Math.round(D.H * q); D.r *= q; g.viewport(0, 0, D.W, D.H); g.uniform2f(us.S, D.W, D.H); big = Math.min(D.W * .74 / 1.625, D.H * .29, 250 * D.r); small = 64 * D.r; };
  size(1);
  const draw = t => {
    const grow = out(cl(t, 0, .7)), leave = cl(t, T - .1, T + .4);
    g.uniform1f(us.t, t); g.uniform1f(us.a, -Math.PI * io(cl(t, .3, 2.3))); g.uniform1f(us.unit, (small + (big - small) * grow) * (1 + .1 * leave * leave));
    g.uniform1f(us.show, cl(t, 0, .18)); g.uniform1f(us.sheen, -1.7 + 3.6 * cl(t, 2.1, 2.95)); g.uniform1f(us.bars, cl(t, .1, 1.1) * (1 - .85 * cl(t, 1.9, 3)));
    g.drawArrays(g.TRIANGLES, 0, 3);
  };
  if (D.at != null) { draw(D.at); return; }
  let t0 = 0, said = false, k0 = 0; const next = self.requestAnimationFrame ? f => requestAnimationFrame(f) : f => setTimeout(() => f(performance.now()), 16);
  const loop = n => { t0 = t0 || n; const t = (n - t0) / 1e3; if (++k0 === 12 && t > .3) size(.6); /* מכשיר איטי: פחות פיקסלים, אותה תנועה */ draw(t); if (t >= T && !said) { said = true; postMessage('end'); } if (t < T + .5) next(loop); };
  next(loop);
};
