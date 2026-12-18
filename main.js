/* ══════════════════════════════════════════════════════════════
   Sunshine & Cupcake — interactions
   Vanilla JS, no dependencies, no build step.
   ══════════════════════════════════════════════════════════════ */
(() => {
  'use strict';

  const doc = document.documentElement;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const updaters = [];

  function safe(fn) {
    try { fn(); } catch (err) { console.warn('[site]', err); }
  }

  /* ───────────── compact menu ───────────── */
  function initMenu() {
    const btn = $('#menuBtn');
    const menu = $('#mobileMenu');
    if (!btn || !menu) return;
    const panel = $('.menu__panel', menu);
    let open = false;
    let lastFocus = null;
    let hideTimer = 0;

    const focusables = () => [btn, ...$$('a[href], button:not([disabled])', panel)]
      .filter((el) => el.offsetParent !== null);

    function setOpen(next) {
      if (next === open) return;
      open = next;
      window.clearTimeout(hideTimer);
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.body.classList.toggle('menu-open', open);
      if (open) {
        lastFocus = document.activeElement;
        menu.hidden = false;
        requestAnimationFrame(() => {
          requestAnimationFrame(() => menu.classList.add('is-open'));
        });
        window.setTimeout(() => {
          if (!open) return;
          const first = $('a[href]', panel);
          if (first) first.focus({ preventScroll: true });
        }, reduceMotion ? 0 : 90);
      } else {
        menu.classList.remove('is-open');
        hideTimer = window.setTimeout(() => {
          if (!open) menu.hidden = true;
        }, reduceMotion ? 0 : 360);
        if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
        else btn.focus({ preventScroll: true });
      }
    }

    btn.addEventListener('click', () => setOpen(!open));
    $$('[data-menu-close]', menu).forEach((el) => el.addEventListener('click', () => setOpen(false)));
    $$('[data-menu-link]', menu).forEach((el) => el.addEventListener('click', () => setOpen(false)));

    document.addEventListener('keydown', (e) => {
      if (!open) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        return;
      }
      if (e.key !== 'Tab') return;
      const list = focusables();
      if (!list.length) return;
      const first = list[0];
      const last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });

    const desktop = window.matchMedia('(min-width: 1040px)');
    if (desktop.addEventListener) {
      desktop.addEventListener('change', (e) => { if (e.matches && open) setOpen(false); });
    }
  }

  /* ───────────── reveal on scroll ───────────── */
  function initReveal() {
    const els = $$('[data-reveal]');
    if (!els.length) return;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    doc.classList.add('reveal-ready');
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    els.forEach((el) => io.observe(el));
  }

  /* ───────────── chapters: scroll-driven story ───────────── */
  function initChapters() {
    const section = $('#chapters');
    if (!section) return;
    const buttons = $$('.chapter-btn', section);
    const cards = $$('.chapter-card', section);
    const countEl = $('#chapterCount');
    const bar = $('#chapterBar');
    const count = cards.length;
    if (!count) return;
    let active = -1;

    function setActive(idx) {
      if (idx === active) return;
      active = idx;
      buttons.forEach((btn, i) => {
        const on = i === idx;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-pressed', String(on));
      });
      cards.forEach((card, i) => {
        const on = i === idx;
        card.classList.toggle('is-active', on);
        card.setAttribute('aria-hidden', String(!on));
        if (on) card.removeAttribute('inert');
        else card.setAttribute('inert', '');
      });
      if (countEl) countEl.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`;
      if (bar) bar.style.width = `${((idx + 1) / count) * 100}%`;
    }

    setActive(0);

    buttons.forEach((btn, i) => {
      btn.addEventListener('click', () => {
        const total = Math.max(0, section.offsetHeight - window.innerHeight);
        const top = section.offsetTop + ((i + 0.5) / count) * total;
        window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
      });
    });

    updaters.push(() => {
      const total = section.offsetHeight - window.innerHeight;
      if (total <= 0) { setActive(0); return; }
      const rect = section.getBoundingClientRect();
      const progress = clamp(-rect.top / total, 0, 0.999999);
      setActive(Math.min(count - 1, Math.floor(progress * count)));
    });
  }

  /* ───────────── "how to love you better" steps ───────────── */
  const RITUAL_META = [
    { tag: 'Good morning', count: '764 sent' },
    { tag: 'I love you', count: '214 times, exactly' },
    { tag: 'I’m sorry', count: 'no excuses attached' },
    { tag: 'Still choosing us', count: '479 days and counting' }
  ];

  function initRituals() {
    const section = $('#rituals');
    if (!section) return;
    const slides = $$('.ritual-slide', section);
    const steps = $$('.ritual-step', section);
    const pills = $$('.pill', section);
    const buttons = $$('button[data-step]', section);
    const tagEl = $('#ritualTag');
    const countEl = $('#ritualCount');

    function setStep(idx) {
      slides.forEach((slide) => {
        const on = Number(slide.dataset.step) === idx;
        slide.classList.toggle('is-active', on);
        slide.setAttribute('aria-hidden', String(!on));
      });
      steps.forEach((step) => step.classList.toggle('is-active', Number(step.dataset.step) === idx));
      pills.forEach((pill) => pill.classList.toggle('is-active', Number(pill.dataset.step) === idx));
      buttons.forEach((btn) => btn.setAttribute('aria-pressed', String(Number(btn.dataset.step) === idx)));
      const meta = RITUAL_META[idx] || RITUAL_META[0];
      if (tagEl) tagEl.textContent = meta.tag;
      if (countEl) countEl.textContent = meta.count;
    }

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => setStep(Number(btn.dataset.step)));
    });
  }

  /* ───────────── photo mood editor ───────────── */
  const MOODS = {
    natural: (a) => ({
      filter: `saturate(${(1 + a * 0.1).toFixed(3)}) contrast(${(1 + a * 0.05).toFixed(3)}) brightness(${(1 + a * 0.02).toFixed(3)})`,
      tint: '#ffd6c6',
      opacity: a * 0.14
    }),
    golden: (a) => ({
      filter: `sepia(${(a * 0.34).toFixed(3)}) saturate(${(1 + a * 0.3).toFixed(3)}) brightness(${(1 + a * 0.08).toFixed(3)}) contrast(${(1 + a * 0.02).toFixed(3)})`,
      tint: '#ffb066',
      opacity: a * 0.48
    }),
    soft: (a) => ({
      filter: `saturate(${(1 - a * 0.12).toFixed(3)}) brightness(${(1 + a * 0.1).toFixed(3)}) contrast(${(1 - a * 0.1).toFixed(3)}) sepia(${(a * 0.08).toFixed(3)})`,
      tint: '#ffd6df',
      opacity: a * 0.52
    }),
    film: (a) => ({
      filter: `contrast(${(1 + a * 0.17).toFixed(3)}) saturate(${(1 - a * 0.24).toFixed(3)}) sepia(${(a * 0.28).toFixed(3)}) brightness(${(1 - a * 0.02).toFixed(3)})`,
      tint: '#3e2d1f',
      opacity: a * 0.58
    }),
    cherry: (a) => ({
      filter: `hue-rotate(${(-a * 14).toFixed(1)}deg) saturate(${(1 + a * 0.42).toFixed(3)}) contrast(${(1 + a * 0.06).toFixed(3)}) brightness(${(1 + a * 0.02).toFixed(3)})`,
      tint: '#dc3f4f',
      opacity: a * 0.46
    }),
    mono: (a) => ({
      filter: `grayscale(${a.toFixed(3)}) contrast(${(1 + a * 0.14).toFixed(3)}) brightness(${(1 + a * 0.03).toFixed(3)})`,
      tint: '#141416',
      opacity: a * 0.32
    })
  };

  function initCloser() {
    const img = $('#closerImage');
    if (!img) return;
    const tint = $('#closerTint');
    const modes = $$('.mode');
    const range = $('#filterAmount');
    const out = $('#filterOut');
    if (!range || !out) return;
    let mode = (modes.find((b) => b.classList.contains('is-active')) || { dataset: { filter: 'natural' } }).dataset.filter || 'natural';

    function apply() {
      const amount = clamp(Number(range.value) || 0, 0, 100);
      const a = amount / 100;
      const mood = (MOODS[mode] || MOODS.natural)(a);
      img.style.filter = mood.filter || 'none';
      if (tint) {
        tint.style.backgroundColor = mood.tint;
        tint.style.opacity = String(mood.opacity);
      }
      out.textContent = `${Math.round(amount)}%`;
      range.style.setProperty('--range', `${amount}%`);
      modes.forEach((btn) => {
        const on = btn.dataset.filter === mode;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-pressed', String(on));
      });
    }

    modes.forEach((btn) => {
      btn.addEventListener('click', () => {
        mode = btn.dataset.filter || 'natural';
        apply();
      });
    });
    range.addEventListener('input', apply);
    apply();
  }

  /* ───────────── count-up stats ───────────── */
  function initCounters() {
    const els = $$('[data-count]');
    if (!els.length || reduceMotion || !('IntersectionObserver' in window)) return;
    const format = (value, el) => el.dataset.format === 'comma' ? Math.round(value).toLocaleString('en-US') : String(Math.round(value));

    function run(el) {
      const target = Number(el.dataset.count);
      if (!Number.isFinite(target)) return;
      const duration = 1400;
      const start = performance.now();
      function tick(now) {
        const t = clamp((now - start) / duration, 0, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = format(target * eased, el);
        if (t < 1) requestAnimationFrame(tick);
        else el.textContent = format(target, el);
      }
      requestAnimationFrame(tick);
    }

    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        obs.unobserve(entry.target);
        run(entry.target);
      });
    }, { threshold: 0.55 });
    els.forEach((el) => io.observe(el));
  }

  /* ───────────── the 69-photo dump ───────────── */
  function initDump() {
    const rail = $('#dumpRail');
    const data = window.PHOTO_DATA;
    if (!rail || !Array.isArray(data) || !data.length) return;

    const prevBtn = $('#dumpPrev');
    const nextBtn = $('#dumpNext');
    const noScript = $('.dump__noscript', rail);
    if (noScript) noScript.remove();

    const frag = document.createDocumentFragment();
    data.forEach((photo, i) => {
      const figure = document.createElement('figure');
      figure.className = 'dump__item';
      const img = document.createElement('img');
      const num = String(photo.id).padStart(2, '0');
      img.src = `assets/photos/photo-${num}-sm.webp`;
      img.alt = photo.alt || `Photo ${photo.id}`;
      img.width = photo.w;
      img.height = photo.h;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.style.aspectRatio = `${photo.w} / ${photo.h}`;
      const badge = document.createElement('span');
      badge.className = 'dump__num';
      badge.setAttribute('aria-hidden', 'true');
      badge.textContent = String(i + 1).padStart(2, '0');
      figure.append(img, badge);
      frag.append(figure);
    });
    rail.append(frag);

    const stepSize = () => Math.max(rail.clientWidth * 0.78, 260);
    let ticking = false;
    function updateButtons() {
      ticking = false;
      if (!prevBtn || !nextBtn) return;
      const max = Math.max(0, rail.scrollWidth - rail.clientWidth);
      prevBtn.disabled = rail.scrollLeft <= 4;
      nextBtn.disabled = rail.scrollLeft >= max - 4;
    }
    function requestUpdate() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(updateButtons);
    }
    prevBtn?.addEventListener('click', () => rail.scrollBy({ left: -stepSize(), behavior: reduceMotion ? 'auto' : 'smooth' }));
    nextBtn?.addEventListener('click', () => rail.scrollBy({ left: stepSize(), behavior: reduceMotion ? 'auto' : 'smooth' }));
    rail.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });
    window.addEventListener('load', requestUpdate, { once: true });
    requestUpdate();
  }

  /* ───────────── hero pointer parallax (desktop, fine pointers) ───────────── */
  function initHeroParallax() {
    const hero = $('.hero');
    const cards = $('.hero__cards');
    if (!hero || !cards || reduceMotion) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let raf = 0;
    let tx = 0;
    let ty = 0;
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      tx = -nx * 16;
      ty = -ny * 10;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        cards.style.setProperty('--hx', `${tx.toFixed(1)}px`);
        cards.style.setProperty('--hy', `${ty.toFixed(1)}px`);
      });
    });
    hero.addEventListener('pointerleave', () => {
      cards.style.setProperty('--hx', '0px');
      cards.style.setProperty('--hy', '0px');
    });
  }

  /* ───────────── unified scroll loop ───────────── */
  function initScrollLoop() {
    const nav = $('#nav');
    const ruler = $('.ruler');
    const wall = $('#goodWall');
    const wallWrap = wall ? wall.parentElement : null;
    let ticking = false;

    function run() {
      ticking = false;
      const y = window.scrollY || window.pageYOffset || 0;
      if (nav) nav.classList.toggle('is-scrolled', y > 24);

      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      if (ruler) ruler.style.setProperty('--sp', clamp(y / max, 0, 1).toFixed(4));

      if (wall && wallWrap) {
        const r = wallWrap.getBoundingClientRect();
        const vh = window.innerHeight;
        if (r.bottom > -80 && r.top < vh + 80) {
          const progress = clamp((vh - r.top) / (vh + r.height), 0, 1);
          wall.style.setProperty('--wallY', `${((progress - 0.5) * 34).toFixed(1)}px`);
        }
      }

      updaters.forEach((fn) => {
        try { fn(); } catch (err) { /* keep the page usable */ }
      });
    }

    function request() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(run);
    }

    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request, { passive: true });
    window.addEventListener('load', request, { once: true });
    run();
  }

  /* ───────────── go ───────────── */
  safe(initMenu);
  safe(initReveal);
  safe(initChapters);
  safe(initRituals);
  safe(initCloser);
  safe(initCounters);
  safe(initDump);
  safe(initHeroParallax);
  safe(initScrollLoop);
})();
