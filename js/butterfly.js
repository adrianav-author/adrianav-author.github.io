/* White butterflies on plain canvases. No WebGL, no libraries. */
(function () {
'use strict';
var TAU = Math.PI * 2, R = Math.random, RAD = Math.PI / 180;
function rnd(a, b) { return a + R() * (b - a); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function unit(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function glide(a, b, k, dt) { return b + (a - b) * Math.exp(-k * dt); }

/* ---------- the painter. Every wing is a flat leaf turning on the body axis: its picture is laid on the canvas in true perspective and lit by its own slope.
   No video card is needed, so the butterflies live on any device and cannot be lost ---------- */
var L3 = unit([-.42, .66, .62]), lin = [], out = new Uint8ClampedArray(1025), LV = 15;
(function () { for (var i = 0; i < 256; i++) lin[i] = Math.pow(i / 255, 2.2); for (i = 0; i <= 1024; i++) out[i] = Math.round(255 * Math.pow(i / 1024, 1 / 2.2)); })();
var PART = [{ box: [-.02, -.09, 1.01, .66], uv: [8, 24, 648, 488], w: 208, h: 151 }, { box: [-.02, -.76, .79, .135], uv: [652, 0, 1116, 512], w: 164, h: 181 }];
function Skin(im) { /* both wings in ordinary memory; a shade of them is made when it is first needed */
  this.p = PART.map(function (q) { var c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = q.w; c.height = q.h; x.imageSmoothingQuality = 'high'; x.drawImage(im, q.uv[0], q.uv[1], q.uv[2] - q.uv[0], q.uv[3] - q.uv[1], 1, 1, q.w - 2, q.h - 2); return { d: x.getImageData(0, 0, q.w, q.h).data, s: {} }; });
}
Skin.prototype.get = function (n, d, under) {
  var k = Math.round((d + 1) / 2 * LV), P = this.p[n], id = k + (under ? 100 : 0); if (P.s[id]) return P.s[id];
  d = k / LV * 2 - 1; var q = PART[n], c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), I, a = P.d, o, i, X, wr = Math.max((d + .3) / 1.3, 0) * 1.12, th = Math.max(-d, 0) * .55; c.width = q.w; c.height = q.h; I = x.createImageData(q.w, q.h); o = I.data;
  var K = [[1.08 * wr + th + .17, 1.4], [.98 * wr + .78 * th + .13, 1.43], [.9 * wr + .68 * th + .15, 1.5]], U = [.97, .94, .84];
  for (i = 0; i < a.length; i += 4) { if (!a[i + 3]) continue; X = q.box[0] + (q.box[2] - q.box[0]) * ((i >> 2) % q.w) / q.w; var l = (a[i] + a[i + 1] + a[i + 2]) / 765, e = clamp((.16 - X) / .16, 0, 1), dk = 1 - .3 * e * e * (3 - 2 * e);
    for (var j = 0; j < 3; j++) { var v = a[i + j]; if (under) v = clamp(v * .45 + 140.25 * ((l * .65 + U[j] * .35) * (.62 + .38 * l) + .06), 0, 255); var y = lin[v | 0] * K[j][0] * dk * K[j][1]; y = y / (1 + y * .2); o[i + j] = out[Math.min(1024, y * 1024 | 0)]; }
    o[i + 3] = a[i + 3]; }
  x.putImageData(I, 0, 0); return P.s[id] = c;
};
/* every shade is made beforehand in the free moments, so that no beat of a wing ever waits for it */
function shades(s, i) { if (i < 64 && window.requestIdleCallback) requestIdleCallback(function (t) { while (i < 64 && t.timeRemaining() > 5) { s.get(i & 1, (i >> 1 & 15) / LV * 2 - 1, i > 31); i++; } shades(s, i); }); }
var S = null, skins = [null, null], asked = [0, 0], FILE = ['assets/wings.webp', 'assets/wings-m.webp'];
var YS = [.222, .2, .175, .155, .135, .1, .05, 0, -.05, -.085, -.11, -.17, -.25, -.33, -.41, -.47], RS = [.026, .042, .04, .032, .05, .064, .07, .066, .054, .041, .04, .047, .048, .043, .033, .018];
function stage(cb, skin) {
  skin = skin ? 1 : 0; if (!S) { var c = document.createElement('canvas'); c.width = c.height = 420; S = { c: c, x: c.getContext('2d'), paint: paint, ok: true }; if (!S.x) S = null; }
  if (skins[skin]) return cb(); if (!asked[skin]) asked[skin] = window.MiaKit.img(FILE[skin]).then(function (im) { skins[skin] = new Skin(im); shades(skins[skin], 0); }); asked[skin].then(cb, function () { asked[skin] = 0; });
}
/* pose: f forward, u up, a wing angle, h hind wing angle, x flex, s sweep, l legs. Returns the painted square */
function paint(o, n, skin) {
  n = Math.min(420, Math.max(40, Math.round(n))); var x = S.x, f = unit(o.f), d = f[0] * o.u[0] + f[1] * o.u[1] + f[2] * o.u[2], u = unit([o.u[0] - f[0] * d, o.u[1] - f[1] * d, o.u[2] - f[2] * d]), r = cross(f, u), sk = skins[skin ? 1 : 0] || skins[0], Z = n / 2;
  function at(X, Y, Q) { var z = r[2] * X + f[2] * Y + u[2] * Q, w = 1.3 * (1 - z * .16); return [Z + Z * (r[0] * X + f[0] * Y + u[0] * Q) / w, Z - Z * (r[1] * X + f[1] * Y + u[1] * Q) / w, Z / w]; }
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 420, 420); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
  function wing(p, k, a, flex, sweep, dz, dy) { /* two strips: the outer one bends with the speed of the beat */
    var q = PART[p], c = Math.cos(sweep), s = Math.sin(sweep), a1 = a + flex * .2, a2 = a + flex * 1.1, B = .48, mid = (B - q.box[0]) / (q.box[2] - q.box[0]), w1 = Math.round(mid * q.w);
    function pt(X, Y) { var px = c * X - s * Y, py = s * X + c * Y, i = Math.min(px, B), e = Math.max(px - B, 0); return at(k * (.028 + i * Math.cos(a1) + e * Math.cos(a2)), py + dy, .02 + dz + i * Math.sin(a1) + e * Math.sin(a2) + .05 * Math.sin(clamp(px, 0, 1) * 3.1)); }
    [[0, w1, a1], [w1, q.w, a2]].forEach(function (t) {
      var nx = -k * Math.sin(t[2]), nz = Math.cos(t[2]), N = [r[0] * nx + u[0] * nz, r[1] * nx + u[1] * nz, r[2] * nx + u[2] * nz], back = N[2] < 0; if (back) N = [-N[0], -N[1], -N[2]];
      var X0 = q.box[0] + (q.box[2] - q.box[0]) * t[0] / q.w, X1 = q.box[0] + (q.box[2] - q.box[0]) * t[1] / q.w, A = pt(X0, q.box[3]), C = pt(X1, q.box[3]), D = pt(X0, q.box[1]), E = pt(X1, q.box[1]), W = t[1] - t[0], ov = t[0] ? 0 : 1;
      /* the mean of both edges keeps the perspective of the leaf */
      var ax = (C[0] - A[0] + E[0] - D[0]) / 2 / W, ay = (C[1] - A[1] + E[1] - D[1]) / 2 / W, bx = (D[0] - A[0] + E[0] - C[0]) / 2 / q.h, by = (D[1] - A[1] + E[1] - C[1]) / 2 / q.h, mx = (A[0] + C[0] + D[0] + E[0]) / 4, my = (A[1] + C[1] + D[1] + E[1]) / 4;
      x.setTransform(ax, ay, bx, by, mx - ax * W / 2 - bx * q.h / 2, my - ay * W / 2 - by * q.h / 2); x.drawImage(sk.get(p, N[0] * L3[0] + N[1] * L3[1] + N[2] * L3[2], back), t[0], 0, W + ov, q.h, 0, 0, W + ov, q.h);
    });
  }
  function dot(p, R, c, ox, oy) { x.fillStyle = c; x.beginPath(); x.arc(p[0] + (ox || 0) * R * p[2], p[1] + (oy || 0) * R * p[2], Math.max(.3, R * p[2]), 0, TAU); x.fill(); }
  function body() {
    x.setTransform(1, 0, 0, 1, 0, 0); x.lineCap = 'round'; x.lineJoin = 'round';
    [-1, 1].forEach(function (s) {
      x.strokeStyle = '#6d5f57'; x.lineWidth = Math.max(.7, .0125 * Z / 1.3); x.beginPath(); for (var i = 0, p; i <= 8; i++) { var t = i / 8; p = at(s * (.016 + .2 * Math.pow(t, 1.15)), .215 + .36 * t - .03 * t * t, .13 * Math.sin(t * 2.1)); if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); } x.stroke(); dot(p, .017, '#3a302c');
      if (o.l > .5) { x.strokeStyle = '#4a403b'; x.lineWidth = Math.max(.6, .01 * Z / 1.3); [[.1, .2, .13], [.03, .03, .17], [-.04, -.16, .15]].forEach(function (l) { var a = at(s * .04, l[0], -.07), b = at(s * (.04 + l[2] * .6), (l[0] + l[1]) / 2, -.1), c = at(s * (.04 + l[2]), l[1], -.2 * o.l); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.lineTo(c[0], c[1]); x.stroke(); }); }
    });
    var P = YS.map(function (y) { return at(0, y, y < -.1 ? -.02 - .28 * Math.pow(-.1 - y, 1.5) : -.02); });
    P.forEach(function (p, i) { dot(p, RS[i], '#3b3432'); }); P.forEach(function (p, i) { dot(p, RS[i] * .74, i > 9 ? '#6b615d' : '#7d7370', -.18, -.2); }); P.forEach(function (p, i) { dot(p, RS[i] * .36, i > 9 ? '#8d827d' : '#aca29d', -.38, -.44); });
    [-1, 1].forEach(function (s) { dot(at(s * .037, .2, -.008), .017, '#14100f'); });
  }
  var za = r[2] * Math.cos(o.a) + u[2] * Math.sin(o.a), zb = -r[2] * Math.cos(o.a) + u[2] * Math.sin(o.a), sd = za < zb ? [1, -1] : [-1, 1], between = Math.abs(r[2]) * Math.sin(o.a) > .5;
  sd.forEach(function (k, i) {
    if (i && between) body(); var nz = -r[2] * k * Math.sin(o.a) + u[2] * Math.cos(o.a), F = function () { wing(0, k, o.a, o.x, o.s, .004, .03); }, H = function () { wing(1, k, o.h, o.x * .8, o.s * -.35, -.006, 0); };
    if (nz > 0) { H(); F(); } else { F(); H(); }
  });
  if (!between) body(); return { c: S.c, n: n };
}

/* a resting butterfly is mostly still. Now and then a few beats, sometimes a second handful after a short gap, and a long pause again; every number is drawn anew */
function Mood(rest) { this.rest = rest; this.q = []; this.left = rnd(.6, 4.5); this.to = rest; this.k = 40; this.more = 0; }
Mood.prototype.step = function (dt) {
  this.left -= dt;
  while (this.left <= 0) {
    if (!this.q.length) {
      if (this.more < 2 && this.beat && R() < (this.more ? .25 : .38)) { this.more++; this.q.push([this.rest, 60, rnd(.25, 1.1)]); this.beat = false; continue; }
      if (this.beat) { this.beat = false; this.more = 0; this.rest = clamp(this.rest + rnd(-5, 5), 66, 84); this.q.push([this.rest, 30, 2.4 + Math.min(11, -Math.log(1 - R()) * 4.2)]); continue; }
      var n = R() < .3 ? 1 : R() < .7 ? 2 : Math.floor(rnd(3, 6)), soft = n === 1 && R() < .6, t = rnd(.85, 1.25), i;
      for (i = 0; i < n; i++) this.q.push(soft ? [rnd(22, 46), rnd(28, 60), rnd(.5, 1.3)] : [rnd(4, 32), rnd(420, 620) / t, rnd(.1, .15) * t], [this.rest - (i < n - 1 ? rnd(0, 8) : 0), soft ? rnd(26, 50) : rnd(320, 520) / t, rnd(.12, .2) * t]);
      this.beat = true;
    }
    var c = this.q.shift(); this.to = c[0]; this.k = c[1]; this.left += c[2];
  }
  return this;
};
function Fly(size) { this.size = size; this.ph = rnd(0, TAU); this.air = 0; this.mood = new Mood(rnd(68, 80)); this.ang = this.mood.rest * RAD; this.va = 0; this.t = rnd(0, 50); this.f = [0, 1, .1]; this.u = [0, .5, .8]; this.hz = rnd(4.1, 5.9); this.gl = 0; this.run = rnd(.5, 1.6); this.old = this.ang; this.al = 1; }
Fly.prototype.wings = function (dt) {
  this.t += dt; var m = this.mood.step(this.air > .5 ? 0 : dt);
  for (var i = 0; i < 3; i++) { var e = dt / 3; this.va += ((m.to * RAD - this.ang) * m.k - this.va * 2 * Math.sqrt(m.k) * .84) * e; this.ang += this.va * e; }
  /* flying: a handful of beats, then a glide on spread wings, never the same length */
  var w = this.wild; if (this.gl > 0) { this.gl -= dt; if (this.gl <= 0) { this.run = w ? rnd(.32, 1) : rnd(.35, 1.9); this.hz = w ? rnd(7.4, 10) : rnd(4.1, 6.1); } } else if ((this.run -= dt) <= 0) this.gl = w ? rnd(.13, .36) : rnd(.18, .75);
  this.amp = glide(this.amp === undefined ? 1 : this.amp, this.gl > 0 ? .1 : 1, w ? 20 : 11, dt); this.ph += dt * TAU * this.hz * (.35 + .65 * this.amp);
  var b = (24 + 50 * this.amp * Math.sin(this.ph)) * RAD, bh = (22 + 44 * this.amp * Math.sin(this.ph - .5)) * RAD, a = this.ang + (b - this.ang) * this.air, h = this.ang * .97 + (bh - this.ang * .97) * this.air, v = (a - this.old) / Math.max(dt, .008); this.old = a;
  return { f: this.f, u: this.u, a: a, h: h, x: clamp(-v * .016, -.42, .42), s: -.34 * (1 - this.air) + .03 * this.air, l: 1 - .75 * this.air };
};
Fly.prototype.draw = function (x, pose, dpr) {
  if (!S || !(skins[this.skin ? 1 : 0] || skins[0])) { stage(function () {}, this.skin); return; }
  var w = this.size * 2.6, p = S.paint(pose, w * dpr * 1.5, this.skin); x.globalAlpha = this.al; x.imageSmoothingQuality = 'high'; x.drawImage(p.c, 0, 0, p.n, p.n, this.x - w / 2, this.y - w / 2, w, w); x.globalAlpha = 1;
};

/* ---------- a butterfly seen from the side, head to the right: sits still on a corner, beats its wings seldom, flies off for good ---------- */
/* until the living one is painted, a still picture of the very same pose sits in its place, so the corner is never empty */
window.MiaSide = function (cv, still) {
  var x = cv.getContext('2d'), run = false, gone = false, last = 0, w = 0, d = 1, f = new Fly(20), was = 9, self = this, raf = 0, seen = false;
  f.mood.rest = f.mood.to = 81; f.ang = f.old = 81 * RAD; f.f = [.97, .1, .22]; f.u = [-.1, .9, .42]; f.mood.left = rnd(1.5, 4);
  function fit() { w = cv.clientWidth; d = Math.min(devicePixelRatio || 1, 2); cv.width = cv.height = Math.round(w * d); f.size = w / 2.6; f.x = f.y = w / 2; was = 9; }
  function tick(n) {
    if (!run) return; raf = requestAnimationFrame(tick); var dt = Math.min((n - last) / 1000, .04); last = n; var p = f.wings(dt); p.a = clamp(p.a, -.3, 1.56); p.h = p.a * .96 + .03; p.s = -.2; p.l = 1;
    if (Math.abs(p.a - was) < .0015 && Math.abs(f.va) < .02) return; was = p.a; /* nothing moves, nothing is painted */
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, w); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 5 * d; x.shadowOffsetX = d; x.shadowOffsetY = 3 * d; f.draw(x, p, d); if (still) still.style.visibility = 'hidden';
  }
  new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (!seen || gone) { run = false; return; } stage(function () { if (run || gone || !seen) return; fit(); cv.classList.add('on'); run = true; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }); }).observe(cv);
  addEventListener('resize', function () { if (run) fit(); });
  this.state = function () { return [f.ang / RAD, run, gone]; };
  /* hands the very same pose over to the sky */
  this.leave = function (air) { if (gone) return; gone = true; if (!run) { fit(); f.ang = f.old = 81 * RAD; f.va = 0; } var r = cv.getBoundingClientRect(), done = false, off = function () { done = true; run = false; cv.remove(); if (still) still.remove(); };
    f.wild = true; air.takeoff(r.left + r.width / 2, r.top + r.height / 2, f, off);
    setTimeout(function () { if (done) return; f.lost = true; cv.remove(); if (still) { still.style.visibility = ''; still.classList.add('away'); setTimeout(off, 1700); } }, 1200); /* no 3D in this browser: the picture itself flies off */
  };
};

/* ---------- the butterfly printed on the cover: its own two wings fold along the body; it flies off once and for good ---------- */
window.MiaPrint = function (cv) {
  var x = cv.getContext('2d'), im = new Image(), f = new Fly(20), raf = 0, run = false, gone = false, last = 0, w = 0, d = 1, IW = 174, IH = 194, HX = 55, HY = 163, B = [.995, .1];
  f.mood.rest = f.mood.to = 74; f.ang = f.old = 74 * RAD; f.skin = 1;
  function fit() { w = cv.clientWidth; d = Math.min(devicePixelRatio || 1, 2); var q = Math.round(w * d); if (cv.width !== q) cv.width = cv.height = q; }
  function wing(i, s, sh) { /* s: how high the wing stands over the body, sh: how far it leans along it */
    var z = w * d / (IW * 3), a = B[0], b = B[1], m11 = a * a + s * b * b - sh * a * b, m12 = a * b * (1 - s) + sh * a * a, m21 = a * b * (1 - s) - sh * b * b, m22 = b * b + s * a * a + sh * a * b;
    var ox = IW + HX, oy = IW * 1.5 - IH / 2 + HY; x.setTransform(m11 * z, m21 * z, m12 * z, m22 * z, (ox - m11 * HX - m12 * HY) * z, (oy - m21 * HX - m22 * HY) * z); x.drawImage(im, i * IW, 0, IW, IH, 0, 0, IW, IH);
  }
  function draw(a, h) {
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.imageSmoothingQuality = 'high'; x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 5 * d; x.shadowOffsetX = 1.5 * d; x.shadowOffsetY = 3 * d;
    var r = Math.sin(74 * RAD), n = clamp(Math.sin(a) / r, .12, 1.05), k = clamp(Math.sin(h) / r, .2, 1.05); wing(0, k, (1 - k) * .55); wing(1, n, (1 - n) * -.35);
  }
  function tick(n) { if (!run) return; var dt = Math.min((n - last) / 1000, .04); last = n; var p = f.wings(dt); draw(p.a, p.h); raf = requestAnimationFrame(tick); }
  im.onload = function () {
    fit(); draw(74 * RAD, 74 * RAD); cv.classList.add('on'); if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    new IntersectionObserver(function (e) { var v = e[e.length - 1].isIntersecting; if (!v || gone) { run = false; return; } if (run) return; fit(); run = true; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }).observe(cv);
    addEventListener('resize', function () { if (!gone) { fit(); draw(74 * RAD, 74 * RAD); } });
  }; im.src = 'assets/metelyk.webp';
  this.state = function () { return [run, gone, f.ang / RAD]; };
  this.leave = function (air) {
    if (gone) return; gone = true; var r = cv.getBoundingClientRect(), off = function () { run = false; cv.remove(); }; if (!r.width) return off();
    f.size = r.width / 5.2; f.grow = Math.max(30, f.size * 1.9); f.way = [1900, -1500]; f.sp = clamp(Math.min((innerWidth - r.left) / .785, r.bottom / .62) / 2.5, 70, 250); /* on a small screen it flies slower, or it is gone before it is seen */ f.f = unit([-.86, .36, .36]); f.u = [.3, .62, .72]; air.takeoff(r.left + r.width * .5, r.top + r.height * .52, f, off); setTimeout(off, 900);
  };
};

/* ---------- butterflies in the air, above the page ---------- */
window.MiaAir = function () {
  var cv = document.createElement('canvas'), x = cv.getContext('2d'), L = [], run = false, last = 0, d = 1, self = this; cv.className = 'air'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
  function fit() { d = window.MiaKit.dpr(2); var w = innerWidth, h = innerHeight; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } }
  /* a small white in the air: it beats fast in short handfuls and falls a little between them, every handful throws it up again; the path is never straight */
  function wild(f, dt) {
    var W = innerWidth, H = innerHeight, near = f.x0 < 300, t = f.wt += dt, dir = -1, sp = 178;
    if (!f.up) { /* still on the button: two slow beats, a crouch, a push */
      f.x = f.x0; f.y = f.y0 + (t > .62 ? Math.min(1, (t - .62) / .12) * 2.2 : Math.sin(t * 15) * .5); if (t < .78) return; f.up = true; f.air = .35; f.ph = Math.PI * .45; f.hz = 9; f.run = .85; f.gl = 0; f.amp = 1; f.vx = near ? 26 : -46; f.vy = -250; f.p1 = rnd(0, 6);
    }
    var a = t - .78, go = near ? 1.5 : 0; f.age = a; f.air = glide(f.air, 1, 12, dt);
    if (a < go) { dir = .55; sp = 120; } /* there is no room on the left of a phone: it climbs first */
    var part = clamp((f.x0 - f.x) / Math.max(f.x0, 1), 0, 1), aim = near ? f.y0 - H * (a < go ? .2 * a / go + .04 : .24 + .1 * clamp((a - go) / 2, 0, 1)) : f.y0 - 46 - H * .3 * Math.pow(part, .8); aim += Math.sin(t * 2.3 + f.p1) * 30 + Math.sin(t * 4.1 + f.p2) * 12;
    var vt = clamp((aim - f.y) * 1.9, -150, 120), beat = f.amp * Math.max(0, -Math.cos(f.ph)) * Math.PI, g = 640; f.vy += (g - beat * g * clamp(1 + (f.vy - vt) * .0062, .25, 1.95)) * dt; f.vy = clamp(f.vy, -230, 190);
    f.vx = glide(f.vx, dir * sp * (.86 + .34 * Math.sin(t * 1.7 + f.p2) + (f.gl > 0 ? .22 : 0)), 2.6, dt); f.x += f.vx * dt; f.y += f.vy * dt; f.size = f.s0 * (1 - .36 * clamp(a / 4.2, 0, 1));
    var hx = f.vx < -30 ? -1 : f.vx > 30 ? 1 : f.vx / 30, k = Math.min(1, 6 * dt), rise = clamp(-f.vy / 260, -.5, .8), F = unit([hx * .86, .3 + rise * .5, .2 + .2 * Math.sin(t * 1.9 + f.p1)]), roll = .22 * Math.sin(t * 3.3 + f.p2) + clamp(f.vx / 900, -.25, .25);
    f.f = unit([f.f[0] + (F[0] - f.f[0]) * k, f.f[1] + (F[1] - f.f[1]) * k, f.f[2] + (F[2] - f.f[2]) * k]); f.u = [glide(f.u[0], roll - f.f[0] * .3, 6, dt), glide(f.u[1], .76, 6, dt), glide(f.u[2], .62, 6, dt)];
  }
  function steer(f, dt) {
    if (f.wild) return wild(f, dt);
    var tx = f.tx - f.x, ty = f.ty - f.y, D = Math.hypot(tx, ty) || 1, near = f.land ? clamp(1 - D / 130, 0, 1) : 0;
    if (f.sit) { f.air = glide(f.air, 0, 5, dt); f.x = glide(f.x, f.tx, 16, dt); f.y = glide(f.y, f.ty, 16, dt); f.f = unit([glide(f.f[0], f.rest[0], 4, dt), glide(f.f[1], f.rest[1], 4, dt), glide(f.f[2], .2, 4, dt)]); f.u = [glide(f.u[0], 0, 4, dt), glide(f.u[1], .42, 4, dt), glide(f.u[2], .9, 4, dt)]; return; }
    f.air = glide(f.air, 1, 9, dt); f.age += dt;
    var sp = f.sp * (1 - .78 * near), wob = (1 - near) * .95, t = f.t, side = Math.sin(t * 3.1 + f.p1) * .7 + Math.sin(t * 5.3 + f.p2) * .5, lift = Math.sin(t * 2.3 + f.p2) * .6 + Math.sin(t * 6.1 + f.p1) * .35;
    var nx = tx / D, ny = ty / D, gx = (nx - ny * side * wob) * sp, gy = (ny + nx * side * wob - lift * wob * .5) * sp; f.vx = glide(f.vx, gx, 4.2 + near * 5, dt); f.vy = glide(f.vy, gy, 4.2 + near * 5, dt);
    f.x += f.vx * dt; f.y += f.vy * dt - Math.cos(f.ph) * f.size * .9 * f.amp * dt * (1 - near * .6); /* each beat lifts the body */
    if (f.grow) f.size = glide(f.size, f.grow, 2, dt);
    var v = Math.hypot(f.vx, f.vy) || 1, k = 5 * dt; f.f = unit([f.f[0] + (f.vx / v - f.f[0]) * k, f.f[1] + (-f.vy / v * .8 + .28 - f.f[1]) * k, f.f[2] + (.22 + .3 * Math.sin(t * 1.3 + f.p1) - f.f[2]) * k]); f.u = [glide(f.u[0], -f.f[0] * .25 + .25 * side * .5, 4, dt), glide(f.u[1], .74, 4, dt), glide(f.u[2], .66, 4, dt)];
    if (f.land && D < 7) { f.sit = true; f.mood = new Mood(rnd(68, 80)); if (f.onland) f.onland(); }
  }
  function tick(n) {
    if (!run) return; var dt = Math.min((n - last) / 1000, .04); last = n; x.setTransform(d, 0, 0, d, 0, 0);
    L.forEach(function (f) { if (f.box) x.clearRect(f.box[0], f.box[1], f.box[2], f.box[2]); });
    L = L.filter(function (f) { if (f.hold > 0) { f.hold -= dt; return true; } f.al = Math.min(1, f.al + dt * 6); steer(f, dt); var m = f.size * 1.6, gone = !f.land && f.age > .6 && (f.x < -m || f.x > innerWidth + m || f.y < -m || f.y > innerHeight + m); if (gone || f.age > 14 && !f.land) { if (f.gone) f.gone(); return false; } return true; });
    L.forEach(function (f) { if (f.hold > 0) return; f.draw(x, f.wings(dt), d); var w = f.size * 2.6 + 6; f.box = [f.x - w / 2, f.y - w / 2, w]; });
    if (!L.length) { run = false; cv.style.display = 'none'; return; } requestAnimationFrame(tick);
  }
  function go() { if (run) return; fit(); cv.style.display = 'block'; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); L.forEach(function (f) { f.box = null; }); run = true; last = performance.now(); requestAnimationFrame(tick); }
  function make(X, Y, size, sp) { var f = new Fly(size); f.x = X; f.y = Y; f.vx = f.vy = 0; f.air = 1; f.age = 0; f.hold = 0; f.al = 0; f.sp = sp; f.p1 = rnd(0, 9); f.p2 = rnd(0, 9); f.amp = 1; return f; }
  function away(f, up) { f.land = f.sit = false; f.grow = 0; var a = up === undefined ? rnd(0, TAU) : up; f.tx = f.x + Math.cos(a) * 3000; f.ty = f.y - Math.abs(Math.sin(a)) * 3000; f.age = Math.min(f.age, .5); }
  addEventListener('resize', function () { if (run) fit(); });
  this.list = function () { return L; };
  this.ready = function (cb, skin) { stage(cb, skin); };
  /* out of the book: from behind its edges, up and away. They only fly apart and are gone, none of them comes back to sit */
  /* on a narrow screen they start lower, fly slower and rather up than aside, or they are gone before they are seen */
  this.burst = function (r, n, size) {
    stage(function () {
      if (L.some(function (f) { return f.book; })) return;
      var wide = innerWidth > 760, slim = wide ? 0 : .1; for (var i = 0; i < n; i++) { var s = i % 2 ? 1 : -1, top = wide && R() < .45, f = make(top ? r.left + r.width * rnd(.2, .8) : r.left + r.width * (s > 0 ? rnd(.84, .95) - slim : rnd(.05, .16) + slim), top ? r.top + r.height * rnd(.04, .1) : r.top + r.height * (wide ? rnd(.2, .75) : rnd(.5, .9)), size * .45, rnd(150, 235) * (wide ? 1 : .62)); f.book = true; f.hold = i * rnd(.1, .2); away(f, Math.PI / 2 - s * rnd(.25, 1.25) * clamp(innerWidth / 1100, .2, 1)); f.grow = size * rnd(.8, 1.3); f.f = [s * .5, .8, .2]; L.push(f); }
      go();
    });
  };
  /* from its corner up and away to the left */
  this.takeoff = function (X, Y, from, cb) {
    stage(function () {
      if (from.lost) return;
      var f = make(X, Y, from.size, from.sp || 250); f.air = 0; f.al = 1; f.ang = from.ang; f.old = from.ang; f.f = from.f.slice(); f.u = from.u.slice(); f.ph = Math.PI / 2; if (from.wild) { f.wild = true; f.wt = 0; f.x0 = X; f.y0 = Y; f.s0 = from.size; f.mood = from.mood; f.mood.q = [[74, 90, .05], [14, 300, .15], [78, 240, .2], [6, 520, .11], [80, 420, .13], [84, 120, 3]]; f.mood.left = 0; } f.run = 1.3; f.hz = 6.4; f.vx = 30; f.vy = -70; f.tx = X + (from.way ? from.way[0] : -3000); f.ty = Y + (from.way ? from.way[1] : -1150); f.grow = from.grow || from.size * 1.25; f.skin = from.skin; L.push(f); go(); requestAnimationFrame(function () { requestAnimationFrame(cb); });
    }, from.skin);
  };
  /* to the resting pointer */
  var guest = null;
  this.visit = function (px, py, size) {
    stage(function () {
      if (self.cancel) return; var e = Math.floor(rnd(0, 3)), m = size * 1.3, f = guest = make(e === 0 ? -m : e === 1 ? innerWidth + m : rnd(0, innerWidth), e === 2 ? -m : rnd(0, innerHeight * .8), size, clamp(Math.hypot(innerWidth, innerHeight) * .28, 260, 480)); f.land = true; f.tx = px + 2; f.ty = py - size * .1; f.rest = [rnd(-.5, .5), .85]; L.push(f); go();
    });
  };
  this.leave = function () { if (!guest) return; var f = guest; guest = null; f.sp = 430; f.vy -= 90; away(f, rnd(.5, 2.6)); };
  this.guest = function () { return guest; };
};
})();
