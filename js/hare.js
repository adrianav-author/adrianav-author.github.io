/* The hare with the measure: every theme has an effect of its own.
   Two small canvases: one under the gloss of the mask (stains, hearts, words, the black ink), one above it (rain, blindfold, cracks, tears).
   The little pictures it is made of live in ordinary memory (willReadFrequently), so a restart of the video card does not wipe them.
   All sizes are in units of the picture, 480 x 686. It is drawn only while something moves and is on the screen. */
(function () {
'use strict';
var W = 480, H = 686, PI2 = Math.PI * 2;
window.MiaHare = function (box, o) {
  var jar = box.querySelector('.jar'), pic = jar.querySelector('img'), lo = document.createElement('canvas'), hi = document.createElement('canvas'), a = lo.getContext('2d'), b = hi.getContext('2d');
  if (!a || !b) return; lo.className = 'fx-lo'; hi.className = 'fx-hi'; jar.insertBefore(lo, pic); box.appendChild(hi);
  var M = { l: 40, t: 96, r: 48, b: 60 }, s = 1, E = [0, 0, 0, 0, 0, 0], on = -1, level = 0, raf = 0, last = 0, T = 0, seen = false, map = null, R = seed(7), band = new Image();
  function seed(n) { return function () { n = (n * 16807) % 2147483647; return n / 2147483647; }; }
  function inside(x, y) { if (x < 0 || y < 0 || x >= W || y >= H) return false; if (!map) return Math.abs(x - 240) < 170 && y > 380; return map[((y / 4 | 0) * 120 + (x / 4 | 0)) * 4 + 3] > 120; }
  function outline() { try { var c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = 120; c.height = 172; x.drawImage(pic, 0, 0, 120, 171.5); map = x.getImageData(0, 0, 120, 172).data; } catch (e) { map = null; } }
  function spot() { for (var i = 0; i < 60; i++) { var x = R() * W, y = R() * H; if (inside(x, y)) return [x, y]; } return [240, 480]; }
  function fit() {
    var w = jar.clientWidth, d = window.MiaKit.dpr(o.small ? 2 : 2.5); if (!w) return false; s = w / W;
    var q = Math.round(w * d), p = Math.round(w * H / W * d); if (lo.width !== q || lo.height !== p) { lo.width = q; lo.height = p; hi.width = Math.round((W + M.l + M.r) * s * d); hi.height = Math.round((H + M.t + M.b) * s * d); }
    hi.style.cssText = 'left:' + (jar.offsetLeft - M.l * s) + 'px;top:' + (jar.offsetTop - M.t * s) + 'px;width:' + (W + M.l + M.r) * s + 'px;height:' + (H + M.t + M.b) * s + 'px;transform-origin:' + (M.l + W / 2) * s + 'px ' + (M.t + H / 2) * s + 'px';
    a.setTransform(s * d, 0, 0, s * d, 0, 0); b.setTransform(s * d, 0, 0, s * d, M.l * s * d, M.t * s * d); return true;
  }
  function soft(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }

  /* 1. the black lacquer comes back in large stains */
  var stains = [], blot = null;
  function makeStains() {
    blot = []; for (var n = 0; n < 3; n++) { var c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = c.height = 200; x.fillStyle = '#140609'; x.shadowColor = '#140609'; x.shadowBlur = 9; x.beginPath(); for (var i = 0, m = 9 + n * 2; i < m; i++) { var t = i / m * PI2, r = 42 + R() * 26; x.moveTo(100, 100); x.arc(100 + Math.cos(t) * r * .62, 100 + Math.sin(t) * r * .62, 24 + R() * 20, 0, PI2); } x.fill(); for (i = 0; i < 7; i++) { t = R() * PI2; x.beginPath(); x.arc(100 + Math.cos(t) * 88, 100 + Math.sin(t) * 88, 2 + R() * 5, 0, PI2); x.fill(); } blot.push(c); }
    [[70, 90, 92], [118, 262, 96], [55, 215, 66], [418, 120, 90], [352, 282, 92], [440, 236, 56], [150, 452, 108], [300, 420, 84], [352, 520, 104], [226, 610, 92], [90, 590, 62], [398, 640, 58], [30, 20, 40], [452, 30, 42]].forEach(function (q, i) { stains.push({ x: q[0], y: q[1], r: q[2] * 1.18, k: i % 3, t: R() * PI2, d: R() * .55 }); });
  }
  function drawStains(e) { stains.forEach(function (q) { var g = soft((e * 1.55 - q.d)); if (g <= 0) return; var r = q.r * (.25 + .75 * g) * (1 + .035 * Math.sin(T * .8 + q.t)); a.save(); a.globalAlpha = Math.min(1, g * 1.6); a.translate(q.x, q.y); a.rotate(q.t + Math.sin(T * .22 + q.t) * .12); a.drawImage(blot[q.k], -r, -r, r * 2, r * 2); a.restore(); }); }

  /* ... and rain falls on it */
  var drops = [], bead = null, next = 0;
  function makeBead() {
    bead = document.createElement('canvas'); bead.width = 48; bead.height = 60; var x = bead.getContext('2d', { willReadFrequently: true }), g = x.createRadialGradient(24, 24, 3, 24, 32, 26); g.addColorStop(0, 'rgba(30,20,24,.5)'); g.addColorStop(.7, 'rgba(120,105,112,.42)'); g.addColorStop(.93, 'rgba(240,232,236,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.beginPath(); x.ellipse(24, 31, 20, 25, 0, 0, PI2); x.fill(); x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.ellipse(17, 19, 4, 6.5, .45, 0, PI2); x.fill(); x.strokeStyle = 'rgba(255,255,255,.65)'; x.lineWidth = 2.4; x.beginPath(); x.ellipse(24, 32, 15, 19, 0, .5, 2.2); x.stroke();
  }
  function rain(dt, e) {
    next -= dt; if (next < 0 && e > .25 && drops.length < window.MiaKit.few(o.small ? 20 : 34)) { next = .05 + R() * .12; var p = spot(); drops.push({ x: p[0], y: -90 - R() * 40, ty: p[1], m: 0, r: 5 + R() * R() * 7, v: 0, p: [], a: 1, w: R() * 9, hold: R() * .7 }); }
    drops = drops.filter(function (q) {
      if (q.m === 0) { q.y += 1050 * dt; if (q.y >= q.ty) { q.y = q.ty; q.m = 1; q.s = 0; q.p = [[q.x, q.y]]; } return true; }
      q.s += dt;
      if (q.m === 1) {
        if (q.s < q.hold) return true; q.w -= dt; if (q.w < 0 || !q.go) { q.w = .25 + R() * .7; q.go = R() < .22 ? 6 : 40 + R() * 46 * q.r / 3; }
        q.v += (q.go - q.v) * Math.min(1, dt * 5); q.y += q.v * dt; q.x += Math.sin(q.y * .07 + q.ty) * q.v * dt * .16; q.r = Math.max(2, q.r - q.v * dt * .006);
        var l = q.p[q.p.length - 1]; if (q.y - l[1] > 7) { q.p.push([q.x, q.y]); if (q.p.length > 34) q.p.shift(); } if (!inside(q.x, q.y + 2)) { q.m = 2; q.v = Math.max(q.v, 30); } return true;
      }
      q.v += 900 * dt; q.y += q.v * dt; q.a -= dt * 1.9; return q.a > 0;
    });
  }
  function drawRain(e) {
    b.lineCap = 'round';
    drops.forEach(function (q) {
      if (q.m === 0) { b.strokeStyle = 'rgba(232,238,246,' + .72 * e + ')'; b.lineWidth = 2.2; b.beginPath(); b.moveTo(q.x, Math.max(q.y - 34, -92)); b.lineTo(q.x, Math.max(q.y, -92)); b.stroke(); return; }
      if (q.p.length > 1) { var n = q.p.length; for (var i = 1; i < n; i++) { b.strokeStyle = 'rgba(236,230,236,' + .34 * i / n * q.a * e + ')'; b.lineWidth = q.r * (.5 + .6 * i / n); b.beginPath(); b.moveTo(q.p[i - 1][0], q.p[i - 1][1]); b.lineTo(q.p[i][0], q.p[i][1]); b.stroke(); } }
      if (q.m === 1 && q.s < .26) { var k = q.s / .26; b.fillStyle = 'rgba(240,240,246,' + (1 - k) * .8 * e + ')'; for (i = -1; i < 3; i++) { b.beginPath(); b.arc(q.x + (i - .5) * 15 * k, q.ty - Math.sin(k * 2.6) * (10 + i * 3), 1.3, 0, PI2); b.fill(); } }
      b.globalAlpha = Math.max(0, q.a) * e; var h = q.r * (1.25 + Math.min(.7, q.v / 160)); b.drawImage(bead, q.x - q.r, q.y - h, q.r * 2, h * 2); b.globalAlpha = 1;
    });
  }

  /* 2. a satin blindfold slides down over the eyes */
  function drawBand(e) { if (!band.complete || !band.naturalWidth) return; var k = soft(e); b.save(); b.globalAlpha = Math.min(1, e * 1.7); b.translate(240, 620); b.rotate((1 - k) * -.07); b.drawImage(band, 46 - 240, 536 - 620 - (1 - k) * 74, 442, 160); b.restore(); }

  /* 3. hearts: the whole red part is full of them at once */
  var hearts = [], puff = [];
  function makeHearts() {
    var p = new Path2D('M0 9C-16 -2 -10 -13 -4 -12C-1.500 -11.700 0 -9 0 -8C0 -9 1.500 -11.700 4 -12C10 -13 16 -2 0 9Z');
    [['#ffc2da', '#ff6ea6'], ['#ffe0ec', '#ff97c0'], ['#ff9cc4', '#f0397f']].forEach(function (k) { var c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), g = x.createLinearGradient(0, -13, 0, 9); c.width = c.height = 104; g.addColorStop(0, k[0]); g.addColorStop(1, k[1]); x.translate(52, 58); x.scale(3.9, 3.9); x.shadowColor = 'rgba(120,0,40,.55)'; x.shadowBlur = 5; x.fillStyle = g; x.fill(p); x.shadowBlur = 0; x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.ellipse(-5.2, -7.4, 2, 1.2, -.7, 0, PI2); x.fill(); puff.push(c); });
    for (var y = 0; y < 11; y++) for (var i = 0; i < 7; i++) { var z = R(); hearts.push({ x: (i + .5 + (y % 2) * .5 + (R() - .5) * .8) * W / 7, y: (y + R() * .7) * H / 11, z: z < .14 ? 25 + R() * 9 : z < .5 ? 16 + R() * 6 : 8 + R() * 6, v: 6 + R() * 11, t: R() * PI2, r: (R() - .5) * .8, k: R() * 3 | 0 }); }
    hearts.sort(function (p, q) { return p.z - q.z; });
  }
  function drawHearts(e, dt, c, al) { var top = H * (1 - level / 100); hearts.forEach(function (q) { if (dt) q.y -= q.v * dt; if (q.y < -24) q.y += H + 40; var k = Math.min(1, (q.y - q.z * .6 - top) / 14); if (k <= 0) return; var z = q.z * (1 + .07 * Math.sin(T * 2.1 + q.t)) * (.6 + .4 * e); c.save(); c.globalAlpha = e * k * al; c.translate(q.x + Math.sin(T * .6 + q.t) * 6, q.y); c.rotate(q.r + Math.sin(T * .8 + q.t) * .1); c.drawImage(puff[q.k], -z * 1.3, -z * 1.3, z * 2.6, z * 2.6); c.restore(); }); }

  /* 4. two natures in one mask: the red and the black pour into each other in the middle and never come to rest */
  var ink = null, inkX = null, inkD = null, IW = 120, IH = 172, flow = 0;
  function makeInk() { ink = document.createElement('canvas'); ink.width = IW; ink.height = IH; inkX = ink.getContext('2d', { willReadFrequently: true }); inkD = inkX.createImageData(IW, IH); }
  function drawFaces(e, dt) {
    flow += dt; var t = flow, D = inkD.data, n = 0, sway = .085 * Math.sin(t * .62), tilt = .34 * Math.sin(t * .41 + .8), B = [[.16, .62, .075, .9, 0], [-.15, .7, .07, .74, 2.1], [.1, .86, .06, 1.05, 4], [-.12, .5, .055, .83, 5.2]];
    var P = B.map(function (b, i) { var k = Math.sin(t * b[3] + b[4]); return [-sway - tilt * (b[1] - .72) + b[0] * k * .85, b[1] + .05 * Math.cos(t * b[3] * .8 + b[4]), b[2] * (.75 + .25 * Math.sin(t * 1.3 + i)), i % 2 ? 1 : -1]; });
    for (var y = 0; y < IH; y++) { var w = y / IH, w7 = Math.sin(w * 8 + t * .95), w13 = Math.sin(w * 17 - t * 1.5);
      for (var x = 0; x < IW; x++, n += 4) {
        var u = x / IW - .5, c = 1 / (1 + u * u * 26), q = u + sway + tilt * (w - .72) + c * (.1 * w7 + .052 * w13 + .055 * Math.sin(w * 11 + u * 15 + t * 1.15) + .042 * Math.sin(u * 23 - w * 9 - t * .8));
        for (var i = 0; i < 4; i++) { var p = P[i], a1 = u - p[0], b1 = (w - p[1]) * 1.43, r2 = a1 * a1 + b1 * b1; if (r2 < p[2] * p[2] * 5) q += p[3] * .23 * Math.exp(-r2 / (p[2] * p[2])); } /* tongues that swell over to the other side and sink back */
        var k = (q + .012) / .03; k = k < 0 ? 0 : k > 1 ? 1 : k; k = k * k * (3 - 2 * k); var g = Math.max(0, 1 - Math.abs(q + .012) / .022);
        D[n] = 12 + 190 * g * (1 - k); D[n + 1] = 3 + 26 * g * (1 - k); D[n + 2] = 5 + 30 * g * (1 - k); D[n + 3] = 255 * Math.max(k, g * .55);
      } }
    inkX.putImageData(inkD, 0, 0);
    a.save(); a.globalAlpha = e; a.imageSmoothingQuality = 'high'; a.drawImage(ink, 0, 0, W, H); a.restore();
  }

  /* ... and a little blood drips from under it: a drop swells below the lowest edge, hangs on a neck, falls and melts in the air long before the number. Not a trace on the face itself */
  var gore = [], clot = null, due = .4, FALL = 22, rim = [];
  function makeClot() {
    clot = document.createElement('canvas'); clot.width = 72; clot.height = 104; var x = clot.getContext('2d', { willReadFrequently: true }), g = x.createRadialGradient(28, 58, 3, 36, 66, 34), p = new Path2D('M36 2C40 26 63 46 63 69A27 27 0 0 1 9 69C9 46 32 26 36 2Z');
    g.addColorStop(0, '#f0323a'); g.addColorStop(.45, '#b3060f'); g.addColorStop(1, '#5a0007'); x.fillStyle = g; x.fill(p); x.strokeStyle = 'rgba(255,120,120,.5)'; x.lineWidth = 2; x.beginPath(); x.arc(36, 69, 21, .3, 1.5); x.stroke();
    x.fillStyle = 'rgba(255,238,236,.92)'; x.beginPath(); x.ellipse(25, 60, 4, 8.5, .35, 0, PI2); x.fill();
    for (var i = 60; i <= 420; i += 6) { var y = edge(i); if (y > 560) rim.push([i, y]); }
  }
  function edge(x) { for (var y = H - 2; y > 420; y -= 2) if (inside(x, y)) return y + 1; return 0; }
  function bleed(dt, e) {
    due -= dt; if (due < 0 && e > .5 && gore.length < window.MiaKit.few(6)) {
      due = .22 + R() * .6; var x = 96 + R() * 288, y = edge(x); if (!y || gore.some(function (q) { return Math.abs(q.x - x) < 34; })) due = .08;
      else gore.push({ x: x, e: y, y: y, m: 0, s: 0, r: 7.6 + R() * 2.6, v: 0, hang: 1.1 + R() * 1.1, a: 1 });
    }
    gore = gore.filter(function (q) {
      q.s += dt; if (q.m === 0) { if (q.s > q.hang) { q.m = 1; q.s = 0; q.v = 5; } return true; }
      q.v += 95 * dt; q.y += q.v * dt; q.a = 1 - (q.y - q.e) / FALL; return q.a > 0;
    });
  }
  function drawBlood(e) {
    if (rim.length < 2) return; b.save(); b.beginPath(); b.moveTo(rim[0][0] - 30, rim[0][1]); rim.forEach(function (p) { b.lineTo(p[0], p[1]); }); var z = rim[rim.length - 1]; b.lineTo(z[0] + 30, z[1]); b.lineTo(z[0] + 30, H + M.b); b.lineTo(rim[0][0] - 30, H + M.b); b.clip();
    gore.forEach(function (q) {
      if (q.m === 0) { /* it swells out from under the edge */
        var k = soft(q.s / q.hang), r = q.r * (.35 + .65 * k), h = r * (1.5 + 1.5 * k); b.globalAlpha = e * Math.min(1, q.s * 3); b.drawImage(clot, q.x - r, q.e - h * (1 - .92 * k), r * 2, h);
        b.fillStyle = '#7d040c'; b.beginPath(); b.ellipse(q.x, q.e - 1, q.r * 1.5 * Math.min(1, q.s * 2), 2.2, 0, 0, PI2); b.fill(); return;
      }
      var f = Math.min(1, q.s / .25), n = Math.max(0, 1 - q.s / .5); if (n) { b.globalAlpha = e * n; b.fillStyle = '#7d040c'; b.beginPath(); b.ellipse(q.x, q.e - 1, q.r * 1.5, 2.2 + n, 0, 0, PI2); b.fill(); }
      var r2 = q.r * (.72 + .28 * q.a), h2 = r2 * (3 - .5 * f); b.globalAlpha = e * soft(q.a * 1.5); b.drawImage(clot, q.x - r2, q.y - h2 * .08, r2 * 2, h2);
    });
    b.globalAlpha = 1; b.restore();
  }

  /* 5. cracks run from a few blows */
  var cracks = [];
  function makeCracks() {
    function run(x, y, t, len, w, at, deep) {
      var p = [[x, y]], l = 0; while (l < len) { var st = 7 + R() * 13; t += (R() - .5) * .95; x += Math.cos(t) * st; y += Math.sin(t) * st; if (!inside(x, y)) break; l += st; p.push([x, y]); if (deep && R() < .2 && l > 16) run(x, y, t + (R() < .5 ? -1 : 1) * (.55 + R() * .6), len * (.25 + R() * .3), w * .6, at + l, deep - 1); }
      if (p.length > 1) cracks.push({ p: p, w: w, at: at });
    }
    [[150, 470, 7, 130], [352, 556, 7, 105], [92, 196, 5, 95], [398, 250, 5, 105], [262, 390, 4, 70]].forEach(function (q, n) { var t0 = R() * PI2; for (var i = 0; i < q[2]; i++) run(q[0], q[1], t0 + i / q[2] * PI2 + (R() - .5) * .5, q[3] * (.55 + R() * .8), 3.6, n * 26, 2); });
  }
  function drawCracks(e) {
    var far = e * 330; b.lineCap = b.lineJoin = 'round';
    [['rgba(255,176,170,' + .5 * Math.min(1, e * 2) + ')', .9, 1.3], ['rgba(10,2,4,' + Math.min(1, e * 3) + ')', 1, 0]].forEach(function (z) {
      b.strokeStyle = z[0]; cracks.forEach(function (c) { var l = c.at, p = c.p; for (var i = 1; i < p.length; i++) { var st = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]), k = Math.min(1, (far - l) / st); if (k <= 0) return; b.lineWidth = z[2] ? z[1] : Math.max(.7, c.w * (1 - i / p.length * .8)); b.beginPath(); b.moveTo(p[i - 1][0] + z[2], p[i - 1][1] + z[2]); b.lineTo(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k + z[2], p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k + z[2]); b.stroke(); l += st; } });
    });
  }

  /* ... and the mask weeps: a tear swells at the slit of the eye and creeps down the cheek */
  var tears = [], tear = null, soon = [.25, .9], RIM = [[[112, 612], [124, 626], [140, 635], [158, 638], [176, 636], [188, 631]], [[290, 629], [304, 634], [322, 635], [338, 632], [352, 626], [362, 614]]];
  function makeTear() {
    tear = document.createElement('canvas'); tear.width = 72; tear.height = 104; var x = tear.getContext('2d', { willReadFrequently: true }), g = x.createRadialGradient(30, 56, 4, 36, 66, 36), p = new Path2D('M36 14C43 30 64 46 64 68A28 28 0 0 1 8 68C8 46 29 30 36 14Z');
    g.addColorStop(0, 'rgba(255,214,214,.22)'); g.addColorStop(.62, 'rgba(255,205,208,.4)'); g.addColorStop(1, 'rgba(255,246,248,.95)'); x.shadowColor = 'rgba(40,0,6,.9)'; x.shadowBlur = 5; x.fillStyle = g; x.fill(p); x.shadowBlur = 0; x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 1.6; x.stroke(p);
    x.fillStyle = '#fff'; x.beginPath(); x.ellipse(24, 56, 4.6, 9, .35, 0, PI2); x.fill(); x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.arc(36, 68, 20, .35, 1.5); x.stroke();
  }
  function weep(dt, e) {
    for (var n = 0; n < 2; n++) { soon[n] -= dt; if (soon[n] < 0 && e > .15 && tears.filter(function (q) { return q.n === n; }).length < 3) { soon[n] = 1.1 + R() * 2.3; var k = R() * 4.6, i = k | 0, A = RIM[n][i], B = RIM[n][Math.min(5, i + 1)]; k -= i; var x = A[0] + (B[0] - A[0]) * k, y = A[1] + (B[1] - A[1]) * k; if (tears.some(function (q) { return q.m < 2 && Math.abs(q.x - x) < 24; })) { soon[n] = .2; continue; } tears.push({ n: n, x: x, y: y + 1, y0: y, x0: x, m: 0, s: 0, r: 1, R: 10.5 + R() * 5, v: 0, go: 0, w: 0, a: 1, grow: .9 + R() * .9 }); } }
    tears = tears.filter(function (q) {
      q.s += dt;
      if (q.m === 0) { var g = Math.min(1, q.s / q.grow); q.r = 1.5 + (q.R - 1.5) * g; q.y = q.y0 + q.r * .75; if (g === 1) { q.m = 1; q.s = 0; } return true; }
      if (q.m === 1) { q.w -= dt; if (q.w < 0) { q.w = .3 + R() * .8; q.go = R() < .3 ? 3 : 11 + R() * 22; } q.v += (q.go - q.v) * Math.min(1, dt * 4); q.y += q.v * dt; q.x = q.x0 + Math.sin((q.y - q.y0) * .11 + q.x0) * 2.4; if (!inside(q.x, q.y + 5)) { q.m = 2; q.s = 0; q.hang = .5 + R() * .8; } return q.y < H + 20; }
      if (q.m === 2) { q.r = q.R * (1 + .12 * Math.min(1, q.s / q.hang)); if (q.s > q.hang) { q.m = 3; q.v = 20; q.end = q.y; } return true; }
      q.v += 520 * dt; q.y += q.v * dt; q.a -= dt * 2.1; return q.a > 0;
    });
  }
  function drawTears(e) {
    b.save(); b.lineCap = b.lineJoin = 'round';
    RIM.forEach(function (r, n) { b.strokeStyle = 'rgba(255,232,232,' + (.42 + .2 * Math.sin(T * 1.7 + n)) * e + ')'; b.lineWidth = 3.6; b.beginPath(); r.forEach(function (p, i) { b[i ? 'lineTo' : 'moveTo'](p[0], p[1] + 1.5); }); b.stroke(); }); /* wet lids */
    tears.forEach(function (q) { var y = q.m === 3 ? q.end : q.y; if (q.m) { [['rgba(70,0,8,' + .35 * q.a * e + ')', q.r * .95], ['rgba(255,214,214,' + .34 * q.a * e + ')', q.r * .5]].forEach(function (k) { b.strokeStyle = k[0]; b.lineWidth = k[1]; b.beginPath(); b.moveTo(q.x0, q.y0 + 2); for (var i = q.y0 + 6; i < y; i += 5) b.lineTo(q.x0 + Math.sin((i - q.y0) * .11 + q.x0) * 2.4, i); b.stroke(); }); }
      b.globalAlpha = Math.max(0, q.a) * e; var h = q.r * (q.m === 0 ? 2.1 : 2.7 + Math.min(.6, q.v / 90)); b.drawImage(tear, q.x - q.r, q.y - h * .64, q.r * 2, h); b.globalAlpha = 1; });
    b.restore();
  }

  /* 6. the censor's words */
  var words = [];
  function makeWords() {
    var W3 = ['CENSORED', 'TABU', 'ТАБУ', 'CENSORED', 'ТАБУ', 'CENSORED', 'TABU'], used = [];
    for (var i = 0; i < 1500 && words.length < 95; i++) { var p = spot(), f = 11 + R() * R() * 13, w = W3[words.length % 7], r = (R() - .5) * (R() < .3 ? 2.6 : .9), hw = f * w.length * .33, c = Math.cos(r) * hw, q = Math.sin(r) * hw; if (!inside(p[0] - c * .8, p[1] - q * .8) || !inside(p[0] + c * .8, p[1] + q * .8)) continue; var hit = used.some(function (u) { return Math.abs(u[0] - p[0]) < (u[2] + Math.abs(c) + f * .3) * .82 && Math.abs(u[1] - p[1]) < (u[3] + Math.abs(q) + f * .5) * .82; }); if (hit) continue; used.push([p[0], p[1], Math.abs(c), Math.abs(q) + f * .4]); words.push({ x: p[0], y: p[1], f: f, w: w, r: r, d: R(), bar: R() < .22, hw: hw }); }
  }
  function drawWords(e, a, al) { var top = H * (1 - level / 100); a.textAlign = 'center'; a.textBaseline = 'middle'; words.forEach(function (q) { var k = Math.min(1, (e * 1.5 - q.d * .9) * 3.2); if (k <= 0 || q.y < top + 6) return; a.save(); a.globalAlpha = k * al; a.translate(q.x, q.y); a.rotate(q.r); a.scale(1 + (1 - k) * .5, 1 + (1 - k) * .5); a.font = '700 ' + q.f + 'px Arial,Helvetica,sans-serif'; a.fillStyle = '#0c0203'; if (q.bar) { a.fillRect(-q.hw - q.f * .25, -q.f * .62, q.hw * 2 + q.f * .5, q.f * 1.2); a.fillStyle = '#d3131f'; } a.fillText(q.w, 0, q.f * .05, q.hw * 2); a.restore(); }); }

  var ready = false;
  function prepare() { if (ready) return true; if (!pic.complete || !pic.naturalWidth) { pic.addEventListener('load', function () { kick(); }, { once: true }); return false; } outline(); makeStains(); makeBead(); makeHearts(); makeInk(); makeClot(); makeTear(); makeCracks(); makeWords(); band.onload = kick; band.src = o.band; ready = true; return true; }
  function paint(dt) {
    a.clearRect(0, 0, W, H); b.clearRect(-M.l, -M.t, W + M.l + M.r, H + M.t + M.b);
    if (E[0] > .002) drawStains(E[0]); if (E[3] > .002) { drawFaces(soft(E[3]), dt); drawBlood(soft(E[3])); } if (E[2] > .002) { drawHearts(E[2], dt, a, .66); } if (E[5] > .002) { drawWords(E[5], a, .95); drawWords(E[5], b, .5); }
    if (E[4] > .002) { drawCracks(soft(E[4])); drawTears(Math.min(1, E[4] * 2)); } if (E[0] > .002) drawRain(Math.min(1, E[0] * 1.4)); if (E[1] > .002) drawBand(E[1]);
  }
  function frame(t) {
    raf = 0; if (!seen) return; var dt = (t - last) / 1000; if ((o.small || window.MiaKit.level < 2) && dt < .028) { raf = requestAnimationFrame(frame); return; } dt = Math.min(Math.max(dt, 0), .05); last = t; T += dt;
    var busy = false; for (var i = 0; i < 6; i++) { var to = i === on ? 1 : 0; if (E[i] !== to) { E[i] = to ? Math.min(1, E[i] + dt / [1.5, .8, .12, .45, 1, 1.5][i]) : Math.max(0, E[i] - dt / .42); busy = true; } }
    if (E[0] > 0) rain(dt, on === 0 ? E[0] : 0); else drops.length = 0;
    if (E[3] > 0) bleed(dt, on === 3 ? E[3] : 0); else { gore.length = 0; due = .4; }
    if (E[4] > 0) weep(dt, on === 4 ? E[4] : 0); else { tears.length = 0; soon = [.25, .9]; }
    paint(dt); if (busy || E[0] > 0 || E[2] > 0 || E[3] > 0 || E[4] > 0) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!seen || !prepare() || !fit()) return; if (o.reduce) { E = E.map(function (x, i) { return i === on ? 1 : 0; }); drops.length = 0; if (on === 0) for (var i = 0; i < 260; i++) rain(.016, 1); tears.length = 0; if (on === 4) for (i = 0; i < 260; i++) weep(.016, 1); gore.length = 0; if (on === 3) for (i = 0; i < 200; i++) bleed(.016, 1); paint(0); return; } if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  /* everything is made and painted once beforehand, so the first theme never stumbles */
  this.warm = function () { if (seen || !prepare() || !fit()) return; var was = E; for (var i = 0; i < 6; i++) { E = [0, 0, 0, 0, 0, 0]; E[i] = 1; if (i === 0) rain(.016, 1); if (i === 4) weep(.016, 1); paint(0); } E = was; drops.length = tears.length = 0; paint(0); };
  this.again = function () { if (seen && fit()) paint(0); };
  this.set = function (i) { on = i; kick(); };
  this.level = function (v) { level = v; if (E[5] || E[2] || E[3] || o.reduce) kick(); };
  this.show = function (v) { seen = v; if (v) kick(); else { cancelAnimationFrame(raf); raf = 0; } };
  addEventListener('resize', function () { if (seen && ready) kick(); });
};
})();
