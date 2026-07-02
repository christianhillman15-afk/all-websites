/* ============================================================
   STONE & STEEL CONSTRUCTION — interactions
   Smooth scroll (Lenis) + scroll animations (GSAP ScrollTrigger)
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

  /* ---------------------------------------------------------
     1. PRELOADER
  --------------------------------------------------------- */
  function runPreloader(done) {
    const el = document.getElementById('preloader');
    const bar = document.getElementById('preloaderBar');
    const count = document.getElementById('preloaderCount');
    if (!el) { done(); return; }
    if (prefersReduced) { el.classList.add('is-done'); done(); return; }

    let p = 0;
    const tick = () => {
      p += Math.max(1, (100 - p) * 0.14);
      if (p >= 100) p = 100;
      if (bar) bar.style.width = p + '%';
      if (count) count.textContent = Math.round(p);
      if (p < 100) {
        setTimeout(tick, 55);
      } else {
        setTimeout(() => { el.classList.add('is-done'); done(); }, 350);
      }
    };
    tick();
  }

  /* ---------------------------------------------------------
     2. LENIS SMOOTH SCROLL
  --------------------------------------------------------- */
  let lenis = null;
  function initLenis() {
    if (!hasLenis || prefersReduced) return;
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.6,
    });

    if (hasST) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  // Anchor links -> smooth scroll via Lenis (fallback to native)
  function initAnchors() {
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const id = a.getAttribute('href');
        if (!id || id === '#') return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        closeMenu();
        const y = target.getBoundingClientRect().top + window.scrollY - 64;
        if (lenis) lenis.scrollTo(y, { duration: 1.3 });
        else window.scrollTo({ top: y, behavior: prefersReduced ? 'auto' : 'smooth' });
      });
    });
  }

  /* ---------------------------------------------------------
     3. HEADER: scroll state + hide on scroll down
  --------------------------------------------------------- */
  function initHeader() {
    const header = document.getElementById('header');
    const progress = document.getElementById('scrollProgress');
    const toTop = document.getElementById('toTop');
    let lastY = 0;

    const onScroll = () => {
      const y = window.scrollY;
      const h = doc.scrollHeight - window.innerHeight;
      if (progress) progress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';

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

  /* ---------------------------------------------------------
     4. MOBILE MENU
  --------------------------------------------------------- */
  const burger = document.getElementById('burger');
  const mobileMenu = document.getElementById('mobileMenu');
  let menuOpen = false;

  function openMenu() {
    menuOpen = true;
    burger && burger.classList.add('is-open');
    burger && burger.setAttribute('aria-expanded', 'true');
    mobileMenu && mobileMenu.classList.add('is-open');
    mobileMenu && mobileMenu.setAttribute('aria-hidden', 'false');
    if (lenis) lenis.stop();
    document.body.style.overflow = 'hidden';
  }
  function closeMenu() {
    if (!menuOpen) return;
    menuOpen = false;
    burger && burger.classList.remove('is-open');
    burger && burger.setAttribute('aria-expanded', 'false');
    mobileMenu && mobileMenu.classList.remove('is-open');
    mobileMenu && mobileMenu.setAttribute('aria-hidden', 'true');
    if (lenis) lenis.start();
    document.body.style.overflow = '';
  }
  function initMenu() {
    if (!burger) return;
    burger.addEventListener('click', () => (menuOpen ? closeMenu() : openMenu()));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
  }

  /* ---------------------------------------------------------
     5. SPLIT TEXT into words (for reveal-words)
  --------------------------------------------------------- */
  function splitWords() {
    document.querySelectorAll('.reveal-words').forEach((el) => {
      const text = el.textContent.trim();
      el.setAttribute('aria-label', text);
      el.innerHTML = text
        .split(/\s+/)
        .map((w) => `<span class="word" aria-hidden="true">${w}</span>`)
        .join(' ');
    });
  }

  /* ---------------------------------------------------------
     6. REVEALS
     Uses GSAP ScrollTrigger when available, else IntersectionObserver
  --------------------------------------------------------- */
  function initReveals() {
    // Hero intro (independent of scroll)
    revealHero();

    if (prefersReduced) {
      document.querySelectorAll('.reveal, .reveal-line, .reveal-words').forEach((el) => el.classList.add('in'));
      return;
    }

    if (hasST) {
      // Generic reveals
      gsap.utils.toArray('.reveal, .reveal-line').forEach((el) => {
        ScrollTrigger.create({
          trigger: el,
          start: 'top 88%',
          once: true,
          onEnter: () => el.classList.add('in'),
        });
      });

      // Word-stagger reveals
      gsap.utils.toArray('.reveal-words').forEach((el) => {
        const words = el.querySelectorAll('.word');
        ScrollTrigger.create({
          trigger: el,
          start: 'top 82%',
          once: true,
          onEnter: () => {
            el.classList.add('in');
            gsap.to(words, { opacity: 1, y: 0, duration: 0.6, stagger: 0.045, ease: 'power3.out' });
          },
        });
      });
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
      document.querySelectorAll('.reveal, .reveal-line, .reveal-words').forEach((el) => io.observe(el));
    }
  }

  function revealHero() {
    const lines = document.querySelectorAll('.hero__title-line');
    const kicker = document.querySelector('.hero__kicker.reveal-line');
    const others = document.querySelectorAll('.hero__lead.reveal, .hero__actions.reveal, .hero__badge.reveal');

    const show = () => {
      kicker && kicker.classList.add('in');
      lines.forEach((l, i) => setTimeout(() => l.classList.add('in'), 150 + i * 120));
      others.forEach((el, i) => setTimeout(() => el.classList.add('in'), 500 + i * 110));
    };
    // Slight delay so it plays after preloader
    setTimeout(show, prefersReduced ? 0 : 250);
  }

  /* ---------------------------------------------------------
     7. PARALLAX (hero image + gallery/media)
  --------------------------------------------------------- */
  function initParallax() {
    if (prefersReduced || !hasST) return;

    // Hero image subtle zoom-out + drift
    const heroImg = document.querySelector('.hero__img');
    if (heroImg) {
      gsap.fromTo(heroImg, { yPercent: -6, scale: 1.12 }, {
        yPercent: 6, scale: 1.0, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
      });
    }

    // Elements with data-parallax
    gsap.utils.toArray('[data-parallax]').forEach((el) => {
      if (el.classList.contains('hero__img')) return;
      const amount = parseFloat(el.getAttribute('data-parallax')) || 0.1;
      gsap.fromTo(el, { yPercent: -amount * 60 }, {
        yPercent: amount * 60, ease: 'none',
        scrollTrigger: { trigger: el.closest('figure, .about__media, section') || el, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
  }

  /* ---------------------------------------------------------
     8. STATS COUNTERS
  --------------------------------------------------------- */
  function initCounters() {
    const nums = document.querySelectorAll('.stat__num[data-count]');
    if (!nums.length) return;

    const animate = (el) => {
      const target = parseFloat(el.getAttribute('data-count')) || 0;
      const suffix = el.getAttribute('data-suffix') || '';
      if (prefersReduced) { el.textContent = target + suffix; return; }
      const dur = 1800;
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = Math.round(target * eased);
        el.textContent = val.toLocaleString() + suffix;
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    if (hasST) {
      nums.forEach((el) => ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => animate(el) }));
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { animate(e.target); io.unobserve(e.target); } });
      }, { threshold: 0.5 });
      nums.forEach((el) => io.observe(el));
    }
  }

  /* ---------------------------------------------------------
     9. PROCESS PROGRESS LINE + active steps
  --------------------------------------------------------- */
  function initProcess() {
    const line = document.getElementById('stepsProgress');
    const steps = (hasGSAP && gsap.utils) ? gsap.utils.toArray('.step') : Array.from(document.querySelectorAll('.step'));
    if (!steps.length) return;

    if (prefersReduced || !hasST) {
      if (line) line.style.width = '100%';
      steps.forEach((s) => s.classList.add('is-active'));
      return;
    }

    const container = document.querySelector('.steps');
    ScrollTrigger.create({
      trigger: container,
      start: 'top 65%',
      end: 'bottom 60%',
      onUpdate: (self) => {
        const p = self.progress;
        if (line) line.style.width = (p * 100) + '%';
        const activeCount = Math.round(p * steps.length + 0.15);
        steps.forEach((s, i) => s.classList.toggle('is-active', i < activeCount));
      },
    });
  }

  /* ---------------------------------------------------------
     10. MARQUEE (seamless loop)
  --------------------------------------------------------- */
  function initMarquee() {
    const track = document.getElementById('marqueeTrack');
    if (!track || prefersReduced || !hasGSAP) return;
    // The track content is duplicated in markup; animate to -50%
    gsap.to(track, { xPercent: -50, repeat: -1, duration: 26, ease: 'none' });
  }

  /* ---------------------------------------------------------
     11. NAV SCROLLSPY
  --------------------------------------------------------- */
  function initScrollSpy() {
    const links = Array.from(document.querySelectorAll('.nav__link'));
    if (!links.length || !('IntersectionObserver' in window)) return;
    const map = new Map();
    links.forEach((l) => {
      const id = l.getAttribute('href');
      const sec = id && document.querySelector(id);
      if (sec) map.set(sec, l);
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          links.forEach((l) => l.classList.remove('is-active'));
          const active = map.get(e.target);
          active && active.classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, sec) => io.observe(sec));
  }

  /* ---------------------------------------------------------
     12. TILT on service cards (pointer)
  --------------------------------------------------------- */
  function initTilt() {
    if (prefersReduced || window.matchMedia('(hover: none)').matches) return;
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const cx = (e.clientX - r.left) / r.width - 0.5;
        const cy = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `translateY(-6px) rotateX(${-cy * 4}deg) rotateY(${cx * 4}deg)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  /* ---------------------------------------------------------
     13. CONTACT FORM (graceful, client-side validation)
  --------------------------------------------------------- */
  function initForm() {
    const form = document.getElementById('contactForm');
    const note = document.getElementById('formNote');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      // Basic validation
      if (!form.checkValidity()) {
        e.preventDefault();
        if (note) { note.textContent = 'Please fill in all fields so we can reach you.'; note.className = 'contact__form-note is-error'; }
        form.reportValidity && form.reportValidity();
        return;
      }

      const action = form.getAttribute('action') || '';
      // If no real endpoint configured, fall back to a pre-filled email.
      if (action.includes('your-form-id') || action.trim() === '') {
        e.preventDefault();
        const data = new FormData(form);
        const subject = encodeURIComponent('Estimate request — ' + (data.get('service') || 'General'));
        const body = encodeURIComponent(
          `Name: ${data.get('name')}\nPhone: ${data.get('phone')}\nEmail: ${data.get('email')}\nService: ${data.get('service')}\n\n${data.get('message')}`
        );
        if (note) { note.textContent = 'Opening your email app to send the request…'; note.className = 'contact__form-note is-success'; }
        window.location.href = `mailto:snsconstruction1994@gmail.com?subject=${subject}&body=${body}`;
      }
      // Otherwise let the form POST to its configured action normally.
    });
  }

  /* ---------------------------------------------------------
     14. MISC
  --------------------------------------------------------- */
  function initMisc() {
    const year = document.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());
  }

  /* ---------------------------------------------------------
     BOOT
  --------------------------------------------------------- */
  function boot() {
    splitWords();
    initLenis();
    initAnchors();
    initHeader();
    initMenu();
    initReveals();
    initParallax();
    initCounters();
    initProcess();
    initMarquee();
    initScrollSpy();
    initTilt();
    initForm();
    initMisc();
    if (hasST) setTimeout(() => ScrollTrigger.refresh(), 400);
  }

  document.addEventListener('DOMContentLoaded', () => {
    runPreloader(boot);
  });

  window.addEventListener('load', () => { if (hasST) ScrollTrigger.refresh(); });
})();
