/* The book without WebGL. It takes the place of the 3D one at once when the browser gives the page no 3D (the video card was restarted, or acceleration is off).
   The same methods as MiaBook, so the rest of the page does not notice the difference: a CSS box that sways and turns, and a flat spread to read. */
(function () {
'use strict';
var W = 6.2, H = 9.24, clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
window.MiaBookLite = function (o) {
  var d = document, slot = o.slot, box = d.createElement('div'), core = d.createElement('div'), read = d.createElement('div'), L = d.createElement('div'), R = d.createElement('div'), C1 = d.createElement('canvas'), C0 = d.createElement('canvas'), ink = d.createElement('div'), links = window.MiaChains && new window.MiaChains(null, null, W, H, 1.37, .11, true), em = 0, pages = {}, raf = 0, run = false, last = 0, t = 0;
  var st = this.state = { yaw: -1.6, pitch: -.05, vy: 0, drag: false, look: [0, 0], lk: [0, 0], idle: 1, open: false, pg: 0, side: 1, ready: false, lite: true, zm: false, pan: 0 };
  this.ok = true; this.maxPage = 3; var img = window.MiaKit.img, dead = false;
  box.className = 'lb'; box.setAttribute('aria-hidden', 'true'); box.appendChild(C0); box.appendChild(core); box.appendChild(C1); ink.className = 'ink'; box.appendChild(ink); read.className = 'lb-read'; read.setAttribute('aria-hidden', 'true'); L.className = 'l'; R.className = 'r'; read.appendChild(L); read.appendChild(R);
  /* the heavy chains are drawn on two plain canvases: one behind the book, one before it. The lettering of the cover lies over them */
  var T = { sy: 0, cy: 1, sp: 0, cp: 1, y: 0, w: 0, h: 0, k: 1 };
  function turn(v) { var X = v[0] * T.cy + v[2] * T.sy, Z = v[2] * T.cy - v[0] * T.sy, Q = -v[1]; return [X, Q * T.cp - Z * T.sp, Q * T.sp + Z * T.cp]; }
  function eye(p) { return turn([p[0] - W / 2, p[1], p[2]]); }
  function to(p) { var e = eye(p), s = 42 / (42 - e[2]) * em; return [T.w / 2 + e[0] * s, T.h / 2 + e[1] * s + T.y, s]; }
  function seen(p, n) { /* does the eye see this place, or does the book itself stand before it */
    var E = [W / 2 - 42 * T.cp * T.sy, -42 * T.sp, 42 * T.cp * T.cy], lo = [0, -H / 2, -.68], hi = [W, H / 2, .68], a = 0, b = 1, i;
    for (i = 0; i < 3; i++) { var q = p[i] + n[i] * .04, d = q - E[i], u = (lo[i] - E[i]) / (d || 1e-6), v = (hi[i] - E[i]) / (d || 1e-6); a = Math.max(a, Math.min(u, v)); b = Math.min(b, Math.max(u, v)); }
    return a >= b;
  }
  /* a side that is turned away is taken out: some video cards, just after a restart, painted the block of pages right over the cover */
  var side = {}; function sides() { var x = W / 2 - 42 * T.cp * T.sy, y = -42 * T.sp, z = 42 * T.cp * T.cy, v = { fr: z > .68, bk: z < -.68, sp: x < 0, pg: x > W, tp: y > H / 2, bt: y < -H / 2 }, k; for (k in v) if (side[k] && side[k].v !== v[k]) { side[k].v = v[k]; side[k].e.style.display = v[k] ? '' : 'none'; } }
  function steel() {
    T.sy = Math.sin(st.yaw); T.cy = Math.cos(st.yaw); T.sp = Math.sin(st.pitch); T.cp = Math.cos(st.pitch); T.y = o.reduce ? 0 : Math.sin(t * .9) * 5; sides();
    if (!links || !T.w) return; [[C0, true], [C1, false]].forEach(function (c) { var x = c[0].getContext('2d'); x.setTransform(T.k, 0, 0, T.k, 0, 0); x.clearRect(0, 0, T.w, T.h); links.draw2(x, { to: to, turn: turn, seen: seen, back: c[1], dim: 1 }); if (!c[1]) cold(x); });
  }
  /* the winter snow on the upper edge (js/winter.js gives its shape), drawn together with the chains: it turns with the book and hides behind it */
  var ice = null;
  function cold(x) {
    if (!ice || st.open) return; var g = ice, n = g.n, k = g.k, p = g.p, A = [], V = [], i, j;
    for (i = 0; i < n * k; i++) { var q = i * 6, v = [p[q], p[q + 1], p[q + 2]]; A.push(to(v)); V.push(eye(v)[2]); }
    var F = []; for (i = 0; i < n - 1; i++) for (j = 0; j < k - 1; j++) {
      var a = i * k + j, b = a + k, a0 = A[a], b0 = A[b], c0 = A[b + 1], d0 = A[a + 1], m = a * 6, N = [p[m + 3] + p[m + 9], p[m + 4] + p[m + 10], p[m + 5] + p[m + 11]], s = (c0[0] - a0[0]) * (d0[1] - b0[1]) - (c0[1] - a0[1]) * (d0[0] - b0[0]); if (s >= 0) continue;
      var u = b * 6 + 6; if (!seen([(p[m] + p[u]) / 2, (p[m + 1] + p[u + 1]) / 2, (p[m + 2] + p[u + 2]) / 2], [N[0] / 2, N[1] / 2, N[2] / 2])) continue; F.push([V[a] + V[b + 1], a0, b0, c0, d0, N]);
    }
    F.sort(function (a, b) { return a[0] - b[0]; }); x.lineWidth = .8; x.lineJoin = 'round';
    F.forEach(function (f) { var e = turn(f[5]), l = Math.hypot(e[0], e[1], e[2]) || 1, z = clamp(((-.43 * e[0] - .59 * e[1] + .68 * e[2]) / l + .5) / 1.3, 0, 1); z = z * z * (3 - 2 * z); x.strokeStyle = x.fillStyle = 'rgb(' + [94 + 148 * z, 110 + 136 * z, 145 + 110 * z].map(Math.round) + ')'; x.beginPath(); x.moveTo(f[1][0], f[1][1]); x.lineTo(f[2][0], f[2][1]); x.lineTo(f[3][0], f[3][1]); x.lineTo(f[4][0], f[4][1]); x.closePath(); x.fill(); x.stroke(); });
  }
  this.snow = function (g) { ice = g; if (o.reduce && st.ready) draw(); };
  function letters(front, over) { /* the lettering alone, cut out of the cover */
    var c = d.createElement('canvas'), w = c.width = 768, h = c.height = 1144, x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(over, 2269.5 / 4129 * over.naturalWidth, 0, 1859.1 / 4129 * over.naturalWidth, over.naturalHeight, 0, 0, w, h); /* the picture of letters holds the back, the spine and the front: only the front is needed */ var m = x.getImageData(0, 0, w, h).data; x.drawImage(front, 0, 0, w, h); var q = x.getImageData(0, 0, w, h), i;
    for (i = 0; i < m.length; i += 4) q.data[i + 3] = m[i]; x.putImageData(q, 0, 0); ink.appendChild(c);
  }
  function face(c, m) { var i = d.createElement('i'); i.className = c; if (m) i.appendChild(m); core.appendChild(i); side[c] = { e: i, v: true }; }
  function size() {
    var r = slot.getBoundingClientRect(); if (r.width) { em = Math.min(r.height / (H * 1.1), r.width / (W * 1.2)); box.style.fontSize = em + 'px'; T.w = r.width; T.h = r.height; T.k = window.MiaKit.dpr(2); [C0, C1].forEach(function (c) { c.width = Math.round(T.w * T.k); c.height = Math.round(T.h * T.k); }); }
    lay();
  }
  function lay() { /* the whole spread or one page for reading */
    var A = st.zm ? window.MiaKit.leaf(st.side) : window.MiaKit.spread();
    read.style.fontSize = A.s + 'px'; read.style.top = A.y + (st.zm ? clamp(st.pan, -A.over, A.over) : 0) + 'px'; read.classList.toggle('one', st.zm); read.classList.toggle('left', st.side < 0);
  }
  function draw() { ink.style.transform = core.style.transform = 'translateY(' + (o.reduce ? 0 : Math.sin(t * .9) * 5) + 'px) rotateX(' + st.pitch + 'rad) rotateY(' + st.yaw + 'rad)'; steel(); }
  function frame(now) {
    if (!run) return; var rest = st.idle === 1 && !st.vy && Math.abs(st.look[0] - st.lk[0]) + Math.abs(st.look[1] - st.lk[1]) < .01 && (!links || links.calm()); if (now - last < (st.drag ? 0 : Math.max(window.MiaKit.gap('book'), rest ? 28 : 0))) { raf = window.MiaKit.raf(frame); return; } if (st.drag || Math.abs(st.vy) > .25) window.MiaKit.hot(); var dt = clamp((now - last) / 1000, 0, .05), P = Math.PI * 2; last = now; t += dt;
    st.lk[0] += (st.look[0] - st.lk[0]) * Math.min(1, dt * 3); st.lk[1] += (st.look[1] - st.lk[1]) * Math.min(1, dt * 3);
    if (!st.drag) {
      var base = .5 + .12 * Math.sin(t * .55) + st.lk[0] * .14;
      if (Math.abs(st.vy) > .25) { st.yaw += st.vy * dt; st.vy *= Math.exp(-1.7 * dt); st.idle = 0; } else { st.vy = 0; st.idle = Math.min(1, st.idle + dt * .55); var near = base + P * Math.round((st.yaw - base) / P); st.yaw = near + (st.yaw - near) * Math.exp(-1.9 * st.idle * dt); }
      st.pitch += (-.05 - .03 * Math.sin(t * .43 + 1) + st.lk[1] * .06 - st.pitch) * Math.min(1, dt * 2.2);
    }
    if (links) links.step(dt, st.yaw, -st.pitch); draw(); raf = window.MiaKit.raf(frame);
  }
  function put(el, c, turn) { if (!c || el.firstChild === c) return; el.textContent = ''; el.appendChild(c); if (!o.reduce && st.open && el.animate) el.animate(turn ? [{ transform: 'perspective(1800px) rotateY(' + (el === L ? 80 : -80) + 'deg)', opacity: .2 }, { transform: 'perspective(1800px) rotateY(0deg)', opacity: 1 }] : [{ opacity: .2 }, { opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.2,.7,.2,1)' }); }
  function spread(fwd) { put(L, st.pg ? pages['b' + (st.pg - 1)] : pages.end, fwd); put(R, pages['f' + st.pg], !fwd); }
  this.load = function (a) { return Promise.all([img(a.cover), img(a.spine), img(a.back), img(a.over)]).then(function (m) { if (dead) return; letters(m[0], m[3]); m = m.map(function (i) { return i.cloneNode(); }); face('fr', m[0]); face('sp', m[1]); face('bk', m[2]); face('pg'); face('tp'); face('bt'); slot.insertBefore(box, slot.firstChild); d.body.appendChild(read); st.ready = true; if (o.reduce) st.yaw = .5; size(); draw(); window.MiaKit.raf(function () { box.classList.add('on'); }); }); };
  this.tune = this.resize = function () { size(); if (st.ready) draw(); };
  this.end = function () { dead = true; run = false; window.MiaKit.caf(raf); box.classList.remove('on'); read.remove(); setTimeout(function () { box.remove(); }, 700); };
  this.pages = function (list) { list.forEach(function (x) { pages[x.key] = x.canvas; }); spread(true); };
  this.hasPages = function () { return !!pages.f0; };
  this.top = function () { if (st.open || !st.ready || !T.w || dead) return null; return [[0, -.68], [W, -.68], [W, .68], [0, .68]].map(function (v) { var p = to([v[0], H / 2, v[1]]); return [p[0], p[1]]; }); };
  this.loose = function () { return Math.abs(st.vy) > 1.6; };
  this.look = function (x, y) { st.look = [x, y]; };
  this.dragStart = function () { st.drag = true; st.vy = 0; };
  this.drag = function (dx, dy, dt) { var k = .0095; st.yaw += dx * k; st.pitch = clamp(st.pitch - dy * .005, -.6, .5); st.vy += (clamp(dx * k / Math.max(dt, .008), -9, 9) - st.vy) * .4; st.idle = 0; if (o.reduce) draw(); };
  this.dragEnd = function () { st.drag = false; if (o.reduce) st.vy = 0; };
  this.openBook = function () { st.open = true; st.pg = 0; st.zm = false; spread(true); size(); read.classList.add('on'); box.classList.remove('on'); };
  this.closeBook = function () { st.open = false; st.side = 1; st.zm = false; read.classList.remove('on'); setTimeout(function () { box.classList.add('on'); }, 350); };
  this.go = function (n) { var f = n >= st.pg; st.pg = n; spread(f); };
  this.side = function (s) { st.side = s; lay(); };
  this.zoom = function (v) { v = !!v; if (v === st.zm) return; st.zm = v; lay(); if (!o.reduce && read.animate) read.animate([{ opacity: .25 }, { opacity: 1 }], { duration: 320 }); };
  this.pan = function (v) { st.pan = v; lay(); };
  this.pause = function (p) { if (o.reduce || !st.ready) return; if (p || st.open) { run = false; window.MiaKit.caf(raf); } else if (!run) { run = true; last = performance.now(); raf = window.MiaKit.raf(frame); } };
};
})();
