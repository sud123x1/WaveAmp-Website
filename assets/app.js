/* =========================================================
   Wave Amp — waveamp.com
   Vanilla JS. No dependencies. Respects reduced motion.
   ========================================================= */
(() => {
  'use strict';

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  /* ---------- year / version ---------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- nav / progress ---------- */
  const nav = $('#nav');
  const progress = $('#scrollProgress');
  const heroScene = $('#scene');
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;
    nav.classList.toggle('scrolled', y > 12);
    const h = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    if (heroScene && !reduced && window.innerWidth > 1040) {
      heroScene.style.transform = `translateY(${Math.min(y * 0.07, 70)}px)`;
    }
    ticking = false;
  }
  addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ---------- mobile menu ---------- */
  const burger = $('#navBurger');
  const navLinks = $('#navLinks');
  const closeMenu = () => {
    navLinks.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Open menu');
  };
  burger.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  navLinks.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  /* ---------- reveal on scroll ---------- */
  const revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  /* ---------- counter ---------- */
  const counters = $$('[data-count]');
  const runCounter = (el) => {
    const target = parseFloat(el.dataset.count) || 0;
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const suffix = el.dataset.suffix || '';
    const dur = 1500;
    const start = performance.now();
    const from = 0;
    const step = (now) => {
      const t = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = from + (target - from) * eased;
      el.textContent = val.toLocaleString(undefined, {
        minimumFractionDigits: decimals, maximumFractionDigits: decimals
      }) + suffix;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window && !reduced) {
    const co = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) { runCounter(en.target); co.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(el => co.observe(el));
  } else {
    counters.forEach(el => {
      const d = parseInt(el.dataset.decimals || '0', 10);
      el.textContent = parseFloat(el.dataset.count).toLocaleString(undefined, {
        minimumFractionDigits: d, maximumFractionDigits: d
      }) + (el.dataset.suffix || '');
    });
  }

  /* ---------- cursor glow ---------- */
  const glow = $('#cursorGlow');
  if (finePointer && glow && !reduced) {
    let gx = innerWidth / 2, gy = innerHeight / 2, cx = gx, cy = gy;
    addEventListener('pointermove', e => { gx = e.clientX; gy = e.clientY; glow.style.opacity = '1'; }, { passive: true });
    const loop = () => {
      cx += (gx - cx) * 0.12; cy += (gy - cy) * 0.12;
      glow.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ---------- hero visualizer ---------- */
  const viz = $('#heroViz');
  if (viz) {
    const N = 27;
    const bars = [];
    for (let i = 0; i < N; i++) {
      const b = document.createElement('i');
      const base = 12 + Math.sin((i / N) * Math.PI) * 42 + Math.random() * 18;
      b.style.height = Math.min(100, base) + '%';
      viz.appendChild(b); bars.push(b);
    }
    let last = 0;
    const animate = (t) => {
      if (document.hidden) { requestAnimationFrame(animate); return; }
      if (t - last > 130) {
        last = t;
        bars.forEach((b, i) => {
          const env = Math.sin((i / N) * Math.PI) * 0.7 + 0.3;
          const h = 8 + Math.random() * 78 * env + 6;
          b.style.height = h.toFixed(1) + '%';
        });
      }
      requestAnimationFrame(animate);
    };
    if (!reduced) requestAnimationFrame(animate);
  }

  /* ---------- play toggle ---------- */
  const playBtn = $('#heroPlay');
  if (playBtn) {
    let playing = false;
    playBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      playing = !playing;
      playBtn.innerHTML = `<svg class="ico"><use href="#i-${playing ? 'pause' : 'play'}"/></svg>`;
      playBtn.setAttribute('aria-label', playing ? 'Pause demo' : 'Play demo');
    });
  }

  /* ---------- island ---------- */
  const islands = $$('.island');
  const toggleIsland = (el, force) => {
    const open = typeof force === 'boolean' ? force : !el.classList.contains('open');
    el.classList.toggle('open', open);
    el.setAttribute('aria-expanded', String(open));
  };
  islands.forEach(el => {
    el.addEventListener('click', () => toggleIsland(el));
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleIsland(el); }
    });
  });
  const tryBtn = $('#islandTry');
  if (tryBtn) {
    tryBtn.addEventListener('click', () => {
      const demo = $('#islandDemo');
      if (!demo) return;
      demo.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      setTimeout(() => { if (!demo.classList.contains('open')) toggleIsland(demo, true); }, 650);
    });
  }

  /* ---------- tilt cards ---------- */
  if (finePointer && !reduced) {
    $$('.tilt').forEach(card => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.style.transition = 'transform .18s ease-out, border-color .35s, box-shadow .35s';
        card.style.transform =
          `perspective(900px) rotateX(${((0.5 - py) * 7).toFixed(2)}deg) ` +
          `rotateY(${((px - 0.5) * 8).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transition = 'transform .5s cubic-bezier(.2,.75,.2,1), border-color .35s, box-shadow .35s';
        card.style.transform = '';
      });
    });
  }

  /* ---------- karaoke ---------- */
  const karaoke = $('#karaoke');
  if (karaoke) {
    const lines = $$('p', karaoke);
    let idx = 2, timer = null, visible = false;
    const paint = () => {
      lines.forEach((p, i) => p.classList.toggle('active', i === idx));
    };
    paint();
    const start = () => {
      if (timer || reduced) return;
      timer = setInterval(() => { idx = (idx + 1) % lines.length; paint(); }, 2600);
    };
    const stop = () => { clearInterval(timer); timer = null; };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => {
        visible = en.isIntersecting;
        if (visible) start(); else stop();
      }, { threshold: 0.3 }).observe(karaoke);
    } else start();
  }

  /* ---------- EQ ---------- */
  const slidersBox = $('#eqSliders');
  const eqCanvas = $('#eqCanvas');
  const presets = {
    flat:   [0, 0, 0, 0, 0, 0, 0, 0],
    bass:   [7, 6, 4, 1, -1, -2, -1, 0],
    vocal:  [-1, 0, 1, 3, 4, 3, 1, 0],
    night:  [3, 2, 0, -1, -2, -4, -6, -7],
    lofi:   [4, 3, 0, -2, -4, -5, -6, -8]
  };
  let gains = presets.bass.slice();
  let shown = presets.bass.slice();
  let raf = null;

  const accentRGB = () => {
    const v = getComputedStyle(document.documentElement).getPropertyValue('--accent-rgb').trim();
    return v || '255,106,0';
  };

  function drawEQ() {
    if (!eqCanvas) return;
    const ctx = eqCanvas.getContext('2d');
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = eqCanvas.clientWidth, h = eqCanvas.clientHeight;
    if (eqCanvas.width !== Math.round(w * dpr) || eqCanvas.height !== Math.round(h * dpr)) {
      eqCanvas.width = Math.round(w * dpr);
      eqCanvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const pad = 18;
    const n = shown.length;
    const pts = shown.map((g, i) => ({
      x: pad + (i / (n - 1)) * (w - pad * 2),
      y: h / 2 - (g / 10) * (h / 2 - pad)
    }));

    const rgb = accentRGB();
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, `rgba(${rgb},.32)`);
    grad.addColorStop(1, `rgba(${rgb},0)`);

    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 0; i < pts.length - 1; i++) {
      const xc = (pts[i].x + pts[i + 1].x) / 2;
      const yc = (pts[i].y + pts[i + 1].y) / 2;
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
    }
    ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
    ctx.lineTo(w - pad, h);
    ctx.lineTo(pad, h);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 0; i < pts.length - 1; i++) {
      const xc = (pts[i].x + pts[i + 1].x) / 2;
      const yc = (pts[i].y + pts[i + 1].y) / 2;
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
    }
    ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
    ctx.strokeStyle = `rgb(${rgb})`;
    ctx.lineWidth = 2.2;
    ctx.shadowColor = `rgba(${rgb},.8)`;
    ctx.shadowBlur = 14;
    ctx.stroke();
    ctx.shadowBlur = 0;

    pts.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${rgb},.45)`;
      ctx.lineWidth = 1;
      ctx.stroke();
    });
  }

  function buildSliders() {
    if (!slidersBox) return;
    slidersBox.innerHTML = '';
    gains.forEach((g, i) => {
      const s = document.createElement('div');
      s.className = 'eq-slider';
      s.style.setProperty('--v', (50 + (g / 10) * 45) + '%');
      const knob = document.createElement('i');
      s.appendChild(knob);
      const set = (clientY) => {
        const r = s.getBoundingClientRect();
        const ratio = 1 - Math.min(1, Math.max(0, (clientY - r.top) / r.height));
        const gain = Math.round(((ratio * 2 - 1) * 10) * 10) / 10;
        gains[i] = gain;
        shown[i] = gain;
        s.style.setProperty('--v', (ratio * 100) + '%');
        drawEQ();
        $$('.chip', $('#eqPresets') || document).forEach(c => c.classList.remove('on'));
      };
      s.addEventListener('pointerdown', (e) => {
        s.setPointerCapture(e.pointerId);
        set(e.clientY);
        const move = (ev) => set(ev.clientY);
        const up = () => {
          s.removeEventListener('pointermove', move);
          s.removeEventListener('pointerup', up);
        };
        s.addEventListener('pointermove', move);
        s.addEventListener('pointerup', up);
      });
      slidersBox.appendChild(s);
    });
  }

  function animateEQTo(target) {
    if (raf) cancelAnimationFrame(raf);
    if (reduced) {
      shown = target.slice();
      gains = target.slice();
      buildSliders(); drawEQ(); return;
    }
    const from = shown.slice();
    const t0 = performance.now();
    const dur = 450;
    const tick = (now) => {
      const t = Math.min((now - t0) / dur, 1);
      const e = 1 - Math.pow(1 - t, 3);
      shown = from.map((v, i) => v + (target[i] - v) * e);
      if (slidersBox) {
        $$('.eq-slider', slidersBox).forEach((s, i) => {
          s.style.setProperty('--v', (50 + (shown[i] / 10) * 45) + '%');
        });
      }
      drawEQ();
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    gains = target.slice();
    raf = requestAnimationFrame(tick);
  }

  const presetBox = $('#eqPresets');
  if (presetBox) {
    presetBox.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-preset]');
      if (!btn) return;
      $$('.chip', presetBox).forEach(b => b.classList.toggle('on', b === btn));
      animateEQTo(presets[btn.dataset.preset] || presets.flat);
    });
  }

  if (eqCanvas && slidersBox) {
    buildSliders();
    // Wait a frame so the canvas has its final size.
    requestAnimationFrame(() => { drawEQ(); });
    let rz = null;
    addEventListener('resize', () => {
      clearTimeout(rz);
      rz = setTimeout(drawEQ, 120);
    });
  }

  /* ---------- theme studio ---------- */
  const root = document.documentElement;
  const themeChips = $$('.theme-chip');
  themeChips.forEach(chip => {
    chip.addEventListener('click', () => {
      themeChips.forEach(c => c.classList.toggle('on', c === chip));
      root.dataset.theme = chip.dataset.theme;
      requestAnimationFrame(drawEQ);
    });
  });

  const tsPreview = $('#tsPreview');
  const radiusRange = $('#radiusRange');
  const spaceRange = $('#spaceRange');
  const textRange = $('#textRange');
  if (tsPreview) {
    radiusRange.addEventListener('input', () => {
      tsPreview.style.setProperty('--preview-radius', radiusRange.value + 'px');
    });
    spaceRange.addEventListener('input', () => {
      tsPreview.style.setProperty('--preview-space', spaceRange.value + 'px');
    });
    textRange.addEventListener('input', () => {
      tsPreview.style.setProperty('--preview-text', textRange.value + 'px');
    });
    // initial values
    tsPreview.style.setProperty('--preview-radius', radiusRange.value + 'px');
    tsPreview.style.setProperty('--preview-space', spaceRange.value + 'px');
    tsPreview.style.setProperty('--preview-text', textRange.value + 'px');
  }

  /* ---------- hero canvas waves ---------- */
  const canvas = $('#heroWaves');
  if (canvas && !reduced) {
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, dpr = 1, rgb = accentRGB();
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    addEventListener('resize', resize);
    if (themeChips.length) {
      themeChips.forEach(c => c.addEventListener('click', () => { rgb = accentRGB(); }));
    }

    let t = 0;
    const waves = [
      { amp: 42, freq: 0.006, speed: 0.008, alpha: 0.55, off: 0 },
      { amp: 30, freq: 0.009, speed: 0.012, alpha: 0.32, off: 2 },
      { amp: 58, freq: 0.004, speed: 0.006, alpha: 0.22, off: 4 }
    ];
    const render = () => {
      ctx.clearRect(0, 0, W, H);
      waves.forEach((wv, k) => {
        ctx.beginPath();
        for (let x = 0; x <= W; x += 6) {
          const y = H * 0.55 + Math.sin(x * wv.freq + t * wv.speed * 60 + wv.off) * wv.amp
                    + Math.sin(x * wv.freq * 2.1 + t * wv.speed * 40) * wv.amp * 0.3;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        const g = ctx.createLinearGradient(0, 0, W, 0);
        g.addColorStop(0, `rgba(${rgb},0)`);
        g.addColorStop(0.35, `rgba(${rgb},${wv.alpha})`);
        g.addColorStop(0.75, `rgba(${rgb},${wv.alpha * 0.6})`);
        g.addColorStop(1, 'rgba(120,90,255,0)');
        ctx.strokeStyle = g;
        ctx.lineWidth = k === 0 ? 1.8 : 1.1;
        ctx.stroke();
      });
      t++;
      requestAnimationFrame(render);
    };
    requestAnimationFrame(render);
  }

  /* ---------- download: resolve latest release ---------- */
  const dlBtn = $('#downloadBtn');
  const dlMeta = $('#downloadMeta');
  const api = 'https://api.github.com/repos/sud123x1/WaveAmp-Updates/releases/latest';
  if (dlBtn) {
    fetch(api, { headers: { Accept: 'application/vnd.github+json' } })
      .then(r => (r.ok ? r.json() : null))
      .then(release => {
        if (!release || !release.tag_name) return;
        const version = String(release.tag_name).replace(/^v/i, '');
        $$('[data-version]').forEach(el => { el.textContent = version; });
        const asset = (release.assets || []).find(a => /setup\.exe$/i.test(a.name))
                   || (release.assets || [])[0];
        if (asset) {
          dlBtn.href = asset.browser_download_url;
          const mb = asset.size ? (asset.size / 1048576).toFixed(1) : '3';
          if (dlMeta) dlMeta.textContent = `v${version} · 64-bit · ${mb} MB`;
        }
      })
      .catch(() => { /* offline is fine — fallback link works */ });
  }
})();
