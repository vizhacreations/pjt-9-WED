(() => {
  'use strict';

  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const audio = document.getElementById('bgMusic');
  const gate = document.getElementById('openingGate');
  const gateInner = document.getElementById('gateInner');
  const gateMandala = document.getElementById('gateMandala');
  const gateBloom = document.getElementById('gateBloom');
  const openBtn = document.getElementById('openInviteBtn');
  const floatMusicBtn = document.getElementById('floatingMusicBtn');
  const footerMusicBtn = document.getElementById('footerMusicBtn');
  const progressBar = document.getElementById('scrollProgressBar');
  const scrollCue = document.getElementById('miniScrollCue');
  const scrollText = document.getElementById('miniScrollText');
  const navRail = document.getElementById('miniNavRail');

  let playing = false;
  let muted = false;
  let lenisInstance = null;

  /* ── 1. Audio Fade & Synced Controls ─────────────────────────────────── */
  if (audio) {
    audio.loop = true;
    audio.addEventListener('ended', () => {
      if (!playing || muted) return;
      audio.currentTime = 0;
      audio.play().catch(() => {});
    });
  }

  function fadeAudio(el, targetVol, durMs = 1200) {
    if (!el) return;
    const startVol = el.volume;
    const startTime = performance.now();
    const step = (now) => {
      const t = Math.max(0, Math.min(1, (now - startTime) / durMs));
      el.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * t));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function renderMusicUI() {
    const active = playing && !muted;
    const label = active ? 'Mute music' : 'Unmute music';

    if (floatMusicBtn) {
      floatMusicBtn.setAttribute('aria-label', label);
      floatMusicBtn.setAttribute('aria-pressed', String(active));
      floatMusicBtn.title = label;
      const img = floatMusicBtn.querySelector('img, [data-music-icon]');
      const waves = floatMusicBtn.querySelector('[data-music-waves]');
      const slash = floatMusicBtn.querySelector('[data-music-slash]');
      if (img) {
        img.classList.toggle('opacity-70', !active);
        img.classList.toggle('grayscale-[0.3]', !active);
      }
      if (waves) waves.style.display = active ? 'block' : 'none';
      if (slash) slash.style.display = active ? 'none' : 'block';
    }

    if (footerMusicBtn) {
      footerMusicBtn.setAttribute('aria-label', label);
      footerMusicBtn.setAttribute('aria-pressed', String(active));
      const span = footerMusicBtn.querySelector('[data-music-label]');
      if (span) span.textContent = active ? 'Music on' : 'Music off';
    }
  }

  function startAudio() {
    if (!audio) return;
    audio.muted = false;
    muted = false;
    audio.volume = 0.05;
    playing = true;
    renderMusicUI();
    audio.play()
      .then(() => fadeAudio(audio, 0.7, 2200))
      .catch(() => {
        playing = false;
        renderMusicUI();
      });
  }

  function toggleAudio() {
    if (!audio) return;
    if (audio.paused) {
      audio.muted = false;
      muted = false;
      audio.volume = 0;
      audio.play().then(() => {
        playing = true;
        fadeAudio(audio, 0.7, 1200);
        renderMusicUI();
      }).catch(() => {});
      return;
    }
    muted = !audio.muted;
    audio.muted = muted;
    renderMusicUI();
  }

  [floatMusicBtn, footerMusicBtn].forEach((btn) => {
    if (btn) btn.addEventListener('click', toggleAudio);
  });

  /* ── 2. Lenis Smooth Scroll & ScrollTrigger Integration ──────────────── */
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    if (!reducedMotion() && window.Lenis) {
      lenisInstance = new Lenis({
        lerp: 0.085,
        wheelMultiplier: 0.9,
        smoothWheel: true,
        syncTouch: false,
        autoRaf: false
      });
      lenisInstance.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenisInstance.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);

      const syncLenisGate = () => {
        if (document.documentElement.classList.contains('gate-closed')) {
          lenisInstance.stop();
        } else {
          lenisInstance.start();
        }
      };
      syncLenisGate();
      new MutationObserver(syncLenisGate).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class']
      });
    }
  }

  /* ── 3. Navigation Rail, Scroll Progress & Mini Scroll Cue ────────────── */
  function revealNavigationUI() {
    if (floatMusicBtn) floatMusicBtn.hidden = false;
    if (progressBar) progressBar.classList.add('is-visible');
    if (scrollCue) {
      scrollCue.hidden = false;
      scrollCue.classList.add('is-visible');
    }
    if (navRail) {
      navRail.hidden = false;
      navRail.classList.add('is-visible');
    }
  }

  if (scrollCue) {
    scrollCue.addEventListener('click', () => {
      window.scrollBy({ top: Math.round(window.innerHeight * 0.8), behavior: 'smooth' });
    });
  }

  const onScrollUpdate = () => {
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));

    if (progressBar) progressBar.style.width = `${pct.toFixed(1)}%`;
  };

  window.addEventListener('scroll', onScrollUpdate, { passive: true });
  window.addEventListener('resize', onScrollUpdate, { passive: true });
  onScrollUpdate();

  /* ── 4. Hero & Scroll Animations Setup ───────────────────────────────── */
  function prepareHeroInitialStates() {
    if (!window.gsap || reducedMotion()) return;
    const hero = document.getElementById('welcome');
    if (!hero) return;
    const s = gsap.utils.selector(hero);
    gsap.set(s('.h-gopuram'), { yPercent: 70, opacity: 0 });
    gsap.set(s('.h-names > *'), { y: 140, opacity: 0 });
    gsap.set(s('.h-leaf-l'), { xPercent: -130, yPercent: -10, rotate: -12, opacity: 0 });
    gsap.set(s('.h-leaf-r'), { xPercent: 130, yPercent: -10, rotate: 12, opacity: 0 });
    gsap.set(s('.h-top'), { yPercent: -160, opacity: 0 });
    gsap.set(s('.h-hills'), { yPercent: 35, opacity: 0 });
  }

  function playHeroEntrance() {
    if (!window.gsap || reducedMotion()) return;
    const hero = document.getElementById('welcome');
    if (!hero) return;
    const s = gsap.utils.selector(hero);
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .to(s('.h-gopuram'), { yPercent: 0, opacity: 1, duration: 1.9 }, 0)
      .to(s('.h-hills'), { yPercent: 0, opacity: 1, duration: 1.8 }, 0.05)
      .to(s('.h-top'), { yPercent: 0, opacity: 1, duration: 1.6 }, 0.45)
      .to(s('.h-leaf-l'), { xPercent: 0, yPercent: 0, rotate: 0, opacity: 1, duration: 1.8 }, 0.25)
      .to(s('.h-leaf-r'), { xPercent: 0, yPercent: 0, rotate: 0, opacity: 1, duration: 1.8 }, 0.3)
      .to(s('.h-names > *'), { y: 0, opacity: 1, duration: 1.4, stagger: 0.14 }, 0.6);
  }

  let scrollTriggersInitialized = false;
  function initScrollAnimations() {
    if (scrollTriggersInitialized || !window.gsap || !window.ScrollTrigger || reducedMotion()) return;
    scrollTriggersInitialized = true;

    const hero = document.getElementById('welcome');
    if (hero) {
      const s = gsap.utils.selector(hero);
      gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6
        }
      })
        .to(s('.h-names'), { yPercent: -30, opacity: 0, duration: 0.8 }, 0.1)
        .to(s('.h-top'), { yPercent: -120, duration: 0.5 }, 0)
        .to(s('.h-leaf-l'), { xPercent: -60, yPercent: -30, duration: 0.7 }, 0)
        .to(s('.h-leaf-r'), { xPercent: 60, yPercent: -30, duration: 0.7 }, 0)
        .to(s('.h-hills'), { y: () => -(0.3 * window.innerHeight), duration: 1 }, 0)
        .to(s('.h-rise'), { y: () => -(0.56 * window.innerHeight), duration: 1 }, 0)
        .to(s('.h-sky img'), { scale: 1.06, duration: 1 }, 0);
    }

    /* Couple Scroll Paper Unrolling */
    const couple = document.getElementById('couple');
    if (couple) {
      const cSel = gsap.utils.selector(couple);
      const paper = cSel('.sc-paper')[0];
      const setupRoll = (triggerEl, startStr, endStr, withReveal) => {
        gsap.set(paper, { clipPath: 'inset(0% 0% 100% 0%)' });
        gsap.set(cSel('.sc-roll'), { y: 0 });
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: triggerEl,
            start: startStr,
            end: endStr,
            scrub: 0.8,
            invalidateOnRefresh: true
          }
        });
        tl.to(paper, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7 }, 0)
          .to(cSel('.sc-roll'), { y: () => paper.offsetHeight, duration: 0.7 }, 0);
        if (withReveal) {
          gsap.set(cSel('.sc-reveal'), { opacity: 0, y: 14 });
          tl.to(cSel('.sc-reveal'), { opacity: 1, y: 0, duration: 0.18, stagger: 0.09, ease: 'power2.out' }, 0.04);
        }
      };

      const mm = gsap.matchMedia();
      mm.add('(min-width: 640px)', () => setupRoll(couple, 'top 85%', 'bottom bottom', true));
      mm.add('(max-width: 639px)', () => setupRoll(paper, 'top 90%', 'bottom 80%', false));
    }

    /* Closing Gopuram Parallax */
    const closing = document.getElementById('closing');
    if (closing) {
      gsap.fromTo('.c-gopuram', { yPercent: 22 }, {
        yPercent: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: '.c-scene',
          start: 'top bottom',
          end: 'bottom bottom',
          scrub: 0.8
        }
      });
    }

    /* Generic Section & Image Reveals */
    const revealEls = gsap.utils.toArray('[data-reveal]');
    gsap.set(revealEls, { opacity: 0, y: 48 });
    ScrollTrigger.batch(revealEls, {
      start: 'top 90%',
      once: true,
      onEnter: (batch) => gsap.to(batch, {
        opacity: 1, y: 0, duration: 1.15, ease: 'power3.out', stagger: 0.12, overwrite: true
      })
    });

    gsap.utils.toArray('[data-reveal-lines]').forEach((el) => {
      const children = Array.from(el.children);
      gsap.set(children, { opacity: 0, y: 34 });
      ScrollTrigger.create({
        trigger: el,
        start: 'top 88%',
        once: true,
        onEnter: () => gsap.to(children, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.12 })
      });
    });

    const revealImgs = gsap.utils.toArray('[data-reveal-img]');
    gsap.set(revealImgs, { clipPath: 'inset(14% 10% 14% 10% round 18px)', opacity: 0.001 });
    revealImgs.forEach((box) => {
      const img = box.querySelector('img');
      if (img) gsap.set(img, { scale: 1.18 });
    });
    ScrollTrigger.batch(revealImgs, {
      start: 'top 90%',
      once: true,
      onEnter: (batch) => {
        gsap.to(batch, { clipPath: 'inset(0% 0% 0% 0% round 14px)', opacity: 1, duration: 1.4, ease: 'power3.out', stagger: 0.1 });
        batch.forEach((box, idx) => {
          const img = box.querySelector('img');
          if (img) gsap.to(img, { scale: 1, duration: 1.8, ease: 'power3.out', delay: 0.1 * idx });
        });
      }
    });

    document.querySelectorAll('img').forEach((img) => {
      if (!img.complete) {
        img.addEventListener('load', () => window.ScrollTrigger && ScrollTrigger.refresh(), { once: true });
      }
    });

    ScrollTrigger.refresh();
  }

  prepareHeroInitialStates();
  window.addEventListener('load', () => {
    if (!document.documentElement.classList.contains('gate-closed')) {
      initScrollAnimations();
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    }
  });

  /* ── 5. Opening Gate Mandala Sequence ────────────────────────────────── */
  let gateOpened = false;
  if (openBtn && gate) {
    openBtn.addEventListener('click', () => {
      if (gateOpened) return;
      gateOpened = true;
      startAudio();
      const finishOpen = () => {
        document.documentElement.classList.remove('gate-closed');
        window.scrollTo(0, 0);
        revealNavigationUI();
        playHeroEntrance();
        requestAnimationFrame(() => {
          initScrollAnimations();
          if (window.ScrollTrigger) ScrollTrigger.refresh();
        });
      };

      if (!window.gsap || reducedMotion()) {
        finishOpen();
        gate.remove();
        return;
      }

      const sel = gsap.utils.selector(gateMandala);
      gateMandala.querySelectorAll('path').forEach((path) => {
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      });
      gsap.set(sel('circle'), { scale: 0, transformOrigin: '50% 50%', transformBox: 'fill-box' });

      gsap.timeline({
        onComplete: () => gate.remove()
      })
        .to(gateInner, { opacity: 0, duration: 0.7, ease: 'power2.inOut' })
        .to(gate.querySelectorAll('.gate-frame'), { opacity: 1, duration: 0.6, ease: 'power2.out' }, '-=0.2')
        .set(gateMandala, { autoAlpha: 1 })
        .to(sel('.d-c'), { scale: 1, duration: 0.35, ease: 'back.out(3)' }, '+=0.15')
        .to(sel('.d-o'), { scale: 1, duration: 0.3, stagger: 0.09, ease: 'back.out(3)' }, '+=0.05')
        .to(sel('.ring'), { strokeDashoffset: 0, duration: 0.5, ease: 'power1.inOut' }, '+=0.1')
        .to(sel('.petal'), { strokeDashoffset: 0, duration: 0.42, stagger: 0.36, ease: 'power1.inOut' })
        .to(sel('.side'), { strokeDashoffset: 0, duration: 0.24, stagger: 0.2, ease: 'none' }, '-=0.05')
        .to(gateMandala, {
          filter: 'drop-shadow(0 0 10px rgba(233,178,30,0.95)) drop-shadow(0 0 26px rgba(233,178,30,0.5))',
          scale: 1.05,
          duration: 0.6,
          ease: 'power2.out'
        }, '+=0.1')
        .to(gateBloom, { opacity: 1, duration: 0.7, ease: 'power2.in' }, '-=0.15')
        .to(gateMandala, { opacity: 0, duration: 0.6 }, '<0.2')
        .add(finishOpen)
        .to(gate, { opacity: 0, duration: 0.9, ease: 'power2.inOut' }, '-=0.1');
    });
  } else {
    document.documentElement.classList.remove('gate-closed');
    revealNavigationUI();
  }

  /* ── 6. Live Countdown (Muhurtham: Monday, 18 Dec 2028 10:00 IST) ────── */
  const targetTime = new Date('2028-12-18T10:00:00+05:30').getTime();
  const unitEls = {
    days: document.getElementById('cdDays'),
    hours: document.getElementById('cdHours'),
    mins: document.getElementById('cdMins'),
    secs: document.getElementById('cdSecs')
  };
  const cdNote = document.getElementById('cdNote');

  function updateCountdown() {
    const diff = targetTime - Date.now();
    if (diff <= 0) {
      if (unitEls.days) unitEls.days.textContent = '00';
      if (unitEls.hours) unitEls.hours.textContent = '00';
      if (unitEls.mins) unitEls.mins.textContent = '00';
      if (unitEls.secs) unitEls.secs.textContent = '00';
      if (cdNote) cdNote.textContent = 'The sacred knot has been tied — thank you for your blessings.';
      return;
    }
    const totalSecs = Math.floor(diff / 1000);
    const d = Math.floor(totalSecs / 86400);
    const h = Math.floor((totalSecs % 86400) / 3600);
    const m = Math.floor((totalSecs % 3600) / 60);
    const s = totalSecs % 60;
    if (unitEls.days) unitEls.days.textContent = String(d).padStart(2, '0');
    if (unitEls.hours) unitEls.hours.textContent = String(h).padStart(2, '0');
    if (unitEls.mins) unitEls.mins.textContent = String(m).padStart(2, '0');
    if (unitEls.secs) unitEls.secs.textContent = String(s).padStart(2, '0');
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);
})();
