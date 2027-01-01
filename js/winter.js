/* Winter on the site: falling snow, snow that gathers on the button, the books and the round icons, and calm fireworks behind the contacts.
   Plain canvases, no libraries. One file for every page and every language. */
(function () {
'use strict';
/* THE ONLY PLACE OF THE DATE: the last day of winter here, by the reader's own clock. The next morning the snow and the fireworks are gone by themselves.
   ?winter=1 or ?winter=0 in the address shows or hides them for a test */
var LAST = '2027-01-30';
var test = (/[?&]winter=([01])/.exec(location.search) || [])[1], day = LAST.split('-');
function cold() { return test ? test === '1' : new Date() < new Date(+day[0], day[1] - 1, +day[2] + 1); }
if (!cold()) return;

var d = document, root = d.documentElement, K = window.MiaKit || { level: 1, few: function (n) { return n; }, watch: function () {}, raf: function (f) { return requestAnimationFrame(f); }, rolling: function () { return false; }, hot: function () {} }, still = matchMedia('(prefers-reduced-motion: reduce)').matches, over = false;
var TAU = Math.PI * 2, R = Math.random;
function $(i) { return d.getElementById(i); }
function rnd(a, b) { return a + R() * (b - a); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function mix(a, b, k) { return a + (b - a) * k; }
function soft(v) { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }
function dots() { return Math.min(window.devicePixelRatio || 1, K.level ? 1.5 : 1); } /* soft things need no more */
var CPU = { willReadFrequently: true }; /* the flakes and sparks are kept in the plain memory: the video card cannot lose them */
function layer(c) { var e = d.createElement('canvas'); e.className = c; e.setAttribute('aria-hidden', 'true'); return e; }
function begun() { return !$('gate') || root.classList.contains('in'); } /* not behind the 18+ question */
function busy() { return d.hidden || over || !begun() || root.classList.contains('reading'); }

/* ---------- falling snow: a few hardly seen flakes over the faces, more below, the most from the support button to the end ---------- */
var sky = layer('snow'), x = sky.getContext('2d'), W = 0, H = 0, dpr = 1, L = [], P = [], run = false, last = 0, top = $('top'), end = $('support') || $('contacts'), heroB = -1e5, endT = 1e5, sy = 0, dot = null, wind = 0;
if (!x) return;
function sprite(blur) { var c = d.createElement('canvas'), q, g; c.width = c.height = 48; q = c.getContext('2d', CPU); g = q.createRadialGradient(24, 24, 0, 24, 24, 24); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(blur ? .2 : .42, 'rgba(250,251,255,' + (blur ? .7 : .9) + ')'); g.addColorStop(1, 'rgba(235,240,255,0)'); q.fillStyle = g; q.fillRect(0, 0, 48, 48); return c; }
var zoned = 0; /* measured now and then, in between it follows the scrolling: measuring in every frame costs more than the snow itself */
function zones() { heroB = top ? top.getBoundingClientRect().bottom : -1e5; endT = end ? end.getBoundingClientRect().top : 1e5; }
function seed() {
  var n = K.few(Math.round(clamp(W * H / 8200, 52, 150))), i; while (L.length > n) L.pop();
  for (i = L.length; i < n; i++) { var z = Math.pow(R(), 1.5); L.push({ x: R() * W, y: R() * H, z: z, r: mix(1.5, 4.2, z), ph: rnd(0, 9), w: rnd(.5, 1.3), v: mix(20, 58, z), a: mix(.55, .95, R()), far: R() < .12 }); }
  L.forEach(function (f, i) { f.k = (i * .618034) % 1; }); /* who is seen first when there should be few */
}
function fit() { W = innerWidth; H = innerHeight; dpr = dots(); sky.width = Math.round(W * dpr); sky.height = Math.round(H * dpr); seed(); zones(); }
function tick(n) {
  if (!run) return; K.raf(tick); if (busy()) { last = n; return; } /* in the common beat: js/kit.js */
  var dt = Math.min((n - last) / 1000, .05), y = window.scrollY, dy = y - sy, i, f, o; last = n; sy = y; if (n - zoned > 400) { zoned = n; zones(); } else { heroB -= dy; endT -= dy; } wind = Math.sin(n / 7300) * 9 + Math.sin(n / 3100) * 4;
  x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
  for (i = 0; i < L.length; i++) {
    f = L[i]; f.ph += dt * f.w; f.y += f.v * dt - dy * mix(.45, .95, f.z); f.x += (wind * (.4 + f.z) + Math.sin(f.ph) * 13) * dt;
    if (f.y > H + 12 || f.y < -12) { f.y = ((f.y + 12) % (H + 24) + H + 24) % (H + 24) - 12; f.x = R() * W; } if (f.x > W + 12) f.x = -12; else if (f.x < -12) f.x = W + 12;
    var a = soft((f.y - heroB) / 90 + .5), b = soft((f.y - endT) / 140 + .5), many = mix(mix(.17, .52, a), 1, b);
    o = f.a * mix(mix(.3, .7, a), .85, b) * clamp((many - f.k) * 9, 0, 1); if (o < .01) continue;
    var r = f.r * (f.far ? 2.1 : 1); x.globalAlpha = f.far ? o * .32 : o; x.drawImage(dot[f.far ? 1 : 0], f.x - r, f.y - r, r * 2, r * 2);
  }
  for (i = P.length - 1; i >= 0; i--) { /* what was brushed off */
    f = P[i]; f.t += dt; f.vy += (f.dust ? 60 : 520) * dt; f.vx *= Math.exp(-(f.dust ? 2.2 : .8) * dt); if (f.dust) f.vy *= Math.exp(-1.6 * dt); f.x += f.vx * dt; f.y += f.vy * dt - dy;
    if (f.t > f.life || f.y > H + 20) { P.splice(i, 1); continue; } o = f.a * (1 - soft((f.t / f.life - .45) / .55)); r = f.r * (f.dust ? 1 + f.t * 1.6 : 1); x.globalAlpha = o; x.drawImage(dot[f.dust ? 1 : 0], f.x - r, f.y - r, r * 2, r * 2);
  }
  x.globalAlpha = 1;
}
function crumble(X, Y, h, push) { /* a little snow comes down from this place of the screen */
  if (still || P.length > 260) return; if (R() < .85) P.push({ x: X + rnd(-2, 2), y: Y - R() * h, vx: push + rnd(-26, 26), vy: rnd(-46, 20), r: rnd(1.4, 2.2 + h * .2), a: rnd(.75, 1), t: 0, life: rnd(.9, 1.7) });
  if (R() < .3) P.push({ x: X, y: Y - h * .5, vx: push * .7 + rnd(-30, 30), vy: rnd(-26, 12), r: rnd(5, 10), a: rnd(.1, .22), t: 0, life: rnd(.8, 1.5), dust: true });
}

/* ---------- gathered snow: a row of little columns. Every column grows, slides to its neighbours and can be brushed away ---------- */
/* one watcher for all the snowy edges instead of one for each */
var eyes = null, seers = []; function watch(el, f) { seers.push([el, f]); eyes = eyes || new IntersectionObserver(function (e) { seers.forEach(function (s) { for (var i = e.length - 1; i >= 0; i--) if (e[i].target === s[0]) { s[1](e[i].isIntersecting); break; } }); }, { rootMargin: '170px' }); eyes.observe(el); }
/* edges that come into sight are painted one in a frame: four at once would stop the scrolling */
var turn = [], turning = false; function soon(p) { if (turn.indexOf(p) < 0) turn.push(p); if (!turning) { turning = true; K.raf(one); } } function one() { var p = turn.shift(); if (p) p.grow(performance.now()); if (turn.length) K.raf(one); else turning = false; }
var piles = [], grain = null, FULL = 50; /* seconds from a bare edge to a full one */
function noise(n, step) { var k = Math.ceil(n / step) + 2, a = [], o = [], i; for (i = 0; i < k; i++) a.push(R()); for (i = 0; i < n; i++) { var p = i / step, j = p | 0; o.push(mix(a[j], a[j + 1], soft(p - j))); } return o; }
function tile() { var c = d.createElement('canvas'), q = c.getContext('2d', CPU), I, i; c.width = c.height = 96; I = q.createImageData(96, 96); for (i = 0; i < I.data.length; i += 4) { var v = R(); I.data[i] = I.data[i + 1] = v > .5 ? 255 : 120; I.data[i + 2] = v > .5 ? 255 : 150; I.data[i + 3] = Math.pow(R(), 3) * 78; } q.putImageData(I, 0, 0); return c; }
function Pile(host, o) { /* host: what carries the canvas, o.edge: what the snow lies on, o.kind: flat, round or book */
  var c = layer('pile'), q = c.getContext('2d'), me = this, w = 0, eh = 0, ox = 0, oy = 0, hi = 0, N = 0, h = [], m = [], dr = [], k = 1, seen = false, hold = 0, was = 0, first = true, pad = 14, weave = null; if (!q) return;
  if (o.before) host.insertBefore(c, o.before); else host.appendChild(c); this.c = c; this.edge = o.edge;
  function size() {
    var e = o.edge, a = e.offsetWidth, b = e.offsetHeight; if (!a) { w = 0; return; } if (a === w && b === eh && k === dpr2()) return; var old = h, n0 = N; w = a; eh = b; k = dpr2();
    hi = o.kind === 'round' ? w * .085 : o.kind === 'button' ? 10 : clamp(w * .062, 7, 17); N = Math.round(clamp(w / 2.6, 18, 120));
    var a1 = noise(N, N / 5), a2 = noise(N, 4), a3 = noise(N, 3), i; m = []; dr = []; h = [];
    for (i = 0; i < N; i++) { var u = i / (N - 1), t = o.kind === 'round' ? Math.pow(Math.sin(Math.PI * u), .38) : soft(u / .1) * soft((1 - u) / .1) * .9 + .1 * Math.min(1, u * 40, (1 - u) * 40); m.push(t * (.56 + .32 * a1[i] + .14 * a2[i])); dr.push(t * (o.kind === 'round' ? .5 + 1.5 * a3[i] * a1[i] : .08 + .34 * Math.pow(a3[i], 2))); h.push(n0 ? old[Math.min(n0 - 1, Math.round(u * (n0 - 1)))] : 0); }
    { ox = -pad; oy = -Math.ceil(hi) - 6; var hh = Math.ceil(hi) + 6 + (o.kind === 'round' ? w * .4 : 12); c.width = Math.round((w + pad * 2) * k); c.height = Math.round(hh * k); c.style.width = w + pad * 2 + 'px'; c.style.height = hh + 'px'; }
    c.style.left = ox + (o.at ? e.offsetLeft : 0) + 'px'; c.style.top = oy + (o.at ? e.offsetTop : 0) + 'px';
  }
  function dpr2() { return Math.min(window.devicePixelRatio || 1, 2); }
  function base(i) { /* where the edge runs, in the dots of this canvas */
    var u = i / (N - 1);
    if (o.kind === 'round') { var a = (u - .5) * 2.35, r = w / 2; return [w / 2 + Math.sin(a) * r - ox, r - Math.cos(a) * r - oy + .5]; }
    var X = u * w, r2 = o.kind === 'button' ? 10 : 3, e = Math.min(X, w - X), y = e < r2 ? r2 - Math.sqrt(Math.max(0, r2 * r2 - (r2 - e) * (r2 - e))) : 0; return [X - ox, y - oy + .5];
  }
  function strip() {
    var T = [], B = [], i, b, lo = 1e9, hiY = -1e9, any = false;
    for (i = 0; i < N; i++) { b = base(i); var f = h[i]; if (f > .03) any = true; T.push([b[0], b[1] - f * hi]); B.push([b[0], b[1] + dr[i] * hi * Math.min(1, f * 1.6)]); lo = Math.min(lo, T[i][1]); hiY = Math.max(hiY, B[i][1]); }
    if (!any) return; q.beginPath(); q.moveTo(B[0][0], B[0][1]); q.lineTo(T[0][0], T[0][1]);
    for (i = 1; i < N - 1; i++) q.quadraticCurveTo(T[i][0], T[i][1], (T[i][0] + T[i + 1][0]) / 2, (T[i][1] + T[i + 1][1]) / 2); q.lineTo(T[N - 1][0], T[N - 1][1]); q.lineTo(B[N - 1][0], B[N - 1][1]);
    for (i = N - 2; i > 0; i--) q.quadraticCurveTo(B[i][0], B[i][1], (B[i][0] + B[i - 1][0]) / 2, (B[i][1] + B[i - 1][1]) / 2); q.closePath();
    var g = q.createLinearGradient(0, lo, 0, Math.max(hiY, lo + 6)); g.addColorStop(0, '#ffffff'); g.addColorStop(.45, '#eef2f9'); g.addColorStop(1, '#8f9fbe'); q.fillStyle = g; q.fill();
  }
  function paint() {
    q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, c.width, c.height); q.setTransform(k, 0, 0, k, 0, 0);
    strip();
    q.globalCompositeOperation = 'source-atop'; q.fillStyle = weave = weave || q.createPattern(grain, 'repeat'); q.fillRect(0, 0, c.width, c.height);
    q.globalCompositeOperation = 'destination-over'; q.shadowColor = 'rgba(0,0,0,.6)'; q.shadowBlur = 5 * k; q.shadowOffsetY = 2.5 * k; q.setTransform(1, 0, 0, 1, 0, 0); q.drawImage(c, 0, 0); q.shadowColor = 'transparent'; q.shadowBlur = q.shadowOffsetY = 0;
  }
  this.grow = function (now) {
    if (!seen || !w) { size(); if (!w || !seen) return; } size(); var dt = was ? Math.min((now - was) / 1000, 40) : 0, i; was = now;
    if (first) { first = false; for (i = 0; i < N; i++) h[i] = m[i] * .62; c.classList.add('on'); } else { if (now < hold) return; var moved = false; for (i = 0; i < N; i++) { var v = h[i], a = h[i ? i - 1 : 0], b = h[i < N - 1 ? i + 1 : i]; v += dt / FULL * m[i] * rnd(.4, 1.6); v += ((a + b) / 2 - v) * .1; v = Math.min(v, m[i]); if (Math.abs(v - h[i]) > .0005) moved = true; h[i] = v; } if (!moved) return; }
    paint();
  };
  this.again = function () { if (w && !first) paint(); };
  this.look = function (v) { seen = v; was = 0; if (v) me.grow(performance.now()); };
  this.brush = function (x0, x1, rad, push) { /* screen dots */
    if (!w || !N || first) return false; var r = c.getBoundingClientRect(), s = r.width / (c.width / k), a = Math.min(x0, x1) - rad, b = Math.max(x0, x1) + rad, hit = false, i;
    for (i = 0; i < N; i++) { var p = base(i), X = r.left + p[0] * s; if (X < a || X > b || h[i] < .004) continue; var e = soft(Math.min(X - a, b - X) / rad * 1.6 + .2), gone = h[i] * e; h[i] -= gone; if (h[i] < .03) h[i] = 0; hit = true; if (gone > .06 && R() < K.few(10) / 10 * .8) crumble(X, r.top + p[1] * s, gone * hi, push); }
    if (hit) { hold = performance.now() + 3500; paint(); } return hit;
  };
  this.shake = function (push) { var r = c.getBoundingClientRect(); return me.brush(r.left, r.right, 60, push || 0); };
  this.box = function () { return seen && w ? o.edge.getBoundingClientRect() : null; };
  this.size = size; this.kind = o.kind; this.up = function () { return hi; };
  if ('IntersectionObserver' in window) watch(o.edge, function (v) { if (v && begun()) { seen = true; was = 0; soon(me); } else me.look(false); }); else seen = true;
  piles.push(this);
}
/* the snow on the book: no canvas of its own. The book itself draws this shape on its upper edge as a part of it, so it turns, tilts and hides together with the book and never hangs in the air */
var BW = 6.2, BY = 4.62, BZ = .685, NB = 46, TALL = .33;
function Drift(slot) {
  var me = this, u1 = noise(NB, NB / 5), u2 = noise(NB, 4), u3 = noise(NB, 3), h = [], m = [], dr = [], dz = [], i, j, book = null, t = null, seen = false, first = true, hold = 0, was = 0, away = 0, last = 0;
  var S = [[1.02, 0, -1], [1.09, 0, -.45], [1.1, .42, 0], [.8, .88, 0], [.25, 1, 0], [-.3, .96, 0], [-.8, .84, 0], [-1.1, .4, 0], [-1.09, 0, -.4], [-1.02, 0, -.9]], KB = S.length, g = { n: NB, k: KB, p: new Float32Array(NB * KB * 6) };
  for (i = 0; i < NB; i++) { var u = i / (NB - 1), e = soft(u / .07) * soft((1 - u) / .07); h.push(0); m.push(e * (.5 + .36 * u1[i] + .16 * u2[i])); dr.push(e * (.16 + 1.25 * Math.pow(u3[i] * .6 + u1[i] * .4, 2))); dz.push(noise(KB, 3)); }
  function shape() {
    var P = g.p, q, i, j; /* a thin layer is a narrow heap between the boards, it reaches over them only when it is thick. A bare column is a single point on the pages: nothing is drawn there and nothing comes through the cover */
    for (i = 0; i < NB; i++) for (j = 0; j < KB; j++) { q = (i * KB + j) * 6; var f = h[i], s = clamp(f / .16, 0, 1), a = S[j], X = mix(-.03, BW + .02, i / (NB - 1)); P[q] = mix(clamp(X, .06, BW - .26), X, s); P[q + 1] = mix(BY - .13, BY, s) + a[1] * f * TALL * (1 + (dz[i][j] - .5) * .4) + a[2] * dr[i] * TALL * soft((f - .17) / .3) * Math.min(1, f * 1.5); P[q + 2] = a[0] * BZ * Math.sqrt(s); }
    for (i = 0; i < NB; i++) for (j = 0; j < KB; j++) { q = (i * KB + j) * 6; var l = Math.max(0, i - 1) * KB * 6 + j * 6, r = Math.min(NB - 1, i + 1) * KB * 6 + j * 6, o = q - (j ? 6 : 0), n = q + (j < KB - 1 ? 6 : 0), ax = P[r] - P[l], ay = P[r + 1] - P[l + 1], az = P[r + 2] - P[l + 2], bx = P[n] - P[o], by = P[n + 1] - P[o + 1], bz = P[n + 2] - P[o + 2], nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, k = Math.hypot(nx, ny, nz); if (k < 1e-9) { ny = k = 1; nx = nz = 0; } P[q + 3] = nx / k; P[q + 4] = ny / k; P[q + 5] = nz / k; }
    if (book && book.snow) book.snow(g);
  }
  function drop(i, gone, push) { if (!t || gone < .04 || R() > K.few(10) / 10 * .8) return; var r = slot.getBoundingClientRect(), v = i / (NB - 1); crumble(r.left + (mix(t[0][0], t[1][0], v) + mix(t[3][0], t[2][0], v)) / 2, r.top + (mix(t[0][1], t[1][1], v) + mix(t[3][1], t[2][1], v)) / 2, gone * 14, push); }
  this.kind = 'book'; this.edge = slot; this.c = null; this.size = function () {}; this.up = function () { return 24; }; this.box = function () { return seen && t ? slot.getBoundingClientRect() : null; }; this.heights = function () { return h; }; this.shape = function () { return g; }; this.shapeNow = shape;
  this.melt = function () { if (book && book.snow) book.snow(null); };
  this.grow = function (now) {
    if (!seen || !t) { was = 0; return; } var dt = was ? Math.min((now - was) / 1000, 40) : 0, i, moved = false; was = now;
    if (first) { first = false; for (i = 0; i < NB; i++) h[i] = m[i] * .66; return shape(); } if (now < hold) return;
    for (i = 0; i < NB; i++) { var v = h[i]; v += dt / FULL * m[i] * rnd(.4, 1.6); v += ((h[i ? i - 1 : 0] + h[i < NB - 1 ? i + 1 : i]) / 2 - v) * .1; v = Math.min(v, m[i]); if (Math.abs(v - h[i]) > .0005) moved = true; h[i] = v; } if (moved) shape();
  };
  this.brush = function (x0, x1, rad, push, y0, y1) { /* only where the snow is: the book is turned by the cover and keeps its snow */
    if (!t || first) return false; var r = slot.getBoundingClientRect(), a = Math.min(x0, x1) - rad, b = Math.max(x0, x1) + rad, hit = false, i;
    for (i = 0; i < NB; i++) { var v = i / (NB - 1), X = r.left + (mix(t[0][0], t[1][0], v) + mix(t[3][0], t[2][0], v)) / 2, A = r.top + mix(t[0][1], t[1][1], v), B = r.top + mix(t[3][1], t[2][1], v); if (X < a || X > b || !h[i] || Math.max(y0, y1) < Math.min(A, B) - 30 || Math.min(y0, y1) > Math.max(A, B) + 14) continue; var gone = h[i] * soft(Math.min(X - a, b - X) / rad * 1.6 + .2); h[i] -= gone; if (h[i] < .03) h[i] = 0; hit = true; drop(i, gone, push); }
    if (hit) { hold = performance.now() + 3500; shape(); } return hit;
  };
  this.shake = function () { return false; };
  (function f(n) {
    if (over) return; K.raf(f); if (d.hidden || !begun()) return; var r = slot.getBoundingClientRect(); seen = r.bottom > -30 && r.top < innerHeight + 30; if (!seen) return;
    var B = window.MiaBookNow && window.MiaBookNow(), i, dt = Math.min((n - last) / 1000 || 0, .05); last = n; t = B && B.top ? B.top() : null; if (B !== book) { book = B; if (!first) shape(); }
    if (!t) { if (!first && !away) away = n; else if (away && n - away > 420) { for (i = 0; i < NB; i++) h[i] = 0; hold = n + 1200; } return; } if (away) { away = 0; shape(); } /* opened: it has melted and gathers anew on the closed book */
    if (B.loose && B.loose() && !first) { var any = false, q = Math.exp(-4.5 * dt); for (i = 0; i < NB; i++) if (h[i]) { any = true; var was0 = h[i]; h[i] *= q; if (h[i] < .03) h[i] = 0; if (R() < .12) drop(i, was0 * .4, 0); } if (any) { hold = n + 3000; shape(); } } /* a strong spin shakes it off */
  })(performance.now());
  piles.push(this);
}
function lay() {
  grain = tile(); var b = d.querySelector('.cta .btn-buy'), s = $('slot');
  if (b) new Pile(b.parentNode, { edge: b, kind: 'button', at: true, before: $('perch-i') });
  [].forEach.call(d.querySelectorAll('.covers a'), function (a) { new Pile(a, { edge: a.querySelector('.cv'), kind: 'flat' }); });
  [].forEach.call(d.querySelectorAll('.cov'), function (a) { new Pile(a, { edge: a, kind: 'flat' }); });
  [].forEach.call(d.querySelectorAll('.soc i'), function (i) { new Pile(i, { edge: i, kind: 'round' }); });
  if (s) new Drift(s);
  setInterval(function () { if (busy() || K.rolling()) return; piles.forEach(soon); }, still ? 4000 : 450);
}
/* brushing: a mouse that passes over, a finger that moves sideways. Nothing is caught or stopped: links, buttons and scrolling work as always */
var mx = null, t0 = null;
function sweep(x0, y0, x1, y1, rad) {
  piles.forEach(function (p) { var r = p.box(); if (!r || !r.width) return; var u = p.up() + 8; if (Math.max(x0, x1) < r.left - 4 || Math.min(x0, x1) > r.right + 4 || Math.max(y0, y1) < r.top - u || Math.min(y0, y1) > r.bottom) return; if (p.kind === 'button') p.shake((x1 - x0) * 2); else p.brush(x0, x1, rad, clamp((x1 - x0) * 5, -130, 130), y0, y1); });
}
function hands() {
  addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; if (mx) sweep(mx[0], mx[1], e.clientX, e.clientY, 15); mx = [e.clientX, e.clientY]; }, { passive: true });
  addEventListener('touchstart', function (e) { var t = e.touches[0]; t0 = e.touches.length === 1 ? { x: t.clientX, y: t.clientY, lx: t.clientX, ly: t.clientY } : null; }, { passive: true });
  addEventListener('touchmove', function (e) { var t = e.touches[0]; if (!t0 || !t) return; if (t0.ok === undefined && Math.abs(t.clientX - t0.x) + Math.abs(t.clientY - t0.y) > 9) t0.ok = Math.abs(t.clientX - t0.x) > Math.abs(t.clientY - t0.y); if (t0.ok) sweep(t0.lx, t0.ly, t.clientX, t.clientY, 17); t0.lx = t.clientX; t0.ly = t.clientY; }, { passive: true });
  d.addEventListener('pointerdown', function (e) { if (e.target.closest && e.target.closest('.btn-buy')) piles.forEach(function (p) { if (p.kind === 'button') p.shake(0); }); }, { passive: true });
  d.addEventListener('click', function (e) { piles.forEach(function (p) { if (p.kind !== 'button' && p.c && p.edge.parentNode && (p.edge.contains(e.target) || p.c.parentNode.contains(e.target))) p.shake(0); }); });
}

/* ---------- fireworks: from the very bottom up to the heading of the contacts, every third one higher, up to the last words of the author. Behind everything that is written there. No flashes, no sound ---------- */
function Fire(box) {
  var c = layer('fire'), g = c.getContext('2d'), w = 0, h = 0, k = 1, S = [], on = false, go = false, was = 0, next = 0, up = 0, far = 0, count = 0, glow = {}, C = [['255,58,72', '255,150,140'], ['255,236,228', '255,120,122'], ['255,186,120', '255,232,205'], ['255,84,92', '255,240,232']]; if (!g) return;
  box.insertBefore(c, box.firstChild);
  function size() { /* up: how far the canvas stands above the heading, far: where the last words of the author begin in it */
    var t = box.querySelector('h2'), y = t ? t.offsetTop : 0, p = d.querySelector('.bio p:last-of-type'), b0 = box.getBoundingClientRect().top; w = box.clientWidth; h = box.clientHeight - y; k = dots(); up = 0; if (p) { far = Math.min(w * .24, h * .33, 190) * .62; up = Math.max(0, b0 + y - p.getBoundingClientRect().top + far); } y -= up; h += up; c.style.top = y + 'px'; c.style.height = h + 'px'; c.width = Math.round(w * k); c.height = Math.round(h * k); }
  function halo(rgb) { if (glow[rgb]) return glow[rgb]; var e = d.createElement('canvas'), q = e.getContext('2d', CPU), a; e.width = e.height = 32; a = q.createRadialGradient(16, 16, 0, 16, 16, 16); a.addColorStop(0, 'rgba(' + rgb + ',1)'); a.addColorStop(.25, 'rgba(' + rgb + ',.55)'); a.addColorStop(1, 'rgba(' + rgb + ',0)'); q.fillStyle = a; q.fillRect(0, 0, 32, 32); return glow[rgb] = e; }
  function launch() {
    var H0 = h - up, r = Math.min(w * .24, H0 * .33, 190) * rnd(.72, 1), Y = up + rnd(r + 6, Math.max(r + 8, H0 * .56)), eye = Math.max(r + 4, r * .7 - c.getBoundingClientRect().top), hi = up && ++count % 3 === 1 && eye < up - 30; if (hi) Y = rnd(eye, mix(eye, up, .55));
    var X = rnd(Math.min(.2 * w, r), w - Math.min(.2 * w, r)), p = C[R() * C.length | 0], n = K.few(R() < .5 ? 92 : 70), i, a = [], fall = R() < .35;
    for (i = 0; i < n; i++) { var z = R() * 2 - 1, f = R() * TAU, s = Math.sqrt(1 - z * z), v = r * rnd(.86, 1.06); a.push([Math.cos(f) * s * v, Math.sin(f) * s * v, rnd(.75, 1), R() < .3 ? p[1] : p[0], rnd(.9, 1.7)]); }
    S.push({ x0: X + rnd(-30, 30), x: X, y: Y, hi: hi, t: 0, up: rnd(1.25, 1.65) + (hi ? .55 : 0), life: fall ? 3.3 : 2.6, fall: fall ? 46 : 26, a: a, c: p[0], r: r });
  }
  function spot(s, a, t) { var e = 1 - Math.exp(-2.5 * Math.max(t, 0)); return [s.x + a[0] * e, s.y + a[1] * e + s.fall * t * t * .5]; }
  function dotAt(rgb, X, Y, r, o) { g.globalAlpha = o; g.drawImage(halo(rgb), X - r, Y - r, r * 2, r * 2); }
  function frame(n) {
    if (!go) return; K.raf(frame); if (busy()) { was = n; return; } var dt = Math.min((n - was) / 1000, .05); was = n;
    if (n > next && S.length < (w > 700 ? 4 : 3)) { launch(); next = n + rnd(900, 1900); }
    g.setTransform(k, 0, 0, k, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    S = S.filter(function (s) {
      s.t += dt; var i, t = s.t - s.up, dim = s.hi ? .74 : 1; /* calmer behind the lines that are read */
      if (t < 0) { for (i = 0; i < 9; i++) { var q = clamp((s.t - i * .035) / s.up, 0, 1), e = 1 - (1 - q) * (1 - q); dotAt('255,206,170', mix(s.x0, s.x, e) + Math.sin(q * 9) * 1.5, mix(h + 8, s.y, e), 4.2 - i * .36, (.62 - i * .065) * Math.min(1, s.t * 4) * (1 - soft((q - .82) / .18) * .75)); } return true; }
      var L1 = soft(t / .28) * (1 - soft((t / s.life - .38) / .62)); if (t > s.life) return false;
      dotAt(s.c, s.x, s.y, s.r * 1.5, .1 * soft(t / .4) * (1 - soft(t / 1.5))); /* a soft light around, it comes and goes slowly */
      for (i = 0; i < s.a.length; i++) { var a = s.a[i], o = L1 * a[2] * .86 * dim, p = spot(s, a, t), b = spot(s, a, t - .1), m = spot(s, a, t - .22); g.strokeStyle = 'rgb(' + a[3] + ')'; g.lineWidth = a[4]; g.globalAlpha = o * .5; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(b[0], b[1]); g.stroke(); g.globalAlpha = o * .2; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(m[0], m[1]); g.stroke(); dotAt(a[3], p[0], p[1], a[4] * 2.5, o); }
      return true;
    });
    g.globalAlpha = 1;
  }
  new IntersectionObserver(function (e) { var v = e[e.length - 1].isIntersecting; if (v === on) return; on = v; if (on && !go) { size(); go = true; was = performance.now(); next = was + 300; K.raf(frame); } else if (!on) { go = false; S = []; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); } }, { threshold: .12 }).observe(box);
  if (window.ResizeObserver) new ResizeObserver(function () { if (go) size(); }).observe(box);
  this.c = c; this.list = function () { return S; }; this.stop = function () { go = false; };
}

/* ---------- beginning and end ---------- */
var fire = null;
function spring() { /* the last day is over: everything melts away */
  if (over || cold()) return; over = true; run = false; piles.forEach(function (p) { if (p.melt) p.melt(); }); [sky, fire && fire.c].concat(piles.map(function (p) { return p.c; })).forEach(function (c) { if (!c) return; c.style.transition = 'opacity 2s'; c.style.opacity = 0; setTimeout(function () { c.remove(); }, 2100); }); if (fire) fire.stop();
}
function start() {
  if (!still) { dot = [sprite(false), sprite(true)]; d.body.appendChild(sky); fit(); sy = window.scrollY; run = true; last = performance.now(); K.raf(tick); if (d.querySelector('.end .soc')) fire = new Fire($('contacts')); }
  lay(); hands(); var t = 0; addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { if (over) return; if (!still) fit(); piles.forEach(function (p) { p.size(); }); }, 160); }); K.watch(function () { if (!still && !over) fit(); });
  d.addEventListener('contextrestored', function () { setTimeout(function () { piles.forEach(function (p) { if (p.again) p.again(); }); }, 60); }, true); /* the video card was restarted: the gathered snow is painted anew */
  setInterval(spring, 20000); d.addEventListener('visibilitychange', spring);
}
(function wait() { if (!begun()) return setTimeout(wait, 200); setTimeout(start, $('gate') ? 1900 : 300); })(); /* not before the chains are gone and the buttons stand */
window.MiaWinter = { last: LAST, on: function () { return !over; }, flakes: function () { return L; }, crumbs: function () { return P; }, piles: piles, fire: function () { return fire; } };
})();
