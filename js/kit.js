/* Everything heavy is fetched once and stays in memory: a scene that has to be built anew never waits for the network. */
(function () {
'use strict';
var all = {}, asked = 0, came = 0;
function one() { came++; if (window.MiaKit.on) window.MiaKit.on(came, asked); }
function load(u, left) { return new Promise(function (ok, no) { var m = new Image(); m.decoding = 'async'; m.onload = function () { ok(m); }; m.onerror = function () { if (left) setTimeout(function () { load(u, left - 1).then(ok, no); }, 700); else no(new Error(u)); }; m.src = u; }); }
/* ---------- how much this device can do: 2 full, 1 lighter, 0 light. Nothing is switched off, it is only drawn more simply.
   The sharpness of the pictures is never touched: a weak device gets fewer petals, butterflies and drops and thirty frames instead of sixty.
   The first guess comes from what the browser tells, the truth from the frames themselves. ?level=low (mid, high) in the address fixes it for a test ---------- */
var N = navigator, net = N.connection || {}, mem = N.deviceMemory || 4, cores = N.hardwareConcurrency || 4, touch = matchMedia('(pointer: coarse)').matches, want = (/[?&]level=(low|mid|high)/.exec(location.search) || [])[1], first = want ? { low: 0, mid: 1, high: 2 }[want] : mem <= 2 || cores <= 2 ? 0 : mem < 4 || cores <= 4 || touch ? 1 : 2, fine = 1, hear = [], seen = {}, up = 0;
var slowNet = net.saveData || /2g|3g/.test(net.effectiveType || '');
function tell() { document.documentElement.classList.toggle('lo', window.MiaKit.level === 0); hear.forEach(function (f) { f(); }); }
function guess(gl) { /* the video card: one without hardware is known by its name, one inside the processor starts a little lighter */
  var x = gl.getExtension('WEBGL_debug_renderer_info'), n = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)), K = window.MiaKit; K.card = n; K.weak = /intel|radeon\(tm\) graphics|radeon graphics|vega \d+ graphics/i.test(n) && !/arc/i.test(n);
  if (/swiftshader|llvmpipe|softpipe|basic render|software/i.test(n)) { K.soft = true; if (!want) K.level = 0; } else if (!want && K.level === 2 && /intel|radeon\(tm\) graphics|mali|powervr|adreno/i.test(n) && !/arc/i.test(n)) K.level = 1;
}
/* ---------- one beat for everything that moves. Each scene used to paint in its own frames, so the video card had to put the whole screen together sixty times a second,
   even for things that change thirty times. Now all of them paint in the same frames and the card rests in between.
   Full level: every frame. Lighter: thirty a second, and every frame while somebody really moves something (hot). Light: thirty ---------- */
var line = [], ids = 0, beating = false, struck = 0, hotTo = 0, rolled = -1e9; addEventListener('scroll', function () { rolled = performance.now(); }, { passive: true });
function beat(t) {
  if (!line.length) { beating = false; return; } requestAnimationFrame(beat);
  var K = window.MiaKit; if (t - struck < (K.level === 2 || K.level === 1 && t < hotTo ? 12 : 30)) return; struck = t;
  var a = line, i = 0, t0 = performance.now(), lazy = K.level < 2 && t0 - rolled < 200; line = [];
  for (; i < a.length; i++) { if (lazy && i && performance.now() - t0 > 7) break; var x = a[i]; if (x[1]) try { x[1](t); } catch (e) { if (window.console) console.error(e); } }
  if (i < a.length) { line = a.slice(i).concat(line); struck = 0; } /* while the page is being scrolled a weak device paints a part of the scenes now and the rest in the next frame, the longest waiting first */
}
function ask(f) { line.push([++ids, f]); if (!beating) { beating = true; requestAnimationFrame(beat); } return ids; }
function unask(i) { line.forEach(function (x) { if (x[0] === i) x[1] = null; }); }
/* endless CSS movements (the arrow, the waves) would also wake the card in every frame: they are moved by the same beat, and only while they are seen */
var moved = [], going = false, movedAt = 0, eye = window.IntersectionObserver && new IntersectionObserver(function (e) { e.forEach(function (x) { moved.forEach(function (m) { if (m.el === x.target) m.seen = x.isIntersecting; }); }); roll(); });
function roll() { if (!going && moved.some(function (m) { return m.seen; })) { going = true; movedAt = performance.now(); ask(push); } }
function push(t) { var dt = Math.min(Math.max(t - movedAt, 0), 100), any = false; movedAt = t; moved.forEach(function (m) { if (!m.seen) return; any = true; m.a.currentTime = (+m.a.currentTime || 0) + dt; }); going = any; if (any) ask(push); }
function adopt() {
  if (!eye || !document.getAnimations || !window.MiaKit.live || document.hidden) return; moved = moved.filter(function (m) { if (m.el.isConnected && m.a.playState !== 'idle') return true; eye.unobserve(m.el); return false; });
  document.getAnimations().forEach(function (a) { var e = a.effect; if (a.playState !== 'running' || !a.animationName || !e || !e.target || e.getTiming().iterations !== Infinity) return; a.pause(); moved.push({ a: a, el: e.target, seen: false }); eye.unobserve(e.target); eye.observe(e.target); });
}
setInterval(adopt, 700);
/* asked all the time while the page is seen: two bad seconds and everything gets a step lighter, a good minute and it may come back once */
function govern() {
  var last = 0, n = 0, bad = 0, sad = 0, good = 0, K = window.MiaKit;
  (function f(t) { requestAnimationFrame(f); var dt = t - last; last = t; if (!K.live || dt > 400 || document.hidden) { n = bad = 0; return; } n++; if (dt > 27) bad++; if (n < 50) return;
    if (bad > 18) { good = 0; if (++sad > 1) { sad = 0; if (!want) { if (K.level) { K.level--; tell(); } else if (fine > .7) { fine *= .85; tell(); } } } } else { sad = 0; if (bad < 3 && ++good > 70 * (up + 1) && up < 4 && !want && K.level < first) { up++; good = 0; K.level++; tell(); } } n = bad = 0; })(performance.now());
}
window.MiaKit = {
  level: first, soft: false, live: false, slowNet: slowNet, govern: govern, lean: first === 0 || slowNet || touch && Math.min(screen.width, screen.height) < 1000,
  raf: ask, caf: unask, rolling: function () { return performance.now() - rolled < 250; }, hot: function (ms) { hotTo = Math.max(hotTo, performance.now() + (ms || 250)); },
  cpu: { willReadFrequently: true }, /* small drawings that are used again and again are kept in the plain memory: the video card cannot lose them when it is restarted */
  watch: function (f) { hear.push(f); },
  tire: function () { if (!want && this.level) { this.level--; tell(); } }, /* the video card fell over: it gets less to do */
  few: function (n) { return Math.max(1, Math.ceil(n * [.5, .75, 1][this.level] * fine)); }, /* petals, butterflies, drops */
  /* dots for a picture of w x h: as many as the screen really has, two at most, never changed by the speed; only an enormous screen has a limit (most millions of dots) */
  dpr: function (most, w, h, mega) { var d = Math.min(window.devicePixelRatio || 1, most, first ? 9 : 1.6); if (mega && this.weak) mega = Math.min(mega, 2.4); return mega && w * h * d * d > mega * 1e6 ? Math.max(Math.sqrt(mega * 1e6 / (w * h)), Math.min(1, d)) : d; },
  rich: !(first === 0 || slowNet) /* the faces in full size also on phones and tablets */,
  /* the shortest time between two frames: thirty a second on a light level, and for two heavy scenes on the screen at once */
  gap: function (k) { var t = performance.now(), two = false; if (k) { seen[k] = t; for (var q in seen) if (q !== k && t - seen[q] < 90) two = true; } return this.level === 0 ? 28 : two ? 24 : 0; },
  img: function (u) { return all[u] || (asked++, all[u] = load(u, 2), all[u].then(one, one), all[u].catch(function () { delete all[u]; }), all[u]); },
  /* the video card translates the programs of a scene aside, so the page never freezes meanwhile; the scene then finds them ready */
  warm: function (cv, how, list) {
    var gl = cv.getContext('webgl', how), x = gl && gl.getExtension('KHR_parallel_shader_compile'), P; if (gl) guess(gl); else if (!want && this.level === 2) this.level = 1; if (!x || this.soft) return Promise.resolve();
    P = list.map(function (s) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, s[0]], [gl.FRAGMENT_SHADER, s[1]]].forEach(function (q) { var h = gl.createShader(q[0]); gl.shaderSource(h, q[1]); gl.compileShader(h); gl.attachShader(p, h); }); gl.linkProgram(p); return p; });
    return new Promise(function (ok) { var n = 0; (function look() { if (gl.isContextLost() || ++n > 120 || P.every(function (p) { return gl.getProgramParameter(p, x.COMPLETION_STATUS_KHR); })) return ok(); setTimeout(look, 30); })(); });
  },
  /* an open book on this screen: the whole spread, or one page enlarged for reading. s: dots in one unit of the book, y: its middle, over: how far a tall page may be moved up and down */
  spread: function () { var w = innerWidth, h = innerHeight, one = w / h < .95; return { s: one ? Math.min(w * .95 / 12.4, h * .74 / 9.24) : Math.min(w * .84 / 12.4, h * .8 / 9.24), y: h * (one ? .47 : .485), over: 0 }; },
  leaf: function (side) { var w = innerWidth, h = innerHeight, most = w * (side < 0 ? .97 : 1.09), p = Math.min(most, Math.max(500, h * .8 / 1.488)), a = h - 84, q = p * 1.488; return { s: p / 6.05, y: 6 + a / 2, over: Math.max(0, (q - a) / 2 + 6) }; },
  /* the clip as a whole: it loops and restarts without asking the network again */
  clip: function (u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(u); return r.blob(); }).then(function (b) { return URL.createObjectURL(b.type ? b : new Blob([b], { type: 'video/mp4' })); }).catch(function () { return u; }); }
};
})();
