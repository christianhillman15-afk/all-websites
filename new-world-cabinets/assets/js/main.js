/* ============================================================
   NEW WORLD CABINETS REFINISHING — interactions
   Smooth scroll (Lenis) + scroll animation (GSAP ScrollTrigger)
   + before/after slider + FAQ accordion
   ============================================================ */
(function () {
  'use strict';

  const doc = document.documentElement;
  doc.classList.remove('no-js');

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined';
  const hasST = hasGSAP && typeof window.ScrollTrigger !== 'undefined';
  const hasLenis = typeof window.Lenis !== 'undefined';
  if (hasST) gsap.registerPlugin(ScrollTrigger);

  /* -------------------- PRELOADER (load-aware, capped) -------------------- */
  function runPreloader(done) {
    const el = document.getElementById('preloader');
    const bar = document.getElementById('preloaderBar');
    if (!el) { done(); return; }
    if (prefersReduced) { el.classList.add('is-done'); done(); return; }

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      if (bar) bar.style.width = '100%';
      el.classList.add('is-done');
      done();
    };
    let p = 0;
    const tick = () => {
      if (settled) return;
      p += Math.max(1, (100 - p) * 0.16);
      if (p >= 100) p = 100;
      if (bar) bar.style.width = p + '%';
      if (p < 100) setTimeout(tick, 45);
    };
    tick();
    window.addEventListener('load', finish);
    setTimeout(finish, 1000);
  }

  /* -------------------- LENIS SMOOTH SCROLL -------------------- */
  let lenis = null;
  function initLenis() {
    if (!hasLenis || prefersReduced) return;
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1.6,
    });
    if (hasST) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  function initAnchors() {
    document.querySelectorAll('a[href^="#"]:not(.skip-link)').forEach((a) => {
      a.addEventListener('click', (e) => {
        const id = a.getAttribute('href');
        if (!id || id === '#') return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        closeMenu();
        const y = target.getBoundingClientRect().top + window.scrollY - 64;
        if (lenis) lenis.scrollTo(y, { duration: 1.25 });
        else window.scrollTo({ top: y, behavior: prefersReduced ? 'auto' : 'smooth' });
      });
    });
  }

  /* -------------------- HEADER + PROGRESS -------------------- */
  function initHeader() {
    const header = document.getElementById('header');
    const progress = document.getElementById('scrollProgress');
    const toTop = document.getElementById('toTop');
    let lastY = 0;
    const onScroll = () => {
      const y = window.scrollY;
      const h = doc.scrollHeight - window.innerHeight;
      if (progress) progress.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
      if (header) {
        header.classList.toggle('is-scrolled', y > 40);
        if (y > 400 && y > lastY + 4) header.classList.add('is-hidden');
        else if (y < lastY - 4 || y < 400) header.classList.remove('is-hidden');
      }
      if (toTop) toTop.classList.toggle('is-visible', y > window.innerHeight * 0.9);
      lastY = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* -------------------- MOBILE MENU -------------------- */
  const burger = document.getElementById('burger');
  const mobileMenu = document.getElementById('mobileMenu');
  let menuOpen = false;
  function openMenu() {
    menuOpen = true;
    burger && burger.classList.add('is-open');
    burger && burger.setAttribute('aria-expanded', 'true');
    burger && burger.setAttribute('aria-label', 'Close menu');
    mobileMenu && mobileMenu.classList.add('is-open');
    mobileMenu && mobileMenu.setAttribute('aria-hidden', 'false');
    if (lenis) lenis.stop();
    document.body.style.overflow = 'hidden';
    const first = mobileMenu && mobileMenu.querySelector('.mobile-menu__link');
    if (first) first.focus();
  }
  function closeMenu() {
    if (!menuOpen) return;
    menuOpen = false;
    burger && burger.classList.remove('is-open');
    burger && burger.setAttribute('aria-expanded', 'false');
    burger && burger.setAttribute('aria-label', 'Open menu');
    mobileMenu && mobileMenu.classList.remove('is-open');
    mobileMenu && mobileMenu.setAttribute('aria-hidden', 'true');
    if (lenis) lenis.start();
    document.body.style.overflow = '';
    if (burger) burger.focus();
  }
  function initMenu() {
    if (!burger) return;
    burger.addEventListener('click', () => (menuOpen ? closeMenu() : openMenu()));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
  }

  /* -------------------- REVEALS -------------------- */
  function initReveals() {
    revealHero();
    if (prefersReduced) {
      document.querySelectorAll('.reveal, .reveal-line').forEach((el) => el.classList.add('in'));
      return;
    }
    if (hasST) {
      gsap.utils.toArray('.reveal, .reveal-line').forEach((el) => {
        ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => el.classList.add('in') });
      });
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
      document.querySelectorAll('.reveal, .reveal-line').forEach((el) => io.observe(el));
    }
  }
  function revealHero() {
    const lines = document.querySelectorAll('.hero__title-line');
    const kicker = document.querySelector('.hero__kicker.reveal-line');
    const others = document.querySelectorAll('.hero__lead.reveal, .hero__actions.reveal, .hero__trust.reveal');
    const show = () => {
      kicker && kicker.classList.add('in');
      lines.forEach((l, i) => setTimeout(() => l.classList.add('in'), 140 + i * 120));
      others.forEach((el, i) => setTimeout(() => el.classList.add('in'), 460 + i * 110));
    };
    setTimeout(show, prefersReduced ? 0 : 240);
  }

  /* -------------------- PARALLAX -------------------- */
  function initParallax() {
    if (prefersReduced || !hasST) return;
    const heroImg = document.querySelector('.hero__img');
    if (heroImg) {
      gsap.fromTo(heroImg, { yPercent: -6, scale: 1.1 }, {
        yPercent: 6, scale: 1, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
      });
    }
    gsap.utils.toArray('[data-parallax]').forEach((el) => {
      if (el.classList.contains('hero__img')) return;
      const amt = parseFloat(el.getAttribute('data-parallax')) || 0.1;
      gsap.fromTo(el, { yPercent: -amt * 60 }, {
        yPercent: amt * 60, ease: 'none',
        scrollTrigger: { trigger: el.closest('figure, .benefits__media, section') || el, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
  }

  /* -------------------- COUNTERS -------------------- */
  function initCounters() {
    const nums = document.querySelectorAll('.stat__num[data-count]');
    if (!nums.length) return;
    const animate = (el) => {
      const target = parseFloat(el.getAttribute('data-count')) || 0;
      const suffix = el.getAttribute('data-suffix') || '';
      if (prefersReduced) { el.textContent = target.toLocaleString() + suffix; return; }
      const dur = 1600, start = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - start) / dur);
        const val = Math.round(target * (1 - Math.pow(1 - t, 3)));
        el.textContent = val.toLocaleString() + suffix;
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if (hasST) nums.forEach((el) => ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => animate(el) }));
    else {
      const io = new IntersectionObserver((entries) => { entries.forEach((e) => { if (e.isIntersecting) { animate(e.target); io.unobserve(e.target); } }); }, { threshold: 0.5 });
      nums.forEach((el) => io.observe(el));
    }
  }

  /* -------------------- MARQUEE (seamless) -------------------- */
  function initMarquee() {
    const track = document.getElementById('marqueeTrack');
    if (!track || prefersReduced || !hasGSAP) return;
    const half = track.scrollWidth / 2; // content duplicated once; each child carries a trailing margin
    gsap.to(track, { x: -half, repeat: -1, duration: 26, ease: 'none' });
  }

  /* -------------------- SCROLLSPY -------------------- */
  function initScrollSpy() {
    const links = Array.from(document.querySelectorAll('.nav__link'));
    if (!links.length || !('IntersectionObserver' in window)) return;
    const map = new Map();
    links.forEach((l) => { const id = l.getAttribute('href'); const sec = id && document.querySelector(id); if (sec) map.set(sec, l); });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { links.forEach((l) => l.classList.remove('is-active')); const a = map.get(e.target); a && a.classList.add('is-active'); } });
    }, { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, sec) => io.observe(sec));
  }

  /* -------------------- CARD TILT -------------------- */
  function initTilt() {
    if (prefersReduced || window.matchMedia('(hover: none)').matches) return;
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      let r = null;
      card.addEventListener('pointerenter', () => {
        r = card.getBoundingClientRect();
        card.style.transition = 'transform 0.12s linear, border-color 0.5s var(--ease), background 0.5s var(--ease)';
      });
      card.addEventListener('pointermove', (e) => {
        if (!r) r = card.getBoundingClientRect();
        const cx = (e.clientX - r.left) / r.width - 0.5;
        const cy = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(800px) translateY(-6px) rotateX(${-cy * 4.5}deg) rotateY(${cx * 4.5}deg)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transition = ''; card.style.transform = ''; r = null; });
    });
  }

  /* -------------------- BEFORE / AFTER SLIDER -------------------- */
  function initBeforeAfter() {
    document.querySelectorAll('[data-ba]').forEach((ba) => {
      const before = ba.querySelector('.ba__before');
      const divider = ba.querySelector('.ba__divider');
      const range = ba.querySelector('.ba__range');
      if (!before || !divider || !range) return;
      const update = (pct) => {
        pct = Math.max(0, Math.min(100, pct));
        before.style.clipPath = 'inset(0 ' + (100 - pct) + '% 0 0)';
        divider.style.left = pct + '%';
      };
      update(parseFloat(range.value) || 50);
      range.addEventListener('input', () => update(parseFloat(range.value)));
      // A gentle auto-hint on first reveal so users notice it's interactive
      if (!prefersReduced && hasST) {
        ScrollTrigger.create({
          trigger: ba, start: 'top 70%', once: true,
          onEnter: () => {
            const tl = { v: 50 };
            gsap.to(tl, { v: 66, duration: 0.7, ease: 'power2.inOut', delay: 0.2, onUpdate: () => { range.value = tl.v; update(tl.v); } });
            gsap.to(tl, { v: 40, duration: 0.8, ease: 'power2.inOut', delay: 0.95, onUpdate: () => { range.value = tl.v; update(tl.v); } });
            gsap.to(tl, { v: 50, duration: 0.6, ease: 'power2.out', delay: 1.8, onUpdate: () => { range.value = tl.v; update(tl.v); } });
          },
        });
      }
    });
  }

  /* -------------------- FAQ ACCORDION (smooth) -------------------- */
  function initFaq() {
    document.querySelectorAll('.faq__item').forEach((item) => {
      const summary = item.querySelector('summary');
      const answer = item.querySelector('.faq__answer');
      if (!summary || !answer) return;
      summary.addEventListener('click', (e) => {
        if (prefersReduced || typeof answer.animate !== 'function') return; // native toggle
        e.preventDefault();
        const isOpen = item.hasAttribute('open');
        if (isOpen) {
          const h = answer.scrollHeight;
          const anim = answer.animate([{ height: h + 'px' }, { height: '0px' }], { duration: 320, easing: 'cubic-bezier(0.16,1,0.3,1)' });
          anim.onfinish = () => item.removeAttribute('open');
        } else {
          item.setAttribute('open', '');
          const h = answer.scrollHeight;
          answer.animate([{ height: '0px' }, { height: h + 'px' }], { duration: 340, easing: 'cubic-bezier(0.16,1,0.3,1)' });
        }
      });
    });
  }

  /* -------------------- CONTACT FORM -------------------- */
  function initForm() {
    const form = document.getElementById('contactForm');
    const note = document.getElementById('formNote');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      if (!form.checkValidity()) {
        e.preventDefault();
        if (note) { note.textContent = 'Please fill in all fields so we can reach you.'; note.className = 'contact__form-note is-error'; }
        form.reportValidity && form.reportValidity();
        return;
      }
      const action = form.getAttribute('action') || '';
      if (action.includes('your-form-id') || action.trim() === '') {
        e.preventDefault();
        const d = new FormData(form);
        const subject = encodeURIComponent('Free estimate request — ' + (d.get('service') || 'Cabinets'));
        const body = encodeURIComponent(
          'Name: ' + d.get('name') + '\nPhone: ' + d.get('phone') + '\nEmail: ' + d.get('email') +
          '\nService: ' + d.get('service') + '\n\n' + d.get('message'));
        if (note) { note.textContent = 'Opening your email app to send the request…'; note.className = 'contact__form-note is-success'; }
        window.location.href = 'mailto:gagotjaime@gmail.com?subject=' + subject + '&body=' + body;
      }
    });
  }

  function initMisc() {
    const year = document.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());
  }

  /* -------------------- BOOT -------------------- */
  function boot() {
    initLenis();
    initAnchors();
    initHeader();
    initMenu();
    initReveals();
    initParallax();
    initCounters();
    initMarquee();
    initScrollSpy();
    initTilt();
    initBeforeAfter();
    initFaq();
    initForm();
    initMisc();
    if (hasST) setTimeout(() => ScrollTrigger.refresh(), 400);
  }

  document.addEventListener('DOMContentLoaded', () => runPreloader(boot));
  window.addEventListener('load', () => { if (hasST) ScrollTrigger.refresh(); });
})();
