/* languages: one that is not ready yet says so when it is tapped; a ready one opens at the same section */
(function () {
  'use strict';
  var box = document.querySelector('.lang'), t = 0; if (!box) return;
  function shut() { clearTimeout(t); [].forEach.call(box.querySelectorAll('.tap'), function (b) { b.classList.remove('tap'); }); }
  box.addEventListener('click', function (e) {
    var b = e.target.closest('.soon'), a = e.target.closest('a'), at = ''; shut();
    if (b) { b.classList.add('tap'); b.setAttribute('aria-label', (b.dataset.name || b.textContent) + ': ' + b.dataset.soon); t = setTimeout(shut, 1900); }
    if (!a) return;
    [].forEach.call(document.querySelectorAll('main > [id]'), function (s) { if (s.getBoundingClientRect().top < innerHeight / 2) at = s.id; });
    if (at && at !== 'top') a.hash = at;
  });
})();
