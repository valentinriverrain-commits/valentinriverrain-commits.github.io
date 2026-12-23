(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = () => matchMedia('(max-width: 760px)').matches;

  /* ---------- menu (même barre que la home) ---------- */
  const bar = document.querySelector('.bar');
  const panel = document.getElementById('panel');
  const menuBtn = document.querySelector('.bar__menu');
  const scrim = document.querySelector('.scrim');
  const setMenu = open => window.barMenu.set(open);   // panneau géré par bar.js

  document.querySelector('[data-infos]')?.addEventListener('click', () => window.barMenu.set(true, 'project'));   // lien « Infos du projet » sous l'intro

  /* la vignette « projet suivant » ne s'anime que si l'on va vers ce projet :
     au retour vers la home, elle s'envolait jusqu'à sa place dans la grille */
  const nextLink = document.querySelector('.p-next'), nextMedia = nextLink?.querySelector('.p-next__media');
  if (nextMedia) {
    const vtName = nextMedia.style.viewTransitionName;
    addEventListener('pageswap', e => {
      const to = e.activation?.entry?.url;
      nextMedia.style.viewTransitionName = to && new URL(to).pathname === new URL(nextLink.href).pathname ? vtName : 'none';
    });
    addEventListener('pageshow', () => { nextMedia.style.viewTransitionName = vtName; });
  }

  /* mémorise le projet pour que la home se replace dessus au retour */
  try { sessionStorage.setItem('from', location.pathname.split('/').filter(Boolean)[1] || ''); } catch (e) {}

  /* ---------- clavier : ← → projets, Échap → home ---------- */
  addEventListener('keydown', e => {
    if (e.target instanceof Element && e.target.closest('input, textarea, iframe')) return;
    if (e.key === 'Escape') { if (bar.classList.contains('is-open')) setMenu(false); else location.href = '/'; }
    if (bar.classList.contains('is-open') || !document.querySelector('.p-viewer')?.hidden) return;
    if (e.key === 'ArrowRight') location.href = document.body.dataset.next;
    if (e.key === 'ArrowLeft') location.href = document.body.dataset.prev;
  });

  /* ---------- cadres interactifs (démos + écrans des galeries) ----------
     La page est rendue à sa taille d'origine (ex. 1920×1080) puis mise à l'échelle du cadre.
     Elle ne défile jamais à l'intérieur : la molette fait défiler le portfolio. */
  const fit = box => {
    const f = box.querySelector('iframe');
    if (!f) return;
    const W = box.clientWidth, w = +box.dataset.w;
    if (box.dataset.fh) {            // cadre plus haut que la slide : on zoome pour remplir, sans marge blanche
      const h = +box.dataset.h, s = Math.max(W / w, box.clientHeight / h);
      f.style.transform = `translate(${(W - w * s) / 2}px, ${(box.clientHeight - h * s) / 2}px) scale(${s})`;
    } else f.style.transform = `scale(${W / w})`;
  };
  const ro = new ResizeObserver(es => es.forEach(e => fit(e.target)));
  const lock = (f, box) => {
    let w, d;
    try { w = f.contentWindow; d = f.contentDocument; } catch (e) { return; }   // autre domaine : on ne touche à rien
    if (!d) return;
    const st = d.createElement('style');
    st.textContent = 'html,body{overflow:hidden!important;scrollbar-width:none}html::-webkit-scrollbar{display:none}';
    d.head.append(st);
    const zoomable = /\/play\//.test(box.dataset.src || '');   // instrument 3D : la molette fait défiler la page, Ctrl + molette (ou pincement) zoome
    if (zoomable) box.dataset.hint = 'Ctrl + molette pour zoomer';
    w.addEventListener('wheel', e => { if (zoomable && e.ctrlKey) return; e.preventDefault(); e.stopImmediatePropagation(); scrollBy(0, e.deltaY); }, { capture: true, passive: false });
    if (box.hasAttribute('data-noclick')) {   // animé au survol uniquement : aucun clic ne navigue
      const block = (win, doc) => {
        ['click', 'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'dblclick', 'keydown'].forEach(t =>
          win.addEventListener(t, e => { e.preventDefault(); e.stopImmediatePropagation(); }, true));
        const s = doc.createElement('style');
        s.textContent = '*{cursor:default!important}#prev,#next,#bar,#label,#hint,.nav-btn{display:none!important}';
        doc.head.append(s);
      };
      block(w, d);
      // lecteur du deck : la slide est dans un cadre intérieur, on la bloque aussi à chaque chargement
      const watch = () => d.querySelectorAll('iframe').forEach(fr => {
        if (fr.__locked) return; fr.__locked = true;
        const on = () => { try { block(fr.contentWindow, fr.contentDocument); } catch (e) {} };
        fr.addEventListener('load', on); on();
      });
      watch(); new MutationObserver(watch).observe(d.documentElement, { childList: true, subtree: true });
    }
    if (box.hasAttribute('data-lock')) {   // écrans de galerie : pas de navigation clavier vers d'autres écrans
      w.addEventListener('keydown', e => { e.stopImmediatePropagation(); }, true);
    }
  };
  const load = box => {
    if (box.querySelector('iframe')) return;
    const f = document.createElement('iframe');
    f.src = box.dataset.src;
    f.allow = 'fullscreen; autoplay';
    f.title = 'Aperçu interactif';
    // invisible tant que le verrouillage n'est pas posé (évite de voir les flèches du lecteur apparaître puis disparaître)
    const hold = box.hasAttribute('data-noclick');
    Object.assign(f.style, { width: box.dataset.w + 'px', height: box.dataset.h + 'px', opacity: hold ? '0' : '1' });
    // verrouille le défilement dès que la page intérieure est prête (sans attendre ses vidéos)
    let done = false;
    const tryLock = () => {
      if (done) return;
      let d; try { d = f.contentDocument; } catch (e) { done = true; return; }
      if (d && d.readyState !== 'loading' && d.head && d.URL !== 'about:blank') {
        done = true; lock(f, box);
        if (hold) setTimeout(() => { f.style.opacity = '1'; }, 250);
      }
      else setTimeout(tryLock, 150);
    };
    f.addEventListener('load', () => { done = false; tryLock(); });   // aussi après une navigation interne
    tryLock();
    box.append(f);
    fit(box); ro.observe(box);
  };
  const dio = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { load(e.target); dio.unobserve(e.target); }
  }), { rootMargin: '600px 0px' });
  // sur mobile, les écrans interactifs (1920 px réduits à la largeur du téléphone) restent des images fixes
  const embeds = mobile() ? [] : [...document.querySelectorAll('.p-embed')];
  embeds.forEach(b => { if (!b.hasAttribute('data-play')) dio.observe(b); });
  // démo à lancer au clic (« Jouer ») : chargée sur place, sans plein écran
  document.querySelectorAll('.p-embed[data-play] .p-play').forEach(btn => btn.addEventListener('click', () => {
    const box = btn.closest('.p-embed');
    if (mobile()) { window.open(box.dataset.src, '_blank', 'noopener'); return; }
    box.classList.add('is-playing');
    load(box);
    const fr = box.querySelector('iframe');
    if (fr) { fr.style.opacity = '0'; fr.addEventListener('load', () => setTimeout(() => { fr.style.transition = 'opacity .6s'; fr.style.opacity = '1'; box.classList.add('is-ready'); }, 400), { once: true }); }
    setTimeout(() => btn.remove(), 500);
  }));
  // hors de l'écran : plus dessiné ni animé (le défilement reste fluide)
  // Un cadre (page intégrée) est « gelé » quand il est hors de l'écran, et pendant que l'on défile :
  // ses animations (GSAP, three.js…) ne calculent plus d'images, elles reprennent dès qu'on s'arrête.
  const freeze = (f, on) => {
    try {
      const w = f.contentWindow;
      if (!w || !!w.__frozen === on) return;
      if (!w.__raf) w.__raf = w.requestAnimationFrame.bind(w);
      w.__frozen = on;
      if (on) { w.__q = []; w.requestAnimationFrame = cb => { w.__q.push(cb); return 0; }; }
      else { w.requestAnimationFrame = w.__raf; const q = w.__q || []; w.__q = []; q.forEach(cb => w.__raf(cb)); }
      w.gsap?.globalTimeline[on ? 'pause' : 'resume']();
      w.gsap?.ticker[on ? 'sleep' : 'wake']();   // dessins branchés sur le métronome GSAP (canvas)
      w.document.getAnimations?.().forEach(a => on ? a.pause() : a.play());
    } catch (e) {}
  };
  let scrolling = false, scrollT;
  const sync = () => embeds.forEach(b => { const f = b.querySelector('iframe'); if (f) freeze(f, scrolling || !b.dataset.onscreen); });
  const vio = new IntersectionObserver(es => es.forEach(e => {
    e.target.dataset.onscreen = e.isIntersecting ? '1' : '';
    const f = e.target.querySelector('iframe');
    if (f) { f.style.visibility = e.isIntersecting ? '' : 'hidden'; freeze(f, scrolling || !e.isIntersecting); }
  }), { rootMargin: '100px 0px' });
  embeds.forEach(b => vio.observe(b));
  addEventListener('scroll', () => {
    if (!scrolling) { scrolling = true; sync(); }
    clearTimeout(scrollT);
    scrollT = setTimeout(() => { scrolling = false; sync(); }, 180);
  }, { passive: true });
  // cadres chargés un par un quand la page est au repos : leur mise en place (lourde) ne tombe pas en plein défilement
  const idle = window.requestIdleCallback || (fn => setTimeout(fn, 200));
  addEventListener('load', () => {
    const next = () => {
      if (scrolling) return setTimeout(next, 300);
      const b = embeds.find(x => !x.querySelector('iframe') && !x.hasAttribute('data-play'));
      if (!b) return;
      load(b); dio.unobserve(b);
      const f = b.querySelector('iframe');
      f.addEventListener('load', () => { freeze(f, scrolling || !b.dataset.onscreen); if (!b.dataset.onscreen) f.style.visibility = 'hidden'; }, { once: true });
      setTimeout(() => idle(next, { timeout: 1500 }), 500);
    };
    setTimeout(() => idle(next, { timeout: 1500 }), 600);
  }, { once: true });
  document.querySelectorAll('.p-demo').forEach(demo => {
    const frame = demo.querySelector('.p-demo__frame');
    demo.querySelector('[data-full]')?.addEventListener('click', () => {   // absent sur les écrans « survol seul »
      load(frame);
      (frame.requestFullscreen || frame.webkitRequestFullscreen)?.call(frame);
    });
  });
  document.addEventListener('fullscreenchange', () => document.querySelectorAll('.p-embed').forEach(fit));

  /* ---------- pitch decks : ouverts à la demande dans une visionneuse plein écran ---------- */
  const viewer = document.querySelector('.p-viewer');
  let lastOpener = null;
  const closeViewer = () => {
    if (viewer.hidden) return;
    viewer.classList.remove('is-open');
    if (document.fullscreenElement === viewer) document.exitFullscreen?.().catch(() => {});
    setTimeout(() => { viewer.hidden = true; viewer.querySelector('iframe')?.remove(); document.documentElement.style.overflow = document.documentElement.style.overscrollBehavior = '';
      document.querySelectorAll('.p-media.is-in video').forEach(v => { const r = v.getBoundingClientRect(); if (v.src && !reduced && r.bottom > 0 && r.top < innerHeight) v.play().catch(() => {}); }); }, 350);
    lastOpener?.focus();
  };
  // délégation : couvre aussi le bouton pitch deck ajouté plus tard dans la barre
  document.addEventListener('click', e => {
    const btn = e.target instanceof Element && e.target.closest('[data-open]');
    if (!btn || !viewer) return;
    e.preventDefault();
    lastOpener = btn;
    const f = document.createElement('iframe');
    f.src = btn.dataset.open; f.allow = 'fullscreen; autoplay'; f.title = 'Pitch deck';
    viewer.prepend(f); viewer.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    document.documentElement.style.overscrollBehavior = 'none';   // pas de « tirer pour actualiser » pendant le deck
    document.querySelectorAll('.p-media video').forEach(v => v.pause());   // les vidéos de la page ne tournent pas derrière
    void viewer.offsetWidth; viewer.classList.add('is-open');   // fondu d'apparition sans dépendre d'une frame
    try { (viewer.requestFullscreen || viewer.webkitRequestFullscreen)?.call(viewer)?.catch?.(() => {}); } catch (e) {}   // plongée directe : plein écran dès l'ouverture (le clic sert de geste)
    f.addEventListener('load', () => { f.focus(); try {   // Échap depuis le deck ferme aussi la visionneuse
      f.contentWindow.addEventListener('keydown', e => { if (e.key === 'Escape') closeViewer(); });
    } catch (e) {} });
  });
  viewer?.querySelector('.p-viewer__close').addEventListener('click', closeViewer);
  addEventListener('keydown', e => { if (e.key === 'Escape' && viewer && !viewer.hidden) { e.stopImmediatePropagation(); closeViewer(); } }, true);

  /* ---------- Pépins : bouteille 3D (glisser pour tourner) ---------- */
  document.querySelectorAll('.p-bottles').forEach(box => {
    const base = box.dataset.base, N = 36;
    const C = [['Braise', 'braise'], ['Bulle', 'bulle'], ['Mûre', 'mure'], ['Pétale', 'petale'], ['Vif', 'vif'], ['Zeste', 'zeste']];
    const view = box.querySelector('.p-bottles__view'), img = box.querySelector('.p-bottles__img');
    const bg = box.querySelector('.p-bottles__bg'), dots = box.querySelector('.p-bottles__dots');
    const name = box.querySelector('.p-bottles__name');
    let cur = 0, f = 0, auto = !reduced, x0 = null, f0 = 0; const cache = {};
    const src = (c, i) => `${base}frames/${C[c][1]}/${String(i + 1).padStart(2, '0')}.webp`;
    // toutes les vues chargées ET décodées à l'avance : un changement de cuvée est instantané
    const ready = (im) => im.complete && im.naturalWidth > 0;
    const load = im => ready(im) ? Promise.resolve() : new Promise(res => {
      im.addEventListener('load', res, { once: true }); im.addEventListener('error', res, { once: true });
    });
    const preload = c => {
      if (!cache[c]) cache[c] = [...Array(N)].map((_, i) => { const im = new Image(); im.decoding = 'async'; im.src = src(c, i); load(im); return im; });
      return cache[c];
    };
    // fonds chargés à la demande (au premier affichage de la cuvée)
    const fondCache = [];
    const fonds = new Proxy(fondCache, { get: (t, c) => { if (typeof c === 'string' && /^\d+$/.test(c) && !t[c]) { const im = new Image(); im.src = `${base}fonds/${C[c][1]}.webp${box.dataset.v ? '?v=' + box.dataset.v : ''}`; load(im); t[c] = im; } return t[c]; } });
    const idx = () => ((f % N) + N) % N;
    // n'affiche une vue que si elle est prête (sinon on garde l'image en cours, sans saut)
    const show = () => { const im = preload(cur)[idx()]; if (ready(im)) img.src = im.src; };
    let pending = 0;
    const pick = c => {
      const token = ++pending;
      dots.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === c)));
      moveThumb(c);
      if (name) name.textContent = C[c][0];
      const frame = preload(c)[idx()], fond = fonds[c];
      // bouteille et fond changent ensemble, dès que les deux sont prêts
      Promise.all([load(frame), load(fond)]).then(() => {
        if (token !== pending) return;            // un autre clic est passé entre-temps
        cur = c;
        img.src = frame.src;
        bg.style.backgroundImage = `url(${fond.src})`;
      });
    };
    const thumb = document.createElement('span'); thumb.className = 'p-bottles__thumb'; dots.append(thumb);
    let thumbAt = 0;
    const moveThumb = c => {
      const b = dots.querySelectorAll('button')[c]; if (!b) return;
      thumbAt = c;
      thumb.style.width = b.offsetWidth + 'px';
      thumb.style.transform = `translateX(${b.offsetLeft - 4}px)`;
    };
    addEventListener('resize', () => moveThumb(thumbAt));
    document.fonts?.ready.then(() => moveThumb(thumbAt));
    C.forEach(([n], i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = n;
      b.addEventListener('click', e => { e.stopPropagation(); pick(i); });
      dots.append(b);
    });
    view.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; auto = false; x0 = e.clientX; f0 = f; view.setPointerCapture(e.pointerId); });
    view.addEventListener('pointermove', e => { if (x0 === null) return; f = f0 - Math.round((e.clientX - x0) / 10); show(); });
    view.addEventListener('pointerup', () => { x0 = null; });
    const vis = new IntersectionObserver(es => { box.dataset.visible = es[0].isIntersecting ? '1' : ''; });
    vis.observe(box);
    setInterval(() => { if (auto && box.dataset.visible) { f++; show(); } }, 90);
    // la page s'affiche d'abord ; la bouteille (36 images par cuvée) ne se charge qu'ensuite,
    // sinon ses ~200 images passent avant l'image du projet et retardent l'ouverture de la page
    const pre = new IntersectionObserver(es => { if (es[0].isIntersecting) { C.forEach((_, i) => preload(i)); pre.disconnect(); } }, { rootMargin: '200px 0px' });
    const start = () => setTimeout(() => { pick(0); (window.requestIdleCallback || setTimeout)(() => pre.observe(box), { timeout: 600 }); }, 250);
    document.readyState === 'complete' ? start() : addEventListener('load', start, { once: true });
  });

  /* ---------- projet suivant : clic, ou continuer à défiler tout en bas ----------
     L'image s'agrandit jusqu'au cadre plein écran (celui de la page suivante), puis on y va. */
  const next = document.querySelector('.p-next');
  if (next) {
    const media = next.querySelector('.p-next__media');
    const PAD = 16;
    let from = null, going = false, g = 0, decay = null;
    const ease = t => 1 - Math.pow(1 - t, 3);
    const apply = v => {
      g = Math.max(0, Math.min(1, v));
      next.style.setProperty('--go', g.toFixed(3));
      if (g <= 0) {
        ['position', 'inset', 'top', 'left', 'width', 'height', 'z-index'].forEach(k => media.style.removeProperty(k));
        from = null; return;
      }
      if (!from) from = media.getBoundingClientRect();
      const e = ease(g), W = innerWidth - 2 * PAD, H = innerHeight - 2 * PAD;
      Object.assign(media.style, {
        position: 'fixed', inset: 'auto', zIndex: '45',
        top: `${from.top + (PAD - from.top) * e}px`, left: `${from.left + (PAD - from.left) * e}px`,
        width: `${from.width + (W - from.width) * e}px`, height: `${from.height + (H - from.height) * e}px`,
      });
    };
    const go = () => {
      if (going) return; going = true;
      const g0 = g, t0 = performance.now(), dur = reduced ? 1 : 520 * (1 - g0) + 120;
      const step = now => {
        const t = Math.min(1, (now - t0) / dur);
        apply(g0 + (1 - g0) * t);
        if (t < 1) requestAnimationFrame(step); else location.href = next.href;
      };
      requestAnimationFrame(step);
    };
    next.addEventListener('click', e => { e.preventDefault(); go(); });
    /* défilement lissé : la molette fixe une cible, l'image la rejoint en douceur à chaque image */
    const atBottom = () => innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    let target = 0, raf = null, idle = null;
    const loop = () => {
      const v = g + (target - g) * 0.14;
      apply(Math.abs(target - v) < 0.002 ? target : v);
      if (going) return;
      if (g >= 0.985) { go(); return; }
      raf = g !== target ? requestAnimationFrame(loop) : null;
    };
    const setTarget = v => {
      target = Math.max(0, Math.min(1, v));
      if (!raf) raf = requestAnimationFrame(loop);
      clearTimeout(idle);
      idle = setTimeout(() => { if (!going && target < 1) setTarget(0); }, 700);   // on relâche : l'image revient
    };
    addEventListener('wheel', e => {
      if (going || bar.classList.contains('is-open')) return;
      if (!atBottom()) { if (target) setTarget(0); return; }
      setTarget(target + e.deltaY / 900);
    }, { passive: true });
    // au doigt : pas de geste en bas de page (le rebond de Safari l'empêche de marcher), on touche l'image
    addEventListener('resize', () => { if (!going) apply(0); });
  }

  /* ---------- galerie : apparition + vidéos lues à l'écran ---------- */
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      const el = e.target;
      if (e.isIntersecting) el.classList.add('is-in');
      const v = el.querySelector('video');
      if (!v || reduced) continue;
      if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); }
      else if (v.src) v.pause();
    }
  }, { threshold: 0.15 });
  document.querySelectorAll('.p-media').forEach(m => io.observe(m));
  // les vidéos commencent à se charger un demi-écran avant d'apparaître : pas de chargement en plein défilement
  const vpre = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target.querySelector('video');
    if (e.isIntersecting && v && !v.src) { v.preload = 'metadata'; v.src = v.dataset.src; vpre.unobserve(e.target); }
  }), { rootMargin: '50% 0px' });
  document.querySelectorAll('.p-media').forEach(m => { if (m.querySelector('video')) vpre.observe(m); });

  /* ---------- heure locale (menu) ---------- */
  const clocks = [...document.querySelectorAll('[data-clock]')];
  if (clocks.length) {
    const fmt = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: clocks[0].dataset.tz });
    const tick = () => clocks.forEach(c => { c.textContent = fmt.format(new Date()); });
    tick(); setInterval(tick, 15000);
  }
})();

// modes d'affichage : un clic sur une sphère fait passer l'image d'un mode à l'autre (pastille qui glisse, comme sur Pépins)
(() => {
  document.querySelectorAll('.p-modes').forEach(fig => {
    const imgs = fig.querySelectorAll('.p-mode'), bar = fig.querySelector('.p-modes__bar'), btns = [...fig.querySelectorAll('.p-modes__b')];
    const thumb = document.createElement('span'); thumb.className = 'p-modes__thumb'; bar.append(thumb);
    let at = btns.findIndex(b => b.classList.contains('is-on'));
    const move = () => { const b = btns[at]; thumb.style.width = b.offsetWidth + 'px'; thumb.style.transform = `translateX(${b.offsetLeft - 4}px)`; };
    btns.forEach((b, i) => b.addEventListener('click', () => {
      at = i;
      imgs.forEach(im => im.classList.toggle('is-on', im.dataset.mode === b.dataset.mode));
      btns.forEach(x => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
      move();
    }));
    move(); addEventListener('resize', move);
  });
})();
