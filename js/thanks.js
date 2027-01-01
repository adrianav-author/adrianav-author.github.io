/* the page of thanks: the same butterfly sits on the button and flies off at the first touch; the light follows the pointer */
(function () {
'use strict';
var b = document.getElementById('home'), still = matchMedia('(prefers-reduced-motion: reduce)').matches, side = null, air = null;
if (!b) return;
/* back to the very page the reader came from: same place, the 18+ question is not asked twice, nothing to load again */
var from = document.referrer.split(/[?#]/)[0];
[].forEach.call(document.querySelectorAll('.brand,#home'), function (a) { a.addEventListener('click', function (e) { if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || history.length < 2 || !from) return; if (from !== a.href && from + a.getAttribute('href') !== a.href) return; e.preventDefault(); history.back(); }); });
b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); b.style.setProperty('--x', e.clientX - r.left + 'px'); b.style.setProperty('--y', e.clientY - r.top + 'px'); });
if (still || !window.MiaSide || !window.MiaAir) return;
side = new MiaSide(document.getElementById('perch-b'), document.getElementById('perch-i'));
function fly() { if (side.state()[2]) return; side.leave(air || (air = new MiaAir())); }
b.addEventListener('pointerenter', fly); b.addEventListener('focus', function () { if (b.matches(':focus-visible')) fly(); });
})();
