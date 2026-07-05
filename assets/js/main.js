/* =================================================================
   ПОРТФОЛИО — интерактив (ванильный JS)
   ================================================================= */
(function () {
  'use strict';

  /* --- мобильное меню --- */
  var burger = document.getElementById('burger');
  var links = document.getElementById('navLinks');
  if (burger && links) {
    burger.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        links.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* --- reveal при скролле --- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* --- счётчики в hero --- */
  var counters = document.querySelectorAll('.hero__stats b[data-count]');
  var runCount = function (el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0, start = null, dur = 1200;
    var step = function (ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window && counters.length) {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { runCount(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* --- ротатор слова в заголовке --- */
  var word = document.querySelector('.rotator__word');
  if (word) {
    var words = ['продают', 'запоминаются', 'работают', 'приводят заявки'];
    var i = 0;
    setInterval(function () {
      word.classList.add('swap');
      setTimeout(function () {
        i = (i + 1) % words.length;
        word.textContent = words[i];
        word.classList.remove('swap');
      }, 300);
    }, 2400);
  }

  /* --- фильтр работ --- */
  var chips = document.querySelectorAll('.filter .chip');
  var works = document.querySelectorAll('#worksGrid .work');
  function applyFilter(f) {
    chips.forEach(function (c) { c.classList.toggle('is-active', c.getAttribute('data-filter') === f); });
    works.forEach(function (w) {
      var cats = (w.getAttribute('data-cat') || '').split(' ');
      var show = f === 'all' || cats.indexOf(f) !== -1;
      if (show) { w.removeAttribute('data-hidden'); } else { w.setAttribute('data-hidden', ''); }
    });
  }
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () { applyFilter(chip.getAttribute('data-filter')); });
  });

  /* --- кнопки-переходы к работам с фильтром (зоны направлений) --- */
  document.querySelectorAll('[data-jump]').forEach(function (el) {
    el.addEventListener('click', function () {
      applyFilter(el.getAttribute('data-jump'));
      var t = document.getElementById('raboty');
      if (t) t.scrollIntoView({ behavior: 'smooth' });
    });
  });

  /* --- 3D-tilt в wow-зоне --- */
  var tilt = document.getElementById('tilt');
  if (tilt) {
    var tcard = tilt.querySelector('.tilt__card');
    tilt.addEventListener('mousemove', function (e) {
      var r = tilt.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      tcard.style.transform = 'rotateY(' + ((px - .5) * 16) + 'deg) rotateX(' + ((.5 - py) * 16) + 'deg)';
      tcard.style.setProperty('--mx', (px * 100) + '%');
      tcard.style.setProperty('--my', (py * 100) + '%');
    });
    tilt.addEventListener('mouseleave', function () { tcard.style.transform = 'rotateY(0) rotateX(0)'; });
  }

  /* --- демо-калькулятор в функциональной зоне --- */
  var calc = document.getElementById('calc');
  if (calc) {
    var totalEl = document.getElementById('calcTotal');
    var fmt = function (n) { return n.toLocaleString('ru-RU') + ' ₽'; };
    var recalc = function () {
      var base = 0, add = 0;
      var t = calc.querySelector('[data-group="type"] .is-active');
      if (t) base = parseInt(t.getAttribute('data-val'), 10) || 0;
      calc.querySelectorAll('[data-group="add"] .is-active').forEach(function (b) { add += parseInt(b.getAttribute('data-val'), 10) || 0; });
      if (totalEl) totalEl.textContent = fmt(base + add);
    };
    calc.querySelectorAll('[data-group="type"] .calc__opt').forEach(function (b) {
      b.addEventListener('click', function () {
        calc.querySelectorAll('[data-group="type"] .calc__opt').forEach(function (x) { x.classList.remove('is-active'); });
        b.classList.add('is-active'); recalc();
      });
    });
    calc.querySelectorAll('[data-group="add"] .calc__opt').forEach(function (b) {
      b.addEventListener('click', function () { b.classList.toggle('is-active'); recalc(); });
    });
    recalc();
  }

  /* --- клик по всей карточке работы → открыть сайт (демо) --- */
  works.forEach(function (w) {
    w.style.cursor = 'pointer';
    w.addEventListener('click', function (e) {
      if (e.target.closest('a')) return; // клик по «Демо»/«Код» обрабатывается сам
      var link = w.querySelector('.link-demo') || w.querySelector('.link-code');
      if (link && link.href) window.open(link.href, '_blank', 'noopener');
    });
  });

  /* --- кнопки-контакты без ссылки (заглушки) --- */
  var toast = document.getElementById('toast');
  var tt;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg; toast.hidden = false; void toast.offsetWidth; toast.classList.add('show');
    clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('show'); setTimeout(function () { toast.hidden = true; }, 300); }, 3200);
  }
  document.querySelectorAll('[data-todo]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      if (b.getAttribute('href') === '#') {
        e.preventDefault();
        showToast('Впиши сюда ссылку (' + b.getAttribute('data-todo') + ') — Денис подскажет Клоду 🙂');
      }
    });
  });

  /* --- год --- */
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
