(function () {
'use strict';
var d = document, root = d.documentElement, $ = function (i) { return d.getElementById(i); };
var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
var small = Math.min(screen.width, innerWidth) < 760;
var lean = small || window.MiaKit.lean; /* light files: phones, tablets, weak devices, a slow or paid connection */
var page = $('page'), cv = $('gl'), slot = $('slot'), btn = $('tap'), reader = $('reader'), book = null;

/* ---------- 18+. Asked at every visit; meanwhile everything heavy gets ready behind the chains ---------- */
var K = window.MiaKit, gate = $('gate'), opened = false, asked = false, must = [], got = 0;
function need(p) { must.push(p); var f = function () { got++; }; p.then(f, f); return p; }
var part = .04; K.on = function (a, b) { part = Math.max(part, Math.min(.96, a / Math.max(b, 24))); gate.style.setProperty('--p', part); }; /* about two dozen pictures are needed for the beginning */
function enter() { root.classList.add('in'); page.inert = false; root.classList.remove('lock'); if (hands) { her(true); auto(); } } /* the time of the heroes is counted from here, not from the question */
function yes() {
  if (asked) return; asked = true; gate.classList.remove('wait'); if (window.__late) { opened = true; gate.remove(); return enter(); } if (got >= must.length) return go();
  gate.classList.add('hold'); var t = setTimeout(go, 7000), all = Promise.all(must.map(function (p) { return p.then(null, function () {}); })); all.then(function () { setTimeout(go, 120); }); /* never longer than seven seconds, whatever happens */
  function go() {
    clearTimeout(t); if (opened) return; opened = true; gate.style.setProperty('--p', 1); gate.classList.remove('hold'); gate.classList.add('go'); setTimeout(enter, reduce ? 50 : 480); setTimeout(function () { K.live = true; }, 4500); K.govern(); wakeAll();
    var over = false, done = function () { if (over) return; over = true; gate.remove(); rest(); }, last = gate.querySelector('.chain-b i');
    last.addEventListener('animationend', function (e) { if (e.target === last && e.animationName === (reduce ? 'melt' : 'pull')) done(); }); setTimeout(done, 2100);
  }
}
if (!window.__late) page.inert = true, root.classList.add('lock'), $('yes').focus({ preventScroll: true }); $('yes').addEventListener('click', yes); window.__gate = true;
function notYet(on) { /* on: "come back when the time is right"; off: the question as it was */
  ['gate-t', 'gate-p'].forEach(function (k) { var e = $(k); if (!e.was) e.was = e.textContent; e.textContent = on ? e.dataset.no : e.was; });
  gate.classList.toggle('wait', on); $('no').hidden = on; if (on) $('yes').focus({ preventScroll: true });
}
$('no').addEventListener('click', function () { notYet(true); });
addEventListener('pageshow', function (e) { if (e.persisted && !asked && $('no')) notYet(false); }); /* came back to the page with the browser's arrow */

/* ---------- the video card may drop every picture at any moment (sleep, a driver restart, no memory left), and the browser may refuse 3D for some minutes after that.
   The same scenes without 3D take over at once; the 3D ones are tried again and again and come back by themselves ---------- */
var sick = [], plan = {};
function ill() { var n = performance.now(); if (!sick.length || n - sick[sick.length - 1] > 1500) { sick.push(n); K.tire(); } }
function calm() { var n = performance.now(); sick = sick.filter(function (t) { return n - t < 300000; }); }
function later(k, f) {
  var p = plan[k] || (plan[k] = { n: 0 }), w = [250, 1500, 4000, 9000, 15000][p.n] || 25000; calm(); if (sick.length > 4) w = 60000;
  p.n++; p.f = f; clearTimeout(p.t); p.t = setTimeout(function () { if (d.hidden) p.held = true; else f(); }, w);
}
function well(k) { setTimeout(function () { if (plan[k]) plan[k].n = 0; }, 45000); }
d.addEventListener('visibilitychange', function () { if (!d.hidden) Object.keys(plan).forEach(function (k) { if (plan[k].held) { plan[k].held = false; plan[k].f(); } }); });
/* flat drawings that stand still are painted once more after such a restart */
var redo = [], redoT = 0; function repaint() { clearTimeout(redoT); redoT = setTimeout(function () { redo.forEach(function (f) { f(); }); }, 80); }
d.addEventListener('contextrestored', repaint, true);
function latest(e) { return e[e.length - 1].isIntersecting; } /* several notes may come in one parcel: only the last one is true */
function spare(f) { (window.requestIdleCallback ? function (g) { requestIdleCallback(g, { timeout: 400 }); } : function (g) { setTimeout(g, 60); })(f); }
function rest1() { return new Promise(function (ok) { spare(ok); }); }

/* ---------- the trio ---------- */
var vid = $('vid'), trio = null, hero = $('top'), says = $('says'), whos = d.querySelectorAll('.who[data-i]'), heroOn = true, moving = !reduce, tcv = $('trio'), tmould = tcv.cloneNode(false), tfree = true;
tmould.removeAttribute('id');
function live() { return opened && heroOn && !d.hidden && hero.getBoundingClientRect().bottom > 1; } /* touching the edge of the screen is not yet being seen */
function openTrio(flat) { /* false when the browser gives no canvas; the promise is kept when the scene stands */
  var c = tfree ? tcv : tmould.cloneNode(false), was = trio, me; if (!tfree) $('top').querySelector('.plate').appendChild(c); tfree = false;
  me = new MiaTrio({ canvas: c, flat: flat, small: !K.rich, reduce: reduce, onlost: function () {
    c.remove(); ill(); if (trio !== me) return later('trio', back3);
    openTrio(true); reel(true); later('trio', back3);
  } });
  if (!me.ok) { c.remove(); return false; }
  return me.load().then(function () {
    var old = trio; if (old && old.flat && flat) { me.end(); return; }
    if (old) { me.like(old); c.classList.add('now'); } trio = me; c.classList.add('on'); if (moving && vid.src) me.video(vid); me.pause(!live()); words(); if (!flat) well('trio');
    if (opened || dressed) me.dress(); if (old) setTimeout(function () { old.end(); }, old.flat ? 400 : 0);
  }).catch(function () { if (trio === me) return; me.end(); if (!flat) later('trio', back3); });
}
function back3() { if (!openTrio(false)) { if (!trio) openTrio(true); later('trio', back3); } }
function startTrio() {
  if (!window.MiaTrio) return Promise.resolve();
  new IntersectionObserver(function (e) { heroOn = latest(e); if (trio) trio.pause(!live()); if (!heroOn) mask(false); her(true); }, { threshold: [0, .01] }).observe(hero);
  d.addEventListener('visibilitychange', function () { if (trio) trio.pause(!live()); her(); });
  var t; addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { if (trio) trio.resize(); }, 100); });
  var p = MiaTrio.warm(tcv).then(function () { if (K.soft) return openTrio(true); var q = openTrio(false); if (!q) { q = openTrio(true); later('trio', back3); } return q; });
  /* the clip: fetched whole, decoded, and its first frame already in the picture */
  var film = !moving ? Promise.resolve() : K.clip('assets/trio-' + (K.rich ? 'd' : 'm') + '.mp4').then(function (u) {
    vid.muted = true; vid.src = u; return new Promise(function (ok) { vid.addEventListener('playing', ok, { once: true }); setTimeout(ok, 2500); vid.play().catch(ok); });
  }).then(function () { if (!live()) vid.pause(); });
  need(Promise.all([p, film]).then(function () { if (!trio) return; if (moving) trio.video(vid); if (!live()) trio.paint(); }));
  return p;
}
/* the clip goes on while it is on the screen, whatever happens to the decoder */
function reel(anew) { if (!moving || !vid.src) return; var at = vid.currentTime || 0; if (anew) { vid.load(); vid.addEventListener('loadedmetadata', function () { try { vid.currentTime = at; } catch (e) {} }, { once: true }); if (trio) trio.video(vid); } if (live()) vid.play().catch(function () {}); }
(function () {
  var at = -1, n = 0; setInterval(function () {
    if (!trio || !live() || !moving || !vid.src) { n = 0; at = -1; return; } if (vid.currentTime !== at && !vid.error) { at = vid.currentTime; n = 0; return; }
    n++; if (vid.paused && !vid.error) reel(); else if (n === 2 || n % 12 === 0) reel(true);
  }, 500);
})();
var dressed = false;
/* the butterfly on the green button: it sits there from the first moment and flies off at the first touch */
function perch() { if (side || !wings) return; side = new MiaSide($('perch-b'), $('perch-i')); }
(function () {
  var bb = d.querySelector('.btn-buy'), fly = function () { if (!root.classList.contains('in') || reduce || !window.MiaAir) return; perch(); side.leave(sky()); };
  bb.addEventListener('pointerenter', fly); bb.addEventListener('pointerdown', fly); bb.addEventListener('focus', function () { if (bb.matches(':focus-visible')) fly(); });
})();
function pick(i, way) {
  if (!trio || trio.current() === i) return; trio.pick(i, way); if (i >= 0 || way) mask(false); words(); her(true);
  [].forEach.call(whos, function (b) { b.setAttribute('aria-pressed', b.dataset.i === String(i)); });
}
/* the hare mask waits a moment, so that it does not flash while the pointer only passes by */
var maskT = 0, finger = false;
/* what is written under the faces: a hero, the phrase of the mask or the title */
function words() { var i = trio ? trio.current() : -1; hero.classList.toggle('man', i >= 0); [].forEach.call($('faces').children, function (e) { e.classList.toggle('on', +e.dataset.i === i); }); var k = i >= 0 ? String(i) : trio && trio.worn() ? 'm' : ''; [].forEach.call(says.children, function (e) { e.classList.toggle('on', (e.dataset.i || '') === k); }); }
function mask(v) { clearTimeout(maskT); maskT = 0; if (trio) trio.wear(v); words(); var b = $('hare'); if (b) b.setAttribute('aria-pressed', String(!!v)); }
function onFace(e) { var r = hero.getBoundingClientRect(); return !!trio && trio.face(e.clientX - r.left, e.clientY - r.top) && !e.target.closest('.cta'); }
function spot(e) { var r = hero.getBoundingClientRect(); return trio.hit(e.clientX - r.left, e.clientY - r.top); }
/* a screen for fingers: the three change places when they are swiped aside, round and round. The page itself is scrolled up and down as always */
var hands = matchMedia('(hover: none)').matches, ring = [-1, 2, 0], sw = null, swept = 0, herT = 0, hers = false, autoT = 0, man = 0; /* hers: the mask was taken off by hand and is not put on again by itself; man: whose turn it is */
function turn(n) { if (trio) pick(ring[(ring.indexOf(trio.current()) + n + 3) % 3], n); }
/* left alone, they change by themselves: Mia, Logan, Mia, Nick and round again. A man stays for four seconds; Mia five without the mask and four in it. Any touch or scrolling starts the waiting anew */
function auto() { clearTimeout(autoT); if (hands && !reduce) autoT = setTimeout(turns, !trio || trio.current() >= 0 || trio.worn() ? 4000 : hers ? 5000 : 9800); }
function turns() {
  if (trio && dressed && live() && !sw && !open && root.classList.contains('in') && hero.getBoundingClientRect().bottom > innerHeight * .45) { var c = trio.current(); if (c < 0) { c = man; man = man ? 0 : 2; pick(c, c ? 1 : -1); } else pick(-1, c ? -1 : 1); }
  auto();
}
['pointerdown', 'pointerup', 'touchmove', 'scroll', 'keydown'].forEach(function (n) { addEventListener(n, auto, { passive: true }); }); auto();
/* Mia puts the mask on by herself when she has been on the screen for two seconds */
function her(anew) { clearTimeout(herT); if (anew) hers = false; if (!hands || reduce || hers) return; herT = setTimeout(function () { if (trio && live() && root.classList.contains('in') && trio.current() < 0 && !trio.worn() && !sw) { mask(true); auto(); } }, 5000); }
[].forEach.call(d.querySelectorAll('.swipe'), function (b) { b.addEventListener('click', function () { turn(+b.dataset.n); }); });
hero.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' || !e.isPrimary || e.target.closest('a,button')) return; sw = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp }; });
hero.addEventListener('pointermove', function (e) { if (!sw || e.pointerId !== sw.id || !trio) return; var x = e.clientX - sw.x; if (Math.abs(x) > 8 && Math.abs(x) > Math.abs(e.clientY - sw.y)) { sw.on = true; trio.pull(x * .4); } });
function lift(e) {
  if (!sw || e.pointerId !== sw.id) return; var x = e.clientX - sw.x, go = e.type === 'pointerup' && sw.on && (Math.abs(x) > 44 || Math.abs(x) > 18 && Math.abs(x) / (e.timeStamp - sw.t) > .35); if (sw.on) swept = e.timeStamp; sw = null; if (trio) trio.pull(0); if (go) turn(x < 0 ? 1 : -1); else her();
}
addEventListener('pointerup', lift); addEventListener('pointercancel', lift);
hero.addEventListener('pointermove', function (e) {
  if (!trio || e.pointerType !== 'mouse') return;
  trio.look(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2);
  if (!e.target.closest('.cta')) pick(Math.max(-1, spot(e)));
  if (!onFace(e)) { if (maskT || trio.worn()) mask(false); } else if (!trio.worn() && !maskT) maskT = setTimeout(function () { mask(true); }, 140);
});
hero.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { pick(-1); mask(false); } });
hero.addEventListener('pointerdown', function (e) { finger = e.pointerType !== 'mouse'; });
hero.addEventListener('click', function (e) {
  if (!trio || e.target.closest('a,button') || !e.detail || e.timeStamp - swept < 350) return;
  var i = spot(e), was = trio.current(), put = finger && was < 0 && i === -1 && onFace(e) && !trio.worn();
  pick(Math.max(-1, i)); if (finger) { if (trio.worn() && !put) { hers = true; clearTimeout(herT); } mask(put); if (!hers) her(); } /* a touch puts it on, the next one takes it off */
});
[].forEach.call(whos, function (b) { b.addEventListener('click', function () { pick(trio && trio.current() === +b.dataset.i ? -1 : +b.dataset.i); }); b.addEventListener('blur', function () { pick(-1); }); });
$('hare').addEventListener('click', function () { if (!trio) return; pick(-1); mask(!trio.worn()); }); $('hare').addEventListener('blur', function () { mask(false); });
/* battery-saver phones block autoplay: try again on the first touch */
addEventListener('pointerdown', function () { if (vid.src && vid.paused && live()) vid.play().catch(function () {}); }, { passive: true });

/* ---------- the page opens as it is scrolled ---------- */
(function () {
  if (!('IntersectionObserver' in window)) return root.classList.remove('js');
  var seen = new IntersectionObserver(function (es) { var k = 0; es.forEach(function (e) { if (e.isIntersecting) { if (!e.target.closest('.covers')) e.target.style.setProperty('--d', (k++ * 90) + 'ms'); e.target.classList.add('on'); seen.unobserve(e.target); } }); }, { rootMargin: '0px 0px -12% 0px' });
  [].forEach.call(d.querySelectorAll('.rv'), function (e) { seen.observe(e); });
  new IntersectionObserver(function (e) { $('soc').classList.toggle('on', latest(e)); }, { threshold: .3 }).observe($('soc')); /* lights come back every time */
  var due2 = false, bar = $('bar'), up = $('up'), down = $('down'), end = $('contacts'), lastY = 0, due = false, upw = false, endY = 1e9, long = 1e9, when = -1e9;
  function tick() {
    due = false; var H = innerHeight, y = scrollY, t = performance.now(); if (t - when > 400) { when = t; endY = end.getBoundingClientRect().top + y; long = d.documentElement.scrollHeight; } /* measured now and then, not in every frame of a scroll */
    if (Math.abs(y - lastY) > 6) { bar.classList.toggle('hid', y > (innerWidth <= 900 || hands ? 70 : H * .5) && y > lastY); upw = y < lastY; lastY = y; }
    down.classList.toggle('off', endY - y < H * .92);
    down.classList.toggle('low', y > 80); if (!due2) { due2 = true; setTimeout(aside, 120); }
    if (jump && innerWidth <= 1080) bar.classList.toggle('hid', y > H * .5);
    bar.classList.toggle('solid', y > H * .6); up.classList.toggle('on', y > H * 1.5 && (upw || y > long - H * 1.4));
  }
  /* the arrow steps aside from anything that can be pressed or opened under it */
  function aside() { due2 = false; var r = down.getBoundingClientRect(), x = r.left + r.width / 2, hit = y0() ? [[x - 30, r.top], [x + 30, r.top], [x, r.top + 12], [x - 30, r.bottom - 2], [x + 30, r.bottom - 2]].some(function (p) { return d.elementsFromPoint(p[0], p[1]).some(function (e) { return e !== down && !down.contains(e) && e.closest('h2,summary,.fm,.btn,.themes button,.eds button,.covers a,.hint'); }); }) : false; down.classList.toggle('dim', hit); }
  /* after a jump from the menu the header stays folded until the reader moves the page: the section stands exactly under it */
  var jump = false; d.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#"]'); if (a) { jump = a.getAttribute('href') !== '#top'; ask(); } });
  ['wheel', 'touchmove', 'keydown'].forEach(function (n) { addEventListener(n, function () { jump = false; }, { passive: true }); });
  function y0() { return scrollY > 80; }
  function ask() { if (!due) { due = true; requestAnimationFrame(tick); } }
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); tick();
  down.addEventListener('click', function () { scrollBy({ top: innerHeight * .86, behavior: reduce ? 'auto' : 'smooth' }); });
})();

/* ---------- book ---------- */
var bookOn = false, hint = $('hint').textContent, mould = cv.cloneNode(false), cfree = true; mould.removeAttribute('id');
function solid() { $('flat').hidden = true; $('hint').textContent = hint; btn.disabled = false; }
function near() { var r = $('book').getBoundingClientRect(); return r.top < innerHeight - 1 && r.bottom > 1; }
function awake() { return opened && !d.hidden && (open || near()); } /* only touching the lower edge of the first screen is not being seen: there the whole strength belongs to the faces */
function startBook() {
  var t; addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { if (book) book.resize(); }, 120); });
  new IntersectionObserver(function (e) { bookOn = latest(e); $('book').classList.toggle('live', near()); if (book && !open) book.pause(!awake()); }, { threshold: [0, .01] }).observe($('book')); /* .01: touching the edge of the screen and being seen are two different notes */
  d.addEventListener('visibilitychange', function () { if (book) book.pause(!awake()); });
  addEventListener('pointermove', function (e) { if (book && e.pointerType === 'mouse') book.look(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); }, { passive: true });
  return (window.MiaBook ? MiaBook.warm(cv) : Promise.resolve()).then(function () { return K.soft ? light() : makeBook(); });
}
function makeBook() {
  var c = cfree ? cv : mould.cloneNode(false); if (!cfree) { c.classList.add('wait'); $('book').insertBefore(c, $('book').firstChild); } cfree = false;
  var me = window.MiaBook ? new MiaBook({ canvas: c, slot: slot, floor: $('hint'), reduce: reduce, small: small, onlost: function () { me.gone = true; c.remove(); ill(); if (book === me) { drop(); light(me.state.yaw); } later('book', makeBook); } }) : {};
  if (!me.ok) { c.remove(); later('book', makeBook); return book ? Promise.resolve() : light(); }
  var dir = slot.dataset.cover; /* every language may have its own cover */
  return me.load({ front: dir + (small || !K.rich ? 'front-m.webp' : 'front.webp'), spine: dir + 'spine.webp', back: dir + 'back.webp', over: dir + 'over.webp' }).then(function () {
    me.state.show = 1; if (!book) { seat(me, c); me.paged = rest1().then(sheets).then(me.pages).then(function () { spare(me.paint); }); return me.paged; }
    me.pause(true); me.paged = sheets().then(me.pages); return me.paged.then(function swap() { if (open || g) return setTimeout(swap, 400); if (!me.gone) seat(me, c); }); /* never changed in the reader's hands */
  }).catch(function () { if (book === me) return; if (!me.gone) me.end(); later('book', makeBook); if (!book) return light(); });
}
function seat(me, c) {
  var old = book; if (old && old !== me) me.state.yaw = old.state.yaw; book = me; if (c) { cv = c; c.classList.remove('wait'); well('book'); } solid(); me.pause(!awake()); spare(me.paint); if (old && old !== me) setTimeout(old.end, c ? 60 : 0);
}
/* no 3D at the moment: the same book made of plain layers. It sways, turns and opens too, at the same page */
function light(yaw) {
  var dir = slot.dataset.cover, me = new MiaBookLite({ slot: slot, reduce: reduce }), was = book; book = null; if (was) setTimeout(was.end, 0);
  return me.load({ cover: dir + (small || !K.rich ? 'front-m.webp' : 'front.webp'), spine: dir + 'spine.webp', back: dir + 'back.webp', over: dir + 'over.webp' }).then(function () {
    if (yaw !== undefined) me.state.yaw = yaw; book = me; solid(); me.pause(!awake()); me.paged = sheets().then(me.pages);
    if (open) me.paged.then(function () { if (open && book === me) { me.openBook(); show(); } }); return me.paged;
  }, function () { var i = $('flat'); i.src = i.dataset.src; i.hidden = false; $('hint').textContent = ''; btn.disabled = true; if (open) { open = false; reader.hidden = true; root.classList.remove('lock', 'reading'); page.inert = false; } });
}
window.MiaBookNow = function () { return book; }; /* for the snow on it */
/* whatever happened, the book and the faces move while they are seen */
setInterval(function () { if (d.hidden || !opened) return; if (book && !open && near()) book.pause(false); var r = hero.getBoundingClientRect(); if (trio && r.bottom > 20 && r.top < innerHeight) { heroOn = true; trio.pause(false); } }, 1000);
/* the window went to another screen, or the page was made larger: the same size, but another number of dots */
(function () { var was = window.devicePixelRatio; setInterval(function () { var d = window.devicePixelRatio; if (d !== was && !document.hidden) { was = d; dispatchEvent(new Event('resize')); } }, 600); })();
K.watch(function () { if (trio) trio.resize(); if (book && book.tune) book.tune(); });
function wakeAll() { her(); if (trio) trio.pause(!live()); if (book) book.pause(!awake()); }
addEventListener('pageshow', function (e) { if (e.persisted) wakeAll(); }); /* back from the support page: the very same page, alive */

/* ---------- the hare fills up: each theme has its own measure ---------- */
var warmHare = null, warmPhoto = null;
(function () {
  var box = $('vol'), list = $('themes'), num = box.querySelector('b'), jar = box.querySelector('.jar'), v = 0, raf = 0, seen = false, on = list.querySelector('.on'), all = [].slice.call(list.querySelectorAll('button'));
  var hare = window.MiaHare ? new MiaHare(box, { small: small, reduce: reduce, band: 'assets/poviazka.webp' }) : null; if (hare && !hare.set) hare = null;
  function put(x) { v = x; num.textContent = Math.round(x); jar.style.setProperty('--v', x); if (hare) hare.level(x); }
  function go() {
    var to = +on.dataset.v, a = v, t0 = 0, ms = 700 + Math.abs(to - a) * 9; cancelAnimationFrame(raf); if (hare) hare.set(all.indexOf(on));
    if (reduce) return put(to);
    raf = requestAnimationFrame(function f(t) { t0 = t0 || t; var k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); put(a + (to - a) * e); if (k < 1) raf = requestAnimationFrame(f); });
  }
  function choose(e) { take(e.target.closest && e.target.closest('button')); }
  function take(b) {
    if (!b || b === on) return;
    on.classList.remove('on'); on = b; on.classList.add('on'); if (!seen) return;
    if (!reduce && b.dataset.v !== '60') v *= .35; /* it drains a little and rises to the new level */
    go();
  }
  list.addEventListener('pointerover', function (e) { if (e.pointerType === 'mouse') choose(e); });
  list.addEventListener('click', choose); list.addEventListener('focusin', choose);
  /* left alone, the list goes on by itself: the next one every three seconds. A pointer over it stops it, four seconds after it has gone the list goes on */
  var turn = 0, near = false, held = false;
  function wait(ms) { clearTimeout(turn); turn = 0; if (near && !held && !reduce) turn = setTimeout(next, ms); }
  function next() { if (!d.hidden && seen && !root.classList.contains('reading')) take(all[(all.indexOf(on) + 1) % all.length]); wait(5000); }
  list.addEventListener('pointerover', function (e) { if (e.pointerType === 'mouse') { held = true; wait(); } });
  list.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { held = false; wait(4000); } });
  ['pointerdown', 'pointerup', 'pointercancel'].forEach(function (n) { list.addEventListener(n, function (e) { if (e.pointerType !== 'mouse') { held = false; wait(4000); } }, { passive: true }); });
  list.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible')) { held = true; wait(); } });
  list.addEventListener('focusout', function (e) { if (!list.contains(e.relatedTarget)) { held = list.matches(':hover') && matchMedia('(hover: hover)').matches; wait(4000); } });
  d.addEventListener('visibilitychange', function () { if (!d.hidden) wait(5000); else clearTimeout(turn); });
  new IntersectionObserver(function (e) { var v = latest(e); if (v === near) return; near = v; wait(5000); }, { threshold: .25 }).observe(list.parentNode);
  new IntersectionObserver(function (e, me) { if (e.some(function (x) { return x.isIntersecting; })) { me.disconnect(); seen = true; go(); } }, { threshold: .45 }).observe(box);
  warmHare = function () { if (hare) hare.warm(); }; redo.push(function () { if (hare) hare.again(); });
  if (hare) new IntersectionObserver(function (e) { hare.show(latest(e)); }, { rootMargin: '60px' }).observe(box);
})();

/* ---------- the photograph comes alive when it is on the screen ---------- */
(function () {
  var box = d.querySelector('.photo'), im = box && box.querySelector('img'), live = null, on = false; if (!im || reduce || !window.MiaPhoto) return;
  function make() { if (live || !im.complete || !im.naturalWidth) return; live = new MiaPhoto(im, small); if (!live.show) { live = null; return; } live.lost = function () { live = null; later('photo', make); }; live.show(on); }
  warmPhoto = make; im.addEventListener('load', make);
  new IntersectionObserver(function (e) { on = latest(e); if (live) live.show(on); else make(); }).observe(box);
  var t; addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { if (live) live.fit(); }, 150); });
})();

/* drag to turn, tap to open */
var g = null;
btn.addEventListener('pointerdown', function (e) { if (!book || e.button || (g && g.id !== e.pointerId && e.pointerType === 'touch' && e.timeStamp - g.t < 4000)) return; g = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, m: 0 }; btn.moved = false; try { btn.setPointerCapture(e.pointerId); } catch (x) {} book.dragStart(); });
btn.addEventListener('pointermove', function (e) {
  if (!g || e.pointerId !== g.id) return; if (!book || (e.pointerType === 'mouse' && !(e.buttons & 1))) return drop(); var dx = e.clientX - g.x, dy = e.clientY - g.y; g.m += Math.abs(dx) + Math.abs(dy);
  if (!g.fly && g.m > 12) { g.fly = true; flutter(); }
  book.drag(dx, e.pointerType === 'mouse' ? dy : 0, (e.timeStamp - g.t) / 1000); g.x = e.clientX; g.y = e.clientY; g.t = e.timeStamp;
});
function drop() { if (!g) return; btn.moved = g.m >= 8; g = null; if (book) book.dragEnd(); } /* let go without a tap */
btn.addEventListener('pointerup', function (e) { if (!g || e.pointerId !== g.id) return; drop(); });
['pointercancel', 'lostpointercapture'].forEach(function (n) { btn.addEventListener(n, function (e) { if (g && e.pointerId === g.id) drop(); }); });
addEventListener('blur', drop); d.addEventListener('visibilitychange', drop);
btn.addEventListener('click', function () { if (btn.moved) { btn.moved = false; return; } openBook(); });

/* ---------- white butterflies ---------- */
var side = null, air = null, wings = !reduce && window.MiaAir;
function sky() { return air || (air = new MiaAir()); }
function flutter() { /* they leave the book when it is turned */
  if (!wings) return; var r = slot.getBoundingClientRect(), s = Math.min(r.height / 10.16, r.width / 7.44), w = s * 6.2, h = s * 9.24;
  sky().burst({ left: r.left + (r.width - w) / 2, top: r.top + (r.height - h) / 2, width: w, height: h }, K.few(small ? 4 : 7), small ? 25 : 36);
}
/* ---------- library: the chosen book opens below ---------- */
var printed = null;
(function () {
  var box = $('covers'), shops = d.querySelectorAll('.shop'), big = null, print = printed = window.MiaPrint ? new MiaPrint($('print')) : null, mia = $('c-mia');
  function shop(kind) { [].forEach.call(shops, function (e) { var me = e.dataset.shop === kind; if (e.hidden === me) { e.hidden = !me; e.classList.toggle('in', me); } }); }
  function choose(a) {
    [].forEach.call(box.querySelectorAll('a'), function (e) { if (e === a) e.setAttribute('aria-current', 'true'); else e.removeAttribute('aria-current'); });
    shop(a.dataset.book); if (!a.dataset.cat || !window.MiaCat) return; if (big) big.turn(+a.dataset.cat); else big = new MiaCat($('cat-b'), +a.dataset.cat);
  }
  choose(mia);
  /* the printed butterfly leaves first and is seen for about two seconds, and only then the page goes down to the shop */
  var left = 0, trip = 0, sure = false; function off() { if (left || !print || !wings) return; left = performance.now(); print.leave(sky()); }
  function rest2() { /* how long it is still in sight */
    if (!print || !wings) return 0; if (!left) { var r = $('print').getBoundingClientRect(); if (!r.width || !print.state()[0] || r.bottom < 0 || r.top > innerHeight) { off(); return 0; } off(); } return Math.max(0, left + 2000 - performance.now());
  }
  box.addEventListener('click', function (e) {
    var a = e.target.closest('a'), t, y = scrollY; if (!a) return; choose(a); if (sure || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (a === mia) { if (trip) return e.preventDefault(); t = rest2(); if (t < 60) return; e.preventDefault(); trip = setTimeout(function () { trip = 0; if (Math.abs(scrollY - y) > innerHeight * .4) return; /* the reader has gone elsewhere */ sure = true; mia.click(); sure = false; }, t); }
    else { clearTimeout(trip); trip = 0; }
  });
  d.addEventListener('click', function (e) { if (trip && e.target.closest('a,button') && !box.contains(e.target)) { clearTimeout(trip); trip = 0; } });
  /* every other way to the shop leads to the book that is out */
  d.addEventListener('click', function (e) { var a = e.target.closest('a[href="#buy"]'); if (a && !box.contains(a)) choose(mia); });
  if (window.MiaCat) [].forEach.call(box.querySelectorAll('[data-cat]'), function (a) { new MiaCat(a.querySelector('canvas'), +a.dataset.cat); });
  if (print && wings) { mia.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') off(); }); mia.addEventListener('focus', function () { if (mia.matches(':focus-visible')) off(); }); }
  /* language of the edition */
  var tabs = $('eds'), T = [].slice.call(tabs.children), vine = null;
  /* every edition shows its own cover: the new one comes softly over the old one, and the snow falls off and gathers again */
  var cov = tabs.closest('.shop').querySelector('.cov'), pic = cov.querySelector('img'), face = pic.getAttribute('src').replace(/(-m)?\.webp$/, ''), turn = 0;
  function cover(to) {
    var my = ++turn; if (!to || to === face) return; var n = pic.cloneNode(false), go = function () {
      if (my !== turn) return; face = to; var was = pic; pic = n; n.classList.add('nx'); cov.insertBefore(n, cov.querySelector('canvas')); var w = window.MiaWinter; if (w && w.piles) w.piles.forEach(function (p) { if (p.edge === cov && p.shake) p.shake(0); });
      n.offsetWidth; n.classList.add('on'); setTimeout(function () { was.remove(); n.classList.remove('nx', 'on'); }, reduce ? 0 : 720);
    };
    n.loading = 'eager'; n.srcset = to + '-m.webp 560w, ' + to + '.webp 860w'; n.src = to + '-m.webp'; (n.decode ? n.decode() : new Promise(function (ok, no) { n.onload = ok; n.onerror = no; })).then(go, function () {});
  }
  function ed(b, go) { cover($('ed-' + b.dataset.ed).dataset.cov); T.forEach(function (t) { var on = t === b; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; $('ed-' + t.dataset.ed).classList.toggle('on', on); }); if (vine) vine.to(T.indexOf(b)); if (go) b.focus(); }
  T.forEach(function (t) { var p = $('ed-' + t.dataset.ed); t.setAttribute('aria-controls', p.id); p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-label', t.getAttribute('aria-label')); });
  tabs.hidden = false; tabs.parentNode.classList.add('tabs'); ed(T[0]);
  new IntersectionObserver(function (e, me) { if (!latest(e)) return; me.disconnect(); T.forEach(function (t) { var i = new Image(); i.sizes = pic.sizes; var u = $('ed-' + t.dataset.ed).dataset.cov; i.srcset = u + '-m.webp 560w, ' + u + '.webp 860w'; }); }).observe(cov); /* the other covers are at hand before they are asked for */
  /* the vine is made when the shop comes into view */
  if (window.MiaVine) { new IntersectionObserver(function (e, me) { if (!latest(e)) return; me.disconnect(); vine = new MiaVine(tabs, 'assets/trojandy.webp', reduce); if (!vine.to) { vine = null; return; } redo.push(function () { vine.fit(); }); vine.to(T.findIndex(function (t) { return t.tabIndex === 0; })); var w = innerWidth; addEventListener('resize', function () { if (innerWidth !== w) { w = innerWidth; vine.fit(); } }); if (d.fonts) d.fonts.ready.then(function () { vine.fit(); }); }, { threshold: .6 }).observe(tabs); }
  tabs.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) ed(b); });
  tabs.addEventListener('keydown', function (e) { var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!k) return; e.preventDefault(); ed(T[(T.indexOf(d.activeElement) + k + T.length) % T.length], true); });
})();
if (wings) {
  /* the pointer rests for two seconds: one comes and sits on it, the first movement sends it away */
  var idle = 0, mx = -1, my = -1, held = false;
  var off = function () { clearTimeout(idle); if (air) { air.cancel = true; air.leave(); } };
  var wait = function () { clearTimeout(idle); idle = setTimeout(function () { if (d.hidden || held || !root.classList.contains('in')) return; var on = d.elementFromPoint(mx, my); if (on && on.closest('.btn')) return; sky().cancel = false; air.visit(mx, my, 30); }, 2000); };
  addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse' || (e.clientX === mx && e.clientY === my)) return; mx = e.clientX; my = e.clientY; off(); wait(); }, { passive: true });
  addEventListener('pointerdown', function (e) { off(); held = e.pointerType === 'mouse'; }, { passive: true });
  addEventListener('pointerup', function (e) { held = false; if (e.pointerType === 'mouse') wait(); }, { passive: true });
  root.addEventListener('pointerleave', off); d.addEventListener('visibilitychange', function () { if (d.hidden) off(); });
}

/* ---------- buttons: light under the pointer, copying the mail ---------- */
d.addEventListener('pointermove', function (e) { var b = e.pointerType === 'mouse' && e.target.closest && e.target.closest('.btn'); if (!b) return; var r = b.getBoundingClientRect(); b.style.setProperty('--x', e.clientX - r.left + 'px'); b.style.setProperty('--y', e.clientY - r.top + 'px'); }, { passive: true });
$('copy').addEventListener('click', function () {
  var b = this, t = b.dataset.t, ok = function () { $('copied').textContent = $('copied').dataset.ok; b.classList.add('ok'); clearTimeout(b.t); b.t = setTimeout(function () { b.classList.remove('ok'); $('copied').textContent = ''; }, 1800); };
  if (navigator.clipboard && isSecureContext) navigator.clipboard.writeText(t).then(ok, old); else old();
  function old() { var i = d.createElement('textarea'); i.value = t; i.style.cssText = 'position:fixed;opacity:0'; d.body.appendChild(i); i.select(); try { if (d.execCommand('copy')) ok(); } catch (e) {} i.remove(); b.focus({ preventScroll: true }); }
});

/* ---------- pages are typeset here, so the text stays editable in the HTML ---------- */
var data = JSON.parse($('book-pages').textContent), PW = lean ? 1024 : 1152, PH = Math.round(PW * 9.0 / 6.05), kept = null, type = 29.5; /* type: size of the text on the hero pages, in 1/768 of the page width */
function sheets() { /* a computer keeps them, a phone typesets them again: its memory is small */
  if (kept) return kept;
  var urls = data.spreads.map(function (s) { return s.left; }).filter(Boolean), out = [], k = 0;
  var fonts = d.fonts ? Promise.race([Promise.all(['700 40px "Playfair Display"', '400 40px "Playfair Display"', '600 40px "Cormorant SC"', '400 40px "Marck Script"'].map(function (f) { return d.fonts.load(f, 'Мія ADRIANA'); })).catch(function () {}), new Promise(function (ok) { setTimeout(ok, 4000); })]) : 0;
  var p = Promise.all([Promise.all(urls.concat(['assets/p-roses.webp', data.title, 'assets/ornament.webp', 'assets/zayets.webp']).map(K.img)), fonts]).then(function (r) {
    var im = r[0], n = urls.length, q = rest1().then(function () { out.push({ key: 'end', canvas: vow(im[n], im[n + 3]) }); });
    data.spreads.forEach(function (s, i) { q = q.then(rest1).then(function () { /* one page at a time, so the chains never stumble */
      if (s.left) out.push({ key: 'b' + (i - 1), canvas: photo(im[k++]) });
      out.push({ key: 'f' + i, canvas: paper(s.right, i, im[n + 1], im[n + 2]) });
    }); });
    return q.then(function () { return out; });
  });
  if (!small) { kept = p; p.catch(function () { kept = null; }); } return p;
}
function sheet() { var c = d.createElement('canvas'); c.width = PW; c.height = PH; c.getContext('2d', CPU); return c; }
var CPU = { willReadFrequently: true }; /* the pages live in ordinary memory: a restart of the video card does not wipe them */
function photo(im) { /* in its own size: enlarging it would only take memory */
  var c = d.createElement('canvas'), x = c.getContext('2d', CPU), w = c.width = Math.min(im.width, PW), h = c.height = Math.round(w * PH / PW), s = Math.max(w / im.width, h / im.height);
  x.drawImage(im, (w - im.width * s) / 2, (h - im.height * s) / 2, im.width * s, im.height * s);
  return c;
}
/* inside the cover: the mask among dark roses and the phrase under it */
function vow(roses, hare) {
  var c = sheet(), x = c.getContext('2d'), m = PW / 2, s = Math.max(PW / roses.width, PH / roses.height), w = PW * .47, h = w * hare.height / hare.width, y = PH * .13, g, f = PW * .079, l = [], t = '';
  x.fillStyle = '#080204'; x.fillRect(0, 0, PW, PH); x.globalAlpha = .82; x.drawImage(roses, (PW - roses.width * s) / 2, (PH - roses.height * s) / 2, roses.width * s, roses.height * s); x.globalAlpha = 1;
  g = x.createRadialGradient(m, y + h * .55, PW * .06, m, y + h * .55, PW * .62); g.addColorStop(0, 'rgba(150,14,28,.78)'); g.addColorStop(.5, 'rgba(50,5,12,.62)'); g.addColorStop(1, 'rgba(8,2,4,.15)'); x.fillStyle = g; x.fillRect(0, 0, PW, PH);
  g = x.createLinearGradient(0, PH * .55, 0, PH); g.addColorStop(0, 'rgba(8,2,4,0)'); g.addColorStop(.3, 'rgba(8,2,4,.74)'); g.addColorStop(.75, 'rgba(8,2,4,.74)'); g.addColorStop(1, 'rgba(8,2,4,.3)'); x.fillStyle = g; x.fillRect(0, 0, PW, PH);
  x.shadowColor = 'rgba(255,70,84,.85)'; x.shadowBlur = PW * .035; x.drawImage(hare, m - w / 2, y, w, h); x.shadowBlur = 0; x.globalCompositeOperation = 'lighter'; x.globalAlpha = .45; x.drawImage(hare, m - w / 2, y, w, h); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
  x.font = '400 ' + f + 'px "Marck Script","Playfair Display",serif'; x.textAlign = 'center'; x.fillStyle = '#f9e9df'; x.shadowColor = '#000'; x.shadowBlur = PW * .012;
  data.vow.split(' ').forEach(function (b) { var q = t ? t + ' ' + b : b; if (t && x.measureText(q).width > PW * .78) { l.push(t); t = b; } else t = q; }); l.push(t);
  l.forEach(function (q, i) { x.fillText(q, m, PH * .715 + (i - (l.length - 3) / 2) * f * 1.24); }); return c;
}
/* where a Ukrainian word may be divided: every part has a vowel and at least three letters. Other languages mark the places with a soft hyphen */
function parts(b) {
  var o = [], V = /[аеєиіїоуюя]/i, C = /[бвгґджзклмнпрстфхцчшщ]/i, k, last = 0, L = b.search(/[^А-Яа-яЄєІіЇїҐґ’]*$/), F = b.search(/[А-Яа-яЄєІіЇїҐґ]/);
  if (/.-./.test(b)) { k = b.indexOf('-') + 1; return [b.slice(0, k), b.slice(k)]; }
  if (b.indexOf('\u00ad') > 0) return b.split('\u00ad');
  for (k = F + 3; k <= L - 3; k++) {
    var p = b[k - 1], n = b[k], m = b[k + 1]; if (!C.test(n) || !V.test(m) || !(V.test(p) || C.test(p) && V.test(b[k - 2]) || /[ьй]/.test(p)) || /[лр]/i.test(n) && /[бпвгґкхтдф]/i.test(p)) continue;
    if (k - last < 3 || !V.test(b.slice(last, k)) || !V.test(b.slice(k, L))) continue; o.push(b.slice(last, k)); last = k;
  }
  o.push(b.slice(last)); return o;
}
/* book setting: the breaks with the least total slack win, a divided word costs a little */
function wrap(x, t, w, first) {
  var a = [], i, j, o = [], W = function (q) { return x.measureText(q).width; }, sp = W(' '), hy = W('-');
  t.split(' ').forEach(function (b) { parts(b).forEach(function (q, k, all) { a.push({ t: q, w: W(q), end: k === all.length - 1 }); }); });
  var n = a.length, best = [0], from = [0];
  for (i = 1; i <= n; i++) {
    best[i] = Infinity; var cut = !a[i - 1].end && !/-$/.test(a[i - 1].t), l = cut ? hy : 0, gaps = 0;
    for (j = i - 1; j >= 0; j--) {
      l += a[j].w; if (j < i - 1 && a[j].end) { l += sp; gaps++; }
      var room = j ? w : w - first; if (l > room) break;
      var c = best[j] + (i === n ? 0 : Math.pow((room - l) / Math.max(gaps, 1) / sp, 2) * 10 + (!cut ? 0 : 6 + (j && !a[j - 1].end ? 12 : 0)) + (i > n - 3 ? 20 : 0));
      if (c < best[i]) { best[i] = c; from[i] = j; }
    }
  }
  for (i = n; i > 0; i = from[i]) { var line = ['']; for (j = from[i]; j < i; j++) { line[line.length - 1] += a[j].t; if (j < i - 1 && a[j].end) line.push(''); } if (!a[i - 1].end && !/-$/.test(a[i - 1].t)) line[line.length - 1] += '-'; o.unshift(line); }
  return o;
}
var SEAL = [.868, .93]; /* where the link sits on the page */
function paper(p, i, name, orn) {
  var c = sheet(), x = c.getContext('2d'), u = PW / 768, m = PW / 2, y;
  x.fillStyle = '#eadcc4'; x.fillRect(0, 0, PW, PH);
  var gr = x.createRadialGradient(m, PH * .45, PW * .2, m, PH * .5, PH * .72); gr.addColorStop(0, 'rgba(255,246,226,.55)'); gr.addColorStop(1, 'rgba(120,70,40,.28)'); x.fillStyle = gr; x.fillRect(0, 0, PW, PH);
  for (var k = 0; k < 2600; k++) { x.fillStyle = 'rgba(' + (k % 2 ? '90,55,30' : '255,250,235') + ',' + (Math.random() * .09) + ')'; x.fillRect(Math.random() * PW, Math.random() * PH, 1 + Math.random() * 5, 1); }
  x.textAlign = 'center'; x.fillStyle = '#1c0f0d';
  if (p.type === 'title') {
    x.font = '400 ' + 42 * u + 'px "Playfair Display",serif'; if ('letterSpacing' in x) x.letterSpacing = 8 * u + 'px'; x.fillText(data.author, m, 200 * u);
    var w = 620 * u; x.drawImage(name, m - w / 2, 350 * u, w, w * name.height / name.width);
    x.font = '600 ' + 36 * u + 'px "Cormorant SC",serif'; data.genre.forEach(function (g, n) { x.fillText(g, m, (780 + n * 50) * u); });
    x.fillStyle = '#9c0d16'; x.font = '700 ' + 40 * u + 'px "Playfair Display",serif'; x.fillText(data.age, m, 1010 * u);
    return c;
  }
  /* a hero: the name, the flowers under it, the text */
  x.fillStyle = '#9c0d16'; x.font = '700 ' + 74 * u + 'px "Playfair Display",serif'; x.fillText(p.head, m, 134 * u); x.fillStyle = '#1c0f0d';
  var ow = 430 * u, oh = ow * orn.height / orn.width, w = 632 * u, fs = type * u, lh = fs * 1.38;
  x.globalAlpha = .9; x.drawImage(orn, m - ow / 2, 156 * u, ow, oh); x.globalAlpha = 1;
  x.font = '400 ' + fs + 'px "Playfair Display",serif'; x.textAlign = 'left'; y = 156 * u + oh + fs * 1.6;
  wrap(x, p.text, w, w * .06).forEach(function (a, n, all) {
    var x0 = m - w / 2 + (n ? 0 : w * .06), s = a.reduce(function (q, b) { return q + x.measureText(b).width; }, 0), g = n === all.length - 1 ? x.measureText(' ').width : (m + w / 2 - x0 - s) / (a.length - 1);
    a.forEach(function (b) { x.fillText(b, x0, y); x0 += x.measureText(b).width + g; }); y += lh;
  });
  if (p.link) { /* a small seal; the link itself lies over it (#ig) */
    x.save(); x.translate(PW * SEAL[0], PH * SEAL[1]); x.scale(u, u); x.strokeStyle = x.fillStyle = '#9c0d16'; x.lineWidth = 2.4; x.beginPath(); x.arc(0, 0, 42, 0, 7); x.stroke(); x.lineWidth = .9; x.beginPath(); x.arc(0, 0, 37.5, 0, 7); x.stroke(); x.scale(1.36, 1.36); x.translate(-20, -20);
    [].forEach.call(d.querySelectorAll('#i-ig path'), function (q) { x.fill(new Path2D(q.getAttribute('d'))); }); x.restore();
  }
  x.textAlign = 'center'; x.fillStyle = 'rgba(28,15,13,.7)'; x.font = '400 ' + 26 * u + 'px "Playfair Display",serif'; x.fillText(String(i * 2 + 1), m, PH - 54 * u);
  return c;
}

/* ---------- reading mode: always the whole spread. A tap on a page enlarges it for reading, another tap or the cross brings the spread back ---------- */
var open = false, at = 0, dots = $('dots'), busy = 0, zoom = 0, pan = 0, last = data.spreads.length - 1; /* zoom: 0 the spread, -1 the left page, 1 the right one */
var rxName = $('rx').getAttribute('aria-label');
function tallScreen() { return innerWidth / innerHeight < .95; }
function setViews() { dots.innerHTML = data.spreads.map(function () { return '<i></i>'; }).join(''); }
function show() {
  var s = data.spreads[at].right; book.go(at); book.side(zoom || 1); book.pan(pan); book.zoom(zoom);
  [].forEach.call(dots.children, function (e, i) { e.className = i === at ? 'on' : ''; });
  $('rp').disabled = at === 0 && zoom !== 1; $('rn').disabled = at === last && zoom !== -1; $('rx').setAttribute('aria-label', zoom ? $('rx').dataset.small : rxName);
  seal(s); $('say').textContent = !at && zoom < 0 ? data.vow : s.type ? $('say').dataset.title : s.head + '. ' + s.text;
}
/* the link on the page of Mia. On a small spread it would be too tiny to hit: there it wakes up with the enlarged page */
function seal(s) {
  var ig = $('ig'), on = !!s.link && (zoom > 0 || !zoom && !tallScreen()); ig.hidden = !on; if (!on) return;
  var A = zoom ? K.leaf(1) : K.spread(), flat = window.MiaBookLite && book instanceof window.MiaBookLite, x = zoom ? SEAL[0] - .5 : SEAL[0] * (flat ? 1 : 1.046);
  ig.href = s.link; ig.setAttribute('aria-label', s.linkLabel); ig.title = s.linkLabel; ig.style.left = innerWidth / 2 + A.s * 6.05 * x + 'px'; ig.style.top = A.y + (zoom ? pan : 0) + A.s * 9.19 * (SEAL[1] - .5) + 'px'; ig.style.setProperty('--r', A.s * .76 + 'px');
}
function enlarge(side) { zoom = side; if (side > 0 && at === last) read = true; pan = side ? K.leaf(side).over : 0; show(); } /* a page taller than the screen begins with its first line */
function openBook() {
  if (!book || open || performance.now() < busy) return; open = true; read = false; at = zoom = pan = 0; setViews();
  cv.classList.add('fix'); root.classList.add('lock', 'reading'); page.inert = true; reader.hidden = false; book.resize(); book.pause(false);
  book.paged.then(function () { if (open && book) { book.openBook(); show(); } }, function () { if (book) { book.paged = sheets().then(book.pages); closeBook(); } });
  $('rx').focus({ preventScroll: true });
}
function closeBook() {
  if (!open || !book) return; open = false; zoom = pan = 0; busy = performance.now() + 1700; book.closeBook(); reader.hidden = true; root.classList.remove('reading');
  setTimeout(function () { if (open) return; cv.classList.remove('fix'); root.classList.remove('lock'); page.inert = false; if (book) { book.resize(); book.pause(!awake()); } btn.focus({ preventScroll: true }); }, reduce ? 450 : 1500);
}
function back1() { if (zoom) enlarge(0); else closeBook(); }
/* the last page is the end of the book: a tap on it closes the book, and it goes back to its place. On a small screen the first tap still enlarges the page to be read, the next one closes */
var read = false;
function move(n) { /* enlarged pages are turned one by one */
  if (!book || !open) return; if (zoom && zoom !== n) return enlarge(n); var t = at + n; if (t < 0 || t > last) return; at = t; if (zoom) enlarge(-n); else show();
}
$('rx').addEventListener('click', back1);
$('rn').addEventListener('click', function () { move(1); }); $('rp').addEventListener('click', function () { move(-1); });
var pad = $('pad'), q = null;
pad.addEventListener('pointerdown', function (e) { q = { x: e.clientX, y: e.clientY, pan: pan, id: e.pointerId }; try { pad.setPointerCapture(e.pointerId); } catch (x) {} });
pad.addEventListener('pointermove', function (e) {
  if (!q || !zoom || e.pointerId !== q.id) return; var o = K.leaf(zoom).over, dx = e.clientX - q.x, dy = e.clientY - q.y; if (!o || Math.abs(dy) < 6 || Math.abs(dx) > Math.abs(dy)) return;
  pan = Math.max(-o, Math.min(o, q.pan + dy)); book.pan(pan); seal(data.spreads[at].right);
});
pad.addEventListener('pointercancel', function () { q = null; });
pad.addEventListener('pointerup', function (e) {
  if (!q) return; var dx = e.clientX - q.x, dy = e.clientY - q.y; q = null;
  if (Math.abs(dx) > 34 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
  else if (dy > 90 && !zoom) closeBook();
  else if (Math.abs(dx) + Math.abs(dy) < 12) {
    if (zoom) { if (zoom > 0 && at === last) closeBook(); else enlarge(0); }
    else if (e.pointerType === 'mouse' && !tallScreen()) { if (e.clientX <= innerWidth * .38) move(-1); else if (at === last) closeBook(); else move(1); }
    else { var A = K.spread(), x = e.clientX - innerWidth / 2; if (Math.abs(x) < A.s * 6.5 && Math.abs(e.clientY - A.y) < A.s * 5) { if (x > 0 && at === last && read) closeBook(); else enlarge(x < 0 ? -1 : 1); } }
  }
});
addEventListener('keydown', function (e) { if (!open) return; if (e.key === 'Escape') back1(); if (e.key === 'ArrowRight') move(1); if (e.key === 'ArrowLeft') move(-1); });
addEventListener('resize', function () { if (open && book) enlarge(zoom); });

/* ---------- getting ready, in the order it will be seen ---------- */
function rest() { /* what may come a little later, if the gate was opened very quickly */
  if (rest.done) return; rest.done = true;
  [].forEach.call(d.querySelectorAll('img[loading=lazy]'), function (i) { i.loading = 'eager'; });
  dressed = true; if (trio) trio.dress(); perch(); if (wings) { sky().ready(function () {}); sky().ready(function () {}, 1); }
  ['assets/poviazka.webp', 'assets/trojandy.webp'].forEach(function (u) { K.img(u).catch(function () {}); });
  var z = $('vol').querySelector('img'), warm = function () { spare(function () { if (warmHare) warmHare(); spare(function () { if (warmPhoto) warmPhoto(); }); }); }; if (z.complete && z.naturalWidth) warm(); else z.addEventListener('load', warm, { once: true });
}
var first = startTrio(); need(first.then(rest1, rest1).then(startBook)).then(rest, rest);
if (window.__yes) yes();
if (/[?&]debug/.test(location.search)) window.__mia = function () { return { level: K.level, card: K.card, gate: [got, must.length], opened: opened, sick: sick, plan: plan, print: printed, book: book, trio: trio, pick: pick, air: air, side: side, flutter: flutter }; };
})();
