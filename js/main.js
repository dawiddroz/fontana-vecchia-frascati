/* ============================================================
   Ristorante Fontana Vecchia — main.js (non-GSAP)
   ============================================================ */
(function () {
  'use strict';

  /* ---------- Orari (indicativi da GMaps 09/08/2026) ----------
     Index 0 = Domenica (getDay JS). [apertura, chiusura] in ore decimali */
  var HOURS = [
    [12.5, 15, 19.5, 23],       // 0 = Domenica (GMaps 09/08: apre alle 12:30)
    [12.5, 15, 19.5, 23],       // 1 = Lunedì
    [12.5, 15, 19.5, 23],       // 2 = Martedì
    [12.5, 15, 19.5, 23],       // 3 = Mercoledì
    [12.5, 15, 19.5, 23],       // 4 = Giovedì
    [12.5, 15, 19.5, 23],       // 5 = Venerdì
    [12.5, 15, 19.5, 23],       // 6 = Sabato
    [12.5, 15, 19.5, 23]        // 7 = Domenica
  ];
  var DAY_NAMES = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica'];

  function formatHour(h) {
    var m = Math.round((h - Math.floor(h)) * 60);
    return Math.floor(h) + ':' + (m < 10 ? '0' : '') + m;
  }

  function statusText(now) {
    var day = now.getDay();          // 0 = Domenica
    var slot = HOURS[day];
    var hm = now.getHours() + now.getMinutes() / 60;
    if (!slot) return 'Chiuso oggi — chiama per gli orari';
    if (hm >= slot[0] && hm < slot[1]) return 'Aperto ora — chiudiamo alle ' + formatHour(slot[1]);
    if (hm >= slot[2] && hm < slot[3]) return 'Aperto ora — chiudiamo alle ' + formatHour(slot[3]);
    if (hm < slot[0]) return 'Apriamo oggi alle ' + formatHour(slot[0]);
    if (hm < slot[2]) return 'Riapriamo oggi alle ' + formatHour(slot[2]);
    // domani
    var nd = DAY_NAMES[(day + 1) % 7];
    var nslot = HOURS[(day + 1) % 7];
    return nslot ? 'Riapriamo ' + nd + ' alle ' + formatHour(nslot[0]) : 'Chiuso — chiama per gli orari';
  }

  function updateStatus() {
    var now = new Date();
    var txt = statusText(now);
    var open = txt.indexOf('Aperto ora') === 0;
    var pill = document.getElementById('statusPill');
    var hero = document.getElementById('heroStatus');
    if (pill) {
      pill.querySelector('#statusText').textContent = txt;
      pill.classList.toggle('is-closed', !open);
    }
    if (hero) {
      hero.querySelector('#heroStatusText').textContent = txt;
    }
  }
  updateStatus();
  setInterval(updateStatus, 60000);

  /* ---------- Riga oggi nella tabella orari ---------- */
  (function highlightToday() {
    var jsDay = new Date().getDay();          // 0 = Domenica
    var dataDay = jsDay === 0 ? 7 : jsDay;    // tabella: 1 = Lunedì ... 7 = Domenica
    var rows = document.querySelectorAll('.hours-table tr[data-day]');
    rows.forEach(function (row) {
      if (parseInt(row.getAttribute('data-day'), 10) === dataDay) {
        row.classList.add('is-today');
      }
    });
  })();

  /* ---------- Burger menu ---------- */
  var burger = document.getElementById('navBurger');
  var menu = document.getElementById('navMenu');
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = menu.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Chiudi menu' : 'Apri menu');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        menu.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- Counters (IntersectionObserver + rAF) ---------- */
  function initCounters() {
    var els = document.querySelectorAll('.counter');
    if (!els.length) return;
    els.forEach(function (el) {
      var target = parseFloat(el.getAttribute('data-count'));
      var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
      var suffix = el.getAttribute('data-suffix') || '';
      var done = false;
      var io = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !done) {
            done = true;
            obs.disconnect();
            var start = performance.now();
            function tick() {
              var p = Math.min((performance.now() - start) / 1500, 1);
              var v = target * (1 - Math.pow(1 - p, 3));
              el.textContent = v.toFixed(decimals) + suffix;
              if (p < 1) {
                requestAnimationFrame(tick);
              } else {
                el.textContent = target.toFixed(decimals) + suffix;
              }
            }
            requestAnimationFrame(tick);
          }
        });
      }, { threshold: 0.3 });
      io.observe(el);
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCounters);
  } else {
    initCounters();
  }

  /* ---------- Carousel recensioni (autoplay 5s) ---------- */
  var track = document.getElementById('reviewsTrack');
  var dotsWrap = document.getElementById('reviewsDots');
  if (track && dotsWrap) {
    var cards = track.children;
    var total = cards.length;
    var idx = 0;
    var timer = null;
    var dots = [];

    for (var d = 0; d < total; d++) {
      (function (i) {
        var btn = document.createElement('button');
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-label', 'Recensione ' + (i + 1));
        btn.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
        btn.addEventListener('click', function () {
          goTo(i);
          restart();
        });
        dotsWrap.appendChild(btn);
        dots.push(btn);
      })(d);
    }

    function goTo(i) {
      idx = (i + total) % total;
      track.style.transform = 'translateX(-' + idx * 100 + '%)';
      dots.forEach(function (btn, j) {
        btn.setAttribute('aria-selected', j === idx ? 'true' : 'false');
      });
    }

    function restart() {
      if (timer) clearInterval(timer);
      timer = setInterval(function () { goTo(idx + 1); }, 5000);
    }

    var startX = null;
    track.addEventListener('touchstart', function (e) {
      startX = e.touches[0].clientX;
      if (timer) clearInterval(timer);
    }, { passive: true });
    track.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) >= 40) {
        goTo(dx < 0 ? idx + 1 : idx - 1);
      }
      startX = null;
      restart();
    }, { passive: true });

    var carousel = document.getElementById('reviewsCarousel');
    carousel.addEventListener('mouseenter', function () {
      if (timer) clearInterval(timer);
    });
    carousel.addEventListener('mouseleave', restart);

    restart();
  }

  /* ---------- Cookie banner + mappa differita ---------- */
  var banner = document.getElementById('cookieBanner');
  var mapFrame = document.getElementById('mapFrame');
  function loadMap() {
    if (mapFrame && !mapFrame.getAttribute('src')) {
      mapFrame.setAttribute('src', mapFrame.getAttribute('data-src'));
    }
  }
  if (banner) {
    var consent = null;
    try { consent = localStorage.getItem('maps_consent'); } catch (e) {}
    if (consent === '1') {
      banner.style.display = 'none';
      loadMap();
    } else {
      banner.style.display = 'block';
    }
    document.getElementById('cookieAccept').addEventListener('click', function () {
      try { localStorage.setItem('maps_consent', '1'); } catch (e) {}
      banner.style.display = 'none';
      loadMap();
    });
    document.getElementById('cookieDecline').addEventListener('click', function () {
      try { localStorage.setItem('maps_consent', '0'); } catch (e) {}
      banner.style.display = 'none';
    });
  }

  /* ---------- Sticky CTA mobile ---------- */
  var sticky = document.getElementById('stickyCta');
  if (sticky) {
    var footer = document.querySelector('.footer');
    var hero = document.querySelector('.hero');
    function onScroll() {
      var show = window.scrollY > 300;
      if (footer) {
        var fr = footer.getBoundingClientRect();
        if (fr.top < window.innerHeight && fr.bottom > 0) show = false;
      }
      sticky.classList.toggle('visible', show);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    if (hero && hero.offsetHeight) {
      window.addEventListener('load', onScroll);
    }
  }

  /* ---------- Lightbox gallery ---------- */
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  if (lightbox && lbImg) {
    var items = [];
    var current = 0;
    document.querySelectorAll('#gallery img[data-gallery]').forEach(function (img) {
      items.push(img.getAttribute('data-gallery'));
    });
    function openLb(i) {
      current = (i + items.length) % items.length;
      lbImg.setAttribute('src', items[current]);
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
    function closeLb() {
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
    }
    document.querySelectorAll('#gallery img[data-gallery]').forEach(function (img, i) {
      img.addEventListener('click', function () { openLb(i); });
    });
    document.getElementById('lbClose').addEventListener('click', closeLb);
    document.getElementById('lbPrev').addEventListener('click', function () { openLb(current - 1); });
    document.getElementById('lbNext').addEventListener('click', function () { openLb(current + 1); });
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLb();
    });
    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') openLb(current - 1);
      if (e.key === 'ArrowRight') openLb(current + 1);
    });
  }

  /* ---------- Safety net 4s (gated su __gsapReady) ---------- */
  setTimeout(function () {
    if (window.__gsapReady) return;
    var els = document.querySelectorAll('.reveal, .hero__badge, .hero__title .word span, .hero__sub, .hero__status, .hero__cta, .hero__stats, .hero__scroll, .dish-card, .review-card');
    els.forEach(function (el) {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
  }, 4000);
})();
