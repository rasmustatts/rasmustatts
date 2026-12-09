(function () {
  // Galleri + lightbox (bilderna finns i HTML-koden, scriptet lägger bara till klick)
  var tiles = Array.prototype.slice.call(document.querySelectorAll('.gal .tile'));
  var lb = document.getElementById('lb');
  if (lb && tiles.length) {
    var img = document.getElementById('lb-img'), title = document.getElementById('lb-title'), pos = document.getElementById('lb-pos');
    var cur = 0, last = null;
    tiles.forEach(function (b, i) { b.addEventListener('click', function () { last = b; show(i); }); });
    function show(i) {
      cur = (i + tiles.length) % tiles.length;
      var t = tiles[cur], ti = t.querySelector('img');
      img.src = t.getAttribute('data-full'); img.alt = ti ? ti.alt : '';
      title.textContent = t.getAttribute('data-title') + ' · ' + t.getAttribute('data-place');
      pos.textContent = (cur + 1) + ' / ' + tiles.length;
      if (!lb.classList.contains('open')) { lb.classList.add('open'); document.body.style.overflow = 'hidden'; lb.querySelector('.lb-x').focus(); }
    }
    function close() { lb.classList.remove('open'); document.body.style.overflow = ''; if (last) last.focus(); }
    lb.querySelectorAll('[data-close]').forEach(function (el) { el.addEventListener('click', close); });
    document.getElementById('lb-prev').addEventListener('click', function () { show(cur - 1); });
    document.getElementById('lb-next').addEventListener('click', function () { show(cur + 1); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
    });
    var tx = null;
    lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); tx = null; });
  }

  // Idé → skiss → hud, styrs av scrollen
  (function () {
    var sec = document.getElementById('process');
    if (!sec) return;
    sec.classList.add('pin');
    var track = sec.querySelector('.proc-track'), steps = sec.querySelectorAll('.pstep'), words = sec.querySelectorAll('.pw'), bars = sec.querySelectorAll('.pbar b'), last = -1, tick = false;
    function upd() {
      tick = false;
      var r = track.getBoundingClientRect(), total = r.height - (innerHeight - 76);
      var pr = Math.min(1, Math.max(0, -r.top / (total || 1)));
      var st = Math.min(2, Math.floor(pr * 3.0001));
      bars.forEach(function (b, i) { b.style.setProperty('--p', Math.min(1, Math.max(0, pr * 3 - i)).toFixed(3)); });
      if (st === last) return; last = st;
      steps.forEach(function (el, i) { el.classList.toggle('on', i === st); el.classList.toggle('done', i < st); });
      words.forEach(function (w, i) { w.classList.toggle('on', i <= st); });
    }
    addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener('resize', upd); upd();
  })();

  // Aktiv länk i menyn
  (function () {
    var map = { verk: 'verk', 'om-mig': 'om-mig', event: 'event', vagnen: 'event', recensioner: 'recensioner', faq: 'faq' };
    var links = document.querySelectorAll('.navlink, #drop a');
    var secs = document.querySelectorAll('main > section'), cur = null, t = false;
    if (!document.getElementById('verk')) return;
    function spy() {
      t = false;
      var y = innerHeight * 0.35, id = null;
      for (var i = 0; i < secs.length; i++) { var r = secs[i].getBoundingClientRect(); if (r.top <= y && r.bottom > y) { id = map[secs[i].id] || null; break; } }
      if (id === cur) return; cur = id;
      links.forEach(function (a) { var on = id && a.getAttribute('href') === '#' + id; a.classList.toggle('active', !!on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    }
    addEventListener('scroll', function () { if (!t) { t = true; requestAnimationFrame(spy); } }, { passive: true });
    addEventListener('resize', spy); spy();
  })();

  var yr = document.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();

  // Mobilmeny
  var mb = document.getElementById('menu-btn'), dr = document.getElementById('drop');
  function setMenu(o) { if (!dr) return; dr.classList.toggle('open', o); mb.setAttribute('aria-expanded', o ? 'true' : 'false'); mb.setAttribute('aria-label', o ? 'Stäng meny' : 'Öppna meny'); }
  if (mb && dr) {
    mb.addEventListener('click', function (e) { e.stopPropagation(); setMenu(!dr.classList.contains('open')); });
    dr.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('click', function (e) { if (dr.classList.contains('open') && !document.getElementById('hdr').contains(e.target)) setMenu(false); });
  }

  // Boka-val: DM, mejl eller telefon
  var bk = document.getElementById('book'), lastB = null;
  if (bk) {
    function openBook(e) { e.preventDefault(); setMenu(false); lastB = e.currentTarget; bk.classList.add('open'); document.body.style.overflow = 'hidden'; bk.querySelector('.choice').focus(); }
    function closeBook() { bk.classList.remove('open'); document.body.style.overflow = ''; if (lastB) lastB.focus(); }
    document.querySelectorAll('[data-book]').forEach(function (b) { b.addEventListener('click', openBook); });
    bk.querySelectorAll('[data-bclose]').forEach(function (b) { b.addEventListener('click', closeBook); });
    bk.querySelectorAll('.choice').forEach(function (c) { c.addEventListener('click', function () { setTimeout(closeBook, 300); }); });
    document.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; if (bk.classList.contains('open')) closeBook(); if (dr && dr.classList.contains('open')) { setMenu(false); mb.focus(); } });
  }
})();
