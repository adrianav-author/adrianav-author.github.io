/* A thin vine with roses for the switch of editions. It runs along the edges of the buttons, never over the letters:
   from the button that was chosen to the new one, and stays around it. One small canvas, drawn only while it grows. */
(function () {
'use strict';
var PAD = 24, SL = Math.tan(16 * Math.PI / 180) / 2;
window.MiaVine = function (row, url, reduce) {
  var cv = document.createElement('canvas'), x = cv.getContext('2d'), im = new Image(), raf = 0, t0 = 0, P = [], items = [], route = 0, cur = -1, fromI = -1, head = 0, tail = 0, w = 0, h = 0, d = 1;
  if (!x) return; cv.className = 'vine'; cv.setAttribute('aria-hidden', 'true'); row.appendChild(cv); im.onload = function () { if (!raf) draw(); }; im.src = url;
  function kids() { return [].slice.call(row.querySelectorAll('button')); }
  function fit() { w = row.offsetWidth + PAD * 2; h = row.offsetHeight + PAD * 2; d = Math.min(devicePixelRatio || 1, 2.5); cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
  /* corners of the slanted buttons: k is the line between two of them, up is the upper end */
  function corner(k, up) { var B = kids(), b = B[Math.min(k, B.length - 1)], H = b.offsetHeight - 8, X = b.offsetLeft + (k < B.length ? 0 : b.offsetWidth), Y = b.offsetTop + 4; return [PAD + X + (up ? 1 : -1) * SL * H, PAD + Y + (up ? 0 : H)]; }
  function build(a, c) {
    var q = [], ro = [], s, i, k, up = false, D = c > a ? 1 : -1, near, far;
    if (a < 0) { D = 1; near = c; far = c + 1; }
    else {
      near = D > 0 ? c : c + 1; far = D > 0 ? c + 1 : c; k = D > 0 ? a : a + 1; q.push(corner(k, up));
      for (k += D; k !== near; k += D) { q.push(corner(k, up)); up = !up; q.push(corner(k, up)); ro.push(q.length - 1); }
    }
    var first = q.length; q.push(corner(near, up), corner(near, !up), corner(far, !up), corner(far, up), corner(near, up)); var e = corner(near, !up), f = corner(near, up); q.push([f[0] + (e[0] - f[0]) * .55, f[1] + (e[1] - f[1]) * .55]);
    /* even steps of 1.5 px, rounded corners */
    var R = [], at = []; for (i = 0; i < q.length - 1; i++) { at[i] = R.length; var L = Math.hypot(q[i + 1][0] - q[i][0], q[i + 1][1] - q[i][1]), n = Math.max(1, Math.round(L / 1.5)); for (s = 0; s < n; s++) R.push([q[i][0] + (q[i + 1][0] - q[i][0]) * s / n, q[i][1] + (q[i + 1][1] - q[i][1]) * s / n]); }
    R.push(q[q.length - 1]); at.push(R.length - 1);
    P = R.map(function (p, i) { var X = 0, Y = 0, n = 0; for (var j = -4; j <= 4; j++) { var o = R[i + j]; if (o) { X += o[0]; Y += o[1]; n++; } } return [X / n, Y / n, 0, 0]; });
    P.forEach(function (p, i) { var o = P[Math.min(i + 1, P.length - 1)], m = P[Math.max(i - 1, 0)], l = Math.hypot(o[0] - m[0], o[1] - m[1]) || 1; p[2] = -(o[1] - m[1]) / l; p[3] = (o[0] - m[0]) / l; });
    route = at[first]; items = [];
    var mid = PAD + row.offsetHeight / 2, side = 1;
    for (i = 9; i < P.length - 6; i += 11) { var flat = Math.abs(P[i][3]) > .8; side = -side; /* on the long sides the leaves look away from the letters */ items.push({ at: i, leaf: flat ? 7.5 : 5, s: flat ? ((P[i][1] < mid) === (P[i][3] < 0) ? 1 : -1) : side, k: i % 3 }); }
    ro.forEach(function (n, j) { items.push({ at: at[n], rose: 13, k: j % 4 }); });
    items.push({ at: at[first + 1], rose: 21, k: 0 }, { at: at[first + 3], rose: 19, k: 2 }, { at: at[first + 2], rose: 12, k: 1 });
    items.push({ at: Math.round((at[first + 1] + at[first + 2]) / 2) + 5, rose: 9, k: 3 });
  }
  function strand(ph, col, wd) {
    var a = Math.max(0, Math.floor(tail)), b = Math.min(P.length - 1, Math.floor(head)); if (b - a < 2) return;
    x.strokeStyle = col; x.lineWidth = wd; x.beginPath();
    for (var i = a; i <= b; i++) { var o = Math.sin(i / 7.5 + ph) * 1.9 * Math.min(1, (b - i) / 12 + .15), p = P[i]; x[i === a ? 'moveTo' : 'lineTo'](p[0] + p[2] * o, p[1] + p[3] * o); } x.stroke();
  }
  function grow(k) { k = Math.max(0, Math.min(1, k)); var b = k - 1; return 1 + 2.4 * b * b * b + 1.4 * b * b; }
  function draw() {
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); x.lineCap = x.lineJoin = 'round';
    strand(0, '#26391f', 2.4); strand(0, '#6f8a52', 1); strand(Math.PI, '#5b1a1c', 1.3);
    items.forEach(function (q) {
      var z = grow(Math.min((head - q.at) / 22, (q.at - tail) / 14 + (tail ? 0 : 1))); if (head < q.at || q.at < tail || z <= 0) return; var p = P[q.at];
      x.save(); x.translate(p[0], p[1]);
      if (q.leaf) {
        var l = q.leaf * z; x.rotate(Math.atan2(p[3] * q.s, p[2] * q.s) + (q.k - 1) * .5); x.fillStyle = q.k ? '#3f5a30' : '#587443'; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * .5, -l * .52, l * 1.15, 0); x.quadraticCurveTo(l * .5, l * .52, 0, 0); x.fill();
        x.strokeStyle = 'rgba(190,210,150,.5)'; x.lineWidth = .5; x.beginPath(); x.moveTo(0, 0); x.lineTo(l, 0); x.stroke();
      } else if (im.complete && im.naturalWidth) { var r = q.rose * z; x.rotate((1 - z) * -1.2); x.drawImage(im, q.k * 96, 0, 96, 96, -r / 2, -r / 2, r, r); }
      x.restore();
    });
  }
  function step(t) {
    raf = 0; var k = Math.min(1, (t - t0) / (route ? 720 : 560)), e = P.length + 24; head = e * (1 - Math.pow(1 - k, 2.2)); var b = Math.max(0, Math.min(1, (t - t0 - 420) / 480)); tail = route * b * b * (3 - 2 * b);
    draw(); if (k < 1 || b < 1) raf = requestAnimationFrame(step); else fromI = -1;
  }
  function rest() { cancelAnimationFrame(raf); raf = 0; if (cur < 0) return; build(fromI, cur); head = P.length + 24; tail = route; draw(); }
  this.to = function (i, still) { if (i === cur) return; fromI = cur; cur = i; if (!row.offsetWidth) return; if (cv.width !== Math.round((row.offsetWidth + PAD * 2) * d)) fit(); if (reduce || still) return rest(); build(fromI, i); head = tail = 0; cancelAnimationFrame(raf); t0 = performance.now(); raf = requestAnimationFrame(step); };
  this.fit = function () { if (!row.offsetWidth) return; fit(); rest(); };
  document.addEventListener('visibilitychange', function () { if (document.hidden && raf) rest(); });
};
})();
