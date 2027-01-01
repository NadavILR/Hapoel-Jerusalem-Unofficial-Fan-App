#version 300 es
precision highp float;
// אנימציית הפתיחה: הפסים, ומעליהם הסמל – גוף בצורת הסמל עם דופן אדומה, שהחלקים האדומים והלבנים של הסמל הרשמי בולטים ממנו.
// כשהוא פונה ישר לצופה הצבעים הם בדיוק צבעי המועדון. אותו קובץ באנדרואיד (OpeningView.java) ובדפדפן (opening-gl.js)
uniform vec2 S; // גודל המשטח
uniform float t, dp, leave, light; // השנייה בהנפשה, פיקסלים ל-dp, היציאה (0 עד 1), ומצב בהיר (1: על לבן, 0: על שחור)
uniform sampler2D M, G; // צבעי הסמל, והגובה שלהם
out vec4 O;
float a, unit, sheen, bars; // לוח הזמנים, מתוך t (ב-main)
float span(float x, float y) { return clamp((t - x) / (y - x), 0., 1.); }
const float R = .8083, L = .1917, H = .115, B = .022, UP = .034; // יחידה = חצי גובה הסמל
float hash(float n) { return fract(sin(n * 12.9898 + 4.1) * 43758.5453); }
vec2 uv(vec3 p) { return vec2((p.z < 0. ? -p.x : p.x) / (2. * .8125) + .5 - .0027, .5 - p.y / 2.); }
float map(vec3 p) {
  float d = length(vec2(p.x, max(abs(p.y) - L, 0.))) - R, z = abs(p.z) - H;
  if (d < 0. && z > -.03 && z < .09) z -= UP * textureLod(G, uv(p), 0.).r;
  vec2 w = vec2(d, z) + B; return min(max(w.x, w.y), 0.) + length(max(w, 0.)) - B;
}
vec3 stripes(vec2 q) { // q: ביחידות של חצי רוחב המסך הקצר
  float row = floor(q.y / .15), y = fract(q.y / .15) - .5, dir = mod(row, 2.) * 2. - 1.;
  float x = q.x / 1.06 + hash(row) * .35 + mod(row, 2.) * .5 + dir * t * .05, c = floor(x), f = fract(x) * 1.06;
  float len = .42 + .2 * hash(row * 3.1 + c * 7.7), k = .5 + .5 * sin(t * 2.3 - row * .33 + c * 2.1 + hash(row + c * 13.) * 2.);
  float th = .2 * bars * smoothstep(.0, 1., k + bars - .55), e = fwidth(q.y) / .15, ex = fwidth(q.x);
  float in_ = smoothstep(th + e * .5, th - e * .5, abs(y)) * smoothstep(0., ex * 1.5, f) * smoothstep(len + ex, len - ex * .5, f) * step(e * .3, th);
  return mix(vec3(light), mix(mix(vec3(.588, .078, .118) * .8, vec3(.898), light), vec3(.824, .098, .098), step(.5, hash(row * 5.3 + c * 3.7))), in_);
}
void main() {
  float grow = 1. - pow(1. - span(0., .7), 4.), turn = span(.3, 2.3);
  // הסמל: שלושה רבעים מרוחב המסך, ובמסך רחב לפי הגובה
  unit = mix(64. * dp, min(min(S.x * .455, S.y * .29), 250. * dp), grow) * (1. + .1 * leave * leave);
  a = -3.14159265 * turn * turn * (3. - 2. * turn); sheen = -1.7 + 3.6 * span(2.1, 2.95);
  bars = mix(.4, 1., span(0., 1.)) * (1. - .85 * span(1.9, 3.));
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
  }
  O = vec4(col, 1.) * (1. - leave);
}
