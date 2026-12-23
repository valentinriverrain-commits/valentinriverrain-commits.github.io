(() => {
  const root = document.documentElement;
  const works = [...document.querySelectorAll('.work')];
  const items = [...document.querySelectorAll('.index__item')];
  const count = document.querySelector('[data-count]');
  const bar = document.querySelector('.bar');
  const panel = document.getElementById('panel');
  const menuBtn = document.querySelector('.bar__menu');
  const scrim = document.querySelector('.scrim');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const isGrid = () => root.dataset.view === 'grid';
  const store = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const isEl = t => t instanceof Element;
  const worksEl = document.querySelector('.works');

  /* téléphone, vue plein écran : les projets se suivent au scroll (un écran = un projet) */
  const mqMobile = matchMedia('(max-width: 760px)');
  let navDir = 0;   // sens du dernier glissé (la boucle 6 → 1 continue vers le haut)
  const scrollMode = () => root.classList.contains('m-swipe');
  // nom du projet affiché : il monte et sort par le haut, le suivant arrive par le bas (et l'inverse en remontant)
  const now = document.createElement('div');
  now.className = 'm-now'; now.setAttribute('aria-hidden', 'true');
  now.innerHTML = '<span class="m-now__num"></span><div class="m-now__roll"></div>';
  document.body.append(now);
  const nowNum = now.firstChild, nowRoll = now.lastChild;
  function nowTo(i, prev) {
    const n = works.length, p2 = k => String(k).padStart(2, '0');
    nowNum.textContent = `${p2(i + 1)} / ${p2(n)}`;
    const it = document.createElement('div'); it.className = 'm-now__it';
    const b = document.createElement('b'); b.textContent = items[i]?.querySelector('.index__title')?.textContent.trim() || '';
    const m = document.createElement('span'); const meta = items[i]?.querySelector('.index__meta')?.cloneNode(true); meta?.querySelectorAll('.index__year, .index__num, .index__count').forEach(x => x.remove()); m.textContent = meta?.textContent.trim() || '';
    it.append(b, m);
    const old = [...nowRoll.children];
    nowRoll.append(it);
    if (prev < 0 || reduced || !scrollMode()) { old.forEach(o => o.remove()); return; }
    const dir = navDir || (i > prev ? 1 : -1); navDir = 0;
    const opt = { duration: 650, easing: 'cubic-bezier(.7, 0, .2, 1)', fill: 'both' };
    it.animate([{ transform: `translateY(${dir * 100}%)` }, { transform: 'none' }], opt);
    old.forEach(o => o.animate([{ transform: 'none' }, { transform: `translateY(${-dir * 100}%)` }], opt).finished.then(() => o.remove(), () => o.remove()));
  }

  /* =========================================================
     Vue plein écran : l'index choisit la cover affichée
     ========================================================= */
  let active = -1;
  function setActive(i) {
    i = (i + works.length) % works.length;
    if (i === active) return;
    const prev = active;
    active = i;
    // si le projet qu'on rouvre était encore visible dessous (le précédent), on le repart de zéro
    // pour qu'il revienne lui aussi en fondu au lieu d'apparaître d'un coup
    const w = works[i];
    if (w.classList.contains('is-prev') && !scrollMode()) {
      w.classList.remove('is-prev');
      w.style.transition = 'none'; w.style.opacity = '0';
      void w.offsetWidth;
      w.style.transition = ''; w.style.opacity = '';
    }
    works.forEach((w, k) => {
      w.classList.toggle('is-active', k === i);
      w.classList.toggle('is-prev', k === prev);   // l'ancienne reste visible dessous pendant le fondu
    });
    items.forEach((b, k) => {
      b.classList.toggle('is-active', k === i);
      b.setAttribute('aria-current', k === i ? 'true' : 'false');
    });
    if (count) count.textContent = String(i + 1).padStart(3, '0');
    // l'image du projet suivant est décodée à l'avance : le fondu suivant ne saccade pas
    (window.requestIdleCallback || setTimeout)(() => works[(i + 1) % works.length].querySelectorAll('img').forEach(im => im.decode?.().catch(() => {})));
    // grain du projet actif, appliqué sur un calque unique (plus léger qu'un grain par image)
    const g = works[i].style.getPropertyValue('--grain');
    worksEl.style.setProperty('--grain', g || '.16');
    syncVideos();
    nowTo(i, prev);
    restartAuto();
  }
  function show(i) { setActive(i); }
  function applyMode() {
    const on = mqMobile.matches && !isGrid();
    if (on !== scrollMode()) root.classList.toggle('m-swipe', on);
  }

  /* glissé du doigt : l'image suit le doigt, le projet suivant (ou précédent) arrive derrière ;
     relâché assez loin ou assez vite, on passe au projet ; sinon tout revient en place */
  let drag = null;
  const EASE = 'cubic-bezier(.7, 0, .2, 1)';
  const H = () => worksEl.getBoundingClientRect().height;
  function place(el, y, anim) {
    el.style.transition = anim ? `transform ${anim}ms ${EASE}` : 'none';
    el.style.transform = `translateY(${y}px)`;
  }
  function clean(...els) { els.forEach(el => { if (el) { el.style.transition = ''; el.style.transform = ''; el.classList.remove('is-next'); } }); }
  worksEl.addEventListener('touchstart', e => {
    if (!scrollMode() || bar.classList.contains('is-open') || drag?.busy || e.touches.length > 1) return;
    drag = { y0: e.touches[0].clientY, t0: performance.now(), dy: 0, dir: 0, cur: works[active], next: null, n: -1, h: H() };
  }, { passive: true });
  worksEl.addEventListener('touchmove', e => {
    if (!drag || drag.busy) return;
    const dy = e.touches[0].clientY - drag.y0;
    const dir = dy < 0 ? 1 : -1;   // doigt vers le haut → projet suivant
    if (dir !== drag.dir) {
      clean(drag.next);
      drag.dir = dir; drag.n = (active + dir + works.length) % works.length;
      drag.next = works[drag.n]; drag.next.classList.add('is-next');
    }
    drag.dy = dy;
    place(drag.cur, dy); place(drag.next, dy + dir * drag.h);
  }, { passive: true });
  worksEl.addEventListener('touchend', () => {
    if (!drag || drag.busy) return;
    const d = drag, v = Math.abs(d.dy) / Math.max(1, performance.now() - d.t0);
    if (!d.next || Math.abs(d.dy) < 6) { drag = null; return; }   // simple tap : on laisse le lien s'ouvrir
    d.busy = true;
    const go = Math.abs(d.dy) > d.h * .18 || v > .5;
    const ms = 550;
    if (go) { place(d.cur, -d.dir * d.h, ms); place(d.next, 0, ms); }
    else { place(d.cur, 0, ms * .7); place(d.next, d.dir * d.h, ms * .7); }
    if (go) { navDir = d.dir; setActive(d.n); }   // le nom défile en même temps que l'image
    setTimeout(() => { clean(d.cur, d.next); drag = null; }, go ? ms + 20 : ms * .7 + 20);
  }, { passive: true });
  worksEl.addEventListener('touchcancel', () => { if (drag && !drag.busy) { clean(drag.cur, drag.next); drag = null; } }, { passive: true });

  /* ---------- défilement automatique toutes les 5 s ----------
     En pause : survol de l'index, menu ouvert, vue grille, onglet masqué. */
  const AUTO = 5000;
  const indexEl = document.querySelector('.index');
  let autoTimer = null, autoLeft = AUTO, autoStart = 0, hovering = false;
  const autoBlocked = () => reduced || isGrid() || scrollMode() || hovering || document.hidden || bar.classList.contains('is-open');
  function runAuto() {
    clearTimeout(autoTimer); autoTimer = null;
    root.classList.toggle('auto-paused', autoBlocked());
    if (autoBlocked()) return;
    autoStart = performance.now();
    autoTimer = setTimeout(() => setActive(active + 1), autoLeft);
  }
  function pauseAuto() {
    if (autoTimer) autoLeft = Math.max(0, autoLeft - (performance.now() - autoStart));
    clearTimeout(autoTimer); autoTimer = null;
    root.classList.add('auto-paused');
  }
  function restartAuto() {
    autoLeft = AUTO;
    runAuto();
  }
  indexEl.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hovering = true; pauseAuto(); } });
  indexEl.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { hovering = false; runAuto(); } });
  document.addEventListener('visibilitychange', () => (document.hidden ? pauseAuto() : runAuto()));

  /* projet « coming soon » : un clic fait réagir l'étiquette */
  function nudge(w) {
    w.classList.remove('is-nudged'); void w.offsetWidth; w.classList.add('is-nudged');
    clearTimeout(w._nt); w._nt = setTimeout(() => w.classList.remove('is-nudged'), 2200);
  }
  works.forEach(w => { const h = w.querySelector('span.work__hit'); if (h) h.addEventListener('click', () => nudge(w)); });

  items.forEach((b, i) => {
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') setActive(i); });
    b.addEventListener('focus', () => setActive(i));
    // souris / clavier : clic = ouvrir le projet ; tactile : 1er tap = choisir, 2e tap = ouvrir
    let touch = false;
    b.addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse'; });
    b.addEventListener('click', () => {
      if (touch && active !== i) { setActive(i); return; }
      const a = works[i].querySelector('a.work__hit');
      if (a) location.href = a.href; else nudge(works[i]);
    });
  });

  addEventListener('keydown', e => {
    if (isGrid() || scrollMode() || bar.classList.contains('is-open')) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
  });

  /* molette / trackpad : un cran = un projet (avec temporisation pour l'inertie) */
  let acc = 0, locked = false, quiet = null, lockT = 0;
  addEventListener('wheel', e => {
    if (isGrid() || scrollMode() || e.ctrlKey || bar.classList.contains('is-open')) return;
    e.preventDefault();
    clearTimeout(quiet);
    quiet = setTimeout(() => { acc = 0; if (performance.now() - lockT > 650) locked = false; }, 180);
    if (locked) return;
    acc += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (Math.abs(acc) < 40) return;
    setActive(active + Math.sign(acc));
    acc = 0; locked = true; lockT = performance.now();
  }, { passive: false });

  /* swipe vertical sur mobile */
  let ty = null;
  addEventListener('touchstart', e => { ty = isGrid() ? null : e.touches[0].clientY; }, { passive: true });
  addEventListener('touchend', e => {
    if (ty === null || isGrid() || scrollMode() || bar.classList.contains('is-open')) return;
    const dy = ty - e.changedTouches[0].clientY;
    if (Math.abs(dy) > 50) setActive(active + Math.sign(dy));
    ty = null;
  }, { passive: true });

  /* =========================================================
     Covers vidéo : chargées à la demande, lues seulement si visibles
     ========================================================= */
  const visible = new Set();
  function syncVideos() {
    works.forEach((w, i) => {
      const v = w.querySelector('video');
      if (!v) return;
      const show = !reduced && (isGrid() ? visible.has(w) : i === active);
      if (show) {
        if (!v.src) v.src = v.dataset.src;
        v.play().then(() => v.classList.add('is-playing')).catch(() => {});
      } else if (v.src) {
        v.pause();
      }
    });
  }
  const vio = new IntersectionObserver(entries => {
    for (const e of entries) e.isIntersecting ? visible.add(e.target) : visible.delete(e.target);
    syncVideos();
  }, { threshold: 0.15 });
  works.forEach(w => { if (w.querySelector('video')) vio.observe(w); });

  /* =========================================================
     Bascule plein écran ⇄ grille (View Transitions API)
     ========================================================= */
  /* solo = seul le projet `focus` se transforme ; les autres apparaissent en fondu sur place */
  function transition(update, solo = null) {
    if (!document.startViewTransition || reduced || document.hidden) { update(); return; }
    works.forEach((w, i) => w.classList.toggle('vt-focus', i === solo));
    root.classList.toggle('vt-solo', solo !== null);
    root.classList.add('vt-inpage');   // changement de vue sur la home : garde son propre fondu
    const vt = document.startViewTransition(update);
    const done = () => { root.classList.remove('vt-solo', 'vt-inpage'); works.forEach(w => w.classList.remove('vt-focus')); };
    vt.ready.catch(() => {}); vt.finished.then(done, done);
  }

  /* trois modes : 'full' (plein écran), 'grid' (2 colonnes), 'grid3' (3 colonnes) */
  const VIEWS = ['full', 'grid', 'grid3'];
  const viewBtn = document.querySelector('.bar__view');
  const VIEW_LABELS = { full: 'plein écran', grid: 'grille 2 colonnes', grid3: 'grille 3 colonnes' };
  const currentView = () => !isGrid() ? 'full' : root.dataset.cols === '3' ? 'grid3' : 'grid';
  const nextView = () => VIEWS[(VIEWS.indexOf(currentView()) + 1) % VIEWS.length];
  const markViews = () => {
    const label = `Passer en ${VIEW_LABELS[nextView()]}`;
    viewBtn.setAttribute('aria-label', label);
    viewBtn.title = `${label} (G)`;
  };

  function setView(view, focus = active) {
    if (view === currentView()) return;
    const wasGrid = isGrid();
    // projet à garder en vue quand on passe d'une grille à l'autre
    if (wasGrid && view !== 'full') {
      const mid = innerHeight / 2;
      focus = works.reduce((best, w, i) => {
        const r = w.getBoundingClientRect();
        return Math.abs(r.top + r.height / 2 - mid) < best.d ? { i, d: Math.abs(r.top + r.height / 2 - mid) } : best;
      }, { i: focus, d: Infinity }).i;
    }
    transition(() => {
      if (view === 'full') {
        delete root.dataset.view; delete root.dataset.cols;
        applyMode();
        scrollTo(0, 0);
        show(focus);
      } else {
        root.dataset.view = 'grid';
        root.dataset.cols = view === 'grid3' ? '3' : '2';
        applyMode();
        // première rangée : on reste tout en haut pour garder l'en-tête visible
        const cols = view === 'grid3' ? 3 : 2;
        const el = works[focus];
        scrollTo(0, focus < cols ? 0 : Math.max(0, el.getBoundingClientRect().top + scrollY - 48));
      }
      markViews();
      syncVideos();
      measureHead();
      restartAuto();
    }, (view === 'full') !== (currentView() === 'full') ? focus : null);
    store('view', view);
  }

  markViews();
  const cycleView = () => setView(nextView());
  viewBtn.addEventListener('click', cycleView);
  /* les vignettes et la scène sont de vrais liens vers les pages projet */
  /* grille → page projet : seule la vignette cliquée s'agrandit ; les autres ne restent pas affichées par-dessus la nouvelle page */
  works.forEach((w, i) => w.querySelector('.work__hit')?.addEventListener('click', () => {
    if (!isGrid()) return;
    works.forEach((x, j) => x.classList.toggle('vt-focus', j === i));
    root.classList.add('vt-leave');
  }));
  addEventListener('pageshow', () => { root.classList.remove('vt-leave'); works.forEach(w => w.classList.remove('vt-focus')); });

  /* =========================================================
     Menu
     ========================================================= */
  const setMenu = open => window.barMenu.set(open);   // panneau géré par bar.js
  document.addEventListener('barmenu', e => { e.detail.open ? pauseAuto() : runAuto(); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && bar.classList.contains('is-open')) { setMenu(false); return; }
    if (bar.classList.contains('is-open') || (isEl(e.target) && e.target.closest('input, textarea'))) return;
    if (e.key.toLowerCase() === 'g' && !e.metaKey && !e.ctrlKey) cycleView();
  });

  /* nom (barre + en-tête) → retour au plein écran */
  document.querySelectorAll('[data-top]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    setMenu(false);
    if (isGrid()) setView('full', active);
    else { navDir = -1; show(0); }
  }));

  /* heure locale */
  const clocks = [...document.querySelectorAll('[data-clock]')];
  if (clocks.length) {
    const fmt = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: clocks[0].dataset.tz });
    const tick = () => { const t = fmt.format(new Date()); clocks.forEach(c => { c.textContent = t; }); };
    tick(); setInterval(tick, 15000);
  }

  /* hauteur de l'en-tête → l'image démarre juste en dessous (desktop) */
  const head = document.querySelector('.head');
  const indexNav = document.querySelector('.index');
  function measureHead() {
    const pad = 16;
    const mobile = matchMedia('(max-width: 760px)').matches;
    const bottoms = [head.querySelector('.head__id').getBoundingClientRect().bottom];
    if (!mobile && !isGrid()) bottoms.push(indexNav.getBoundingClientRect().bottom);
    root.style.setProperty('--head-h', `${Math.ceil(Math.max(...bottoms) + pad)}px`);
  }
  new ResizeObserver(measureHead).observe(head);
  new ResizeObserver(measureHead).observe(indexNav);
  addEventListener('resize', measureHead);

  // retour depuis une page projet : on se replace sur ce projet
  let from = null;
  try { from = sessionStorage.getItem('from'); sessionStorage.removeItem('from'); } catch (e) {}
  const back = works.findIndex(w => w.id === from);
  mqMobile.addEventListener('change', () => { applyMode(); runAuto(); });
  applyMode();
  show(back >= 0 ? back : 0);
})();
