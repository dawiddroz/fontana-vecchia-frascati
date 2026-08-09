/* ============================================================
   Ristorante Fontana Vecchia — animations.js (GSAP + Lenis)
   ============================================================ */
(function () {
  'use strict';

  /* ---------- Lenis — UNA istanza, retry-loop ---------- */
  (function initLenis() {
    if (typeof Lenis === 'undefined') {
      if (window.__lenisRetries === undefined) window.__lenisRetries = 0;
      if (++window.__lenisRetries > 40) return;
      setTimeout(initLenis, 250);
      return;
    }
    window.lenis = new Lenis({
      duration: 1.2,
      easing: function (t) { return 1 - Math.pow(1 - t, 3); },
      smoothWheel: true
    });
    function raf(time) {
      window.lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
    if (typeof ScrollTrigger !== 'undefined' && !window.__lenisSynced) {
      window.lenis.on('scroll', ScrollTrigger.update);
      window.__lenisSynced = true;
    }
  })();

  /* ---------- GSAP — retry-loop + reveal ---------- */
  (function initGSAP() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      if (window.__gsapRetries === undefined) window.__gsapRetries = 0;
      if (++window.__gsapRetries > 32) return;
      setTimeout(initGSAP, 250);
      return;
    }
    gsap.registerPlugin(ScrollTrigger);

    if (window.lenis && !window.__lenisSynced) {
      window.lenis.on('scroll', ScrollTrigger.update);
      window.__lenisSynced = true;
    }

    /* Pre-hide di TUTTI i target animati (anti-blink) */
    gsap.set('.reveal', { opacity: 0 });

    /* Reveal scrub sulle card (vivo: segue lo scroll) */
    var scrubTargets = document.querySelectorAll('.dish-card, .gallery-scroll figure, .about__media');
    if (scrubTargets.length) {
      scrubTargets.forEach(function (el) {
        gsap.fromTo(el,
          { opacity: 0, y: 46 },
          {
            opacity: 1, y: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              end: 'top 30%',
              scrub: 0.6
            }
          }
        );
      });
    }

    /* Section head + stats: one-shot con once:true */
    ScrollTrigger.create({
      trigger: '.about__copy',
      start: 'top 82%',
      once: true,
      onEnter: function () {
        gsap.fromTo('.about__copy .eyebrow, .about__copy .section-title, .about__copy p, .about__copy .stat',
          { opacity: 0, y: 34 },
          { opacity: 1, y: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out' }
        );
      }
    });
    ScrollTrigger.create({
      trigger: '#specialita .eyebrow',
      start: 'top 82%',
      once: true,
      onEnter: function () {
        gsap.fromTo('#specialita .eyebrow, #specialita .section-title, #specialita .muted',
          { opacity: 0, y: 34 },
          { opacity: 1, y: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out' }
        );
      }
    });
    ScrollTrigger.create({
      trigger: '#galleria .eyebrow',
      start: 'top 82%',
      once: true,
      onEnter: function () {
        gsap.fromTo('#galleria .eyebrow, #galleria .section-title',
          { opacity: 0, y: 34 },
          { opacity: 1, y: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out' }
        );
      }
    });
    ScrollTrigger.create({
      trigger: '.reviews__head',
      start: 'top 82%',
      once: true,
      onEnter: function () {
        gsap.fromTo('.reviews__head > div, .reviews__head .rating-big',
          { opacity: 0, y: 34 },
          { opacity: 1, y: 0, duration: 0.7, stagger: 0.12, ease: 'power3.out' }
        );
        gsap.fromTo('.review-card__inner',
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 0.7, stagger: 0.12, ease: 'power3.out' }
        );
      }
    });
    ScrollTrigger.create({
      trigger: '#contatti .eyebrow',
      start: 'top 82%',
      once: true,
      onEnter: function () {
        gsap.fromTo('#contatti .eyebrow, #contatti .section-title, #contatti .contact__item, #contatti .map-wrap',
          { opacity: 0, y: 34 },
          { opacity: 1, y: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out' }
        );
      }
    });

    /* Parallax sottile sulle foto sezioni */
    gsap.utils.toArray('.about__media img').forEach(function (img) {
      gsap.fromTo(img,
        { yPercent: -6 },
        {
          yPercent: 6,
          ease: 'none',
          scrollTrigger: {
            trigger: img,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8
          }
        }
      );
    });

    window.__gsapReady = true;
    ScrollTrigger.refresh();
  })();
})();
