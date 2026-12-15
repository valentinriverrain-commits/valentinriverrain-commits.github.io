// Barre de navigation du portfolio dans les pitch decks (page ouverte seule ; absente quand le deck est dans un cadre)
(() => {
  // page ouverte seule, ou deck ouvert dans la visionneuse du portfolio (jamais dans un aperçu intégré)
  let viewer = null;
  try { viewer = window.top !== window ? window.frameElement?.closest('.p-viewer') : null; } catch (e) {}
  if (window.top !== window && !viewer) return;
  const me = document.currentScript || document.querySelector('script[src*="deck-bar.js"]');
  const back = me?.dataset.back || '/', project = me?.dataset.title || '';
  let slides = []; try { slides = JSON.parse(me?.dataset.slides || '[]'); } catch (e) {}
  const key = k => 'dbar-' + k + ':' + back;           // un état par deck (T1 et Torso ne se mélangent pas)
  const store = { get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} } };
  const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const bar = document.createElement('div');
  bar.id = 'dbar'; bar.setAttribute('role', 'navigation'); bar.setAttribute('aria-label', 'Navigation du portfolio');
  bar.innerHTML = `<div class="dbar__sheet" inert><div class="dbar__inner"></div></div>
    <div class="dbar__row"><a class="dbar__name" href="/">Valentin RIVERRAIN</a><span class="dbar__title"><span class="roll"></span></span>
    <span class="dbar__nav"><button type="button" class="dbar__b" data-k="ArrowLeft" aria-label="Écran précédent" tabindex="-1">${svg('<path d="m15 18-6-6 6-6"/>')}</button>
    <button type="button" class="dbar__count" aria-haspopup="true" aria-expanded="false" aria-label="Sommaire du deck" tabindex="-1"></button>
    <button type="button" class="dbar__b" data-k="ArrowRight" aria-label="Écran suivant" tabindex="-1">${svg('<path d="m9 18 6-6-6-6"/>')}</button></span>
    <span class="dbar__sep"></span>
    <button type="button" class="dbar__b dbar__fs" aria-label="Plein écran" tabindex="-1"><span class="dbar__fs-in">${svg('<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>')}</span><span class="dbar__fs-out">${svg('<path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/>')}</span></button>
    <a class="dbar__b" href="${back}" aria-label="Fermer le deck">${svg('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>')}</a></div>
    <div class="dbar__prog" aria-hidden="true"><i></i></div>`;
  const [prev, next] = bar.querySelectorAll('.dbar__b[data-k]'), count = bar.querySelector('.dbar__count');
  const roll = bar.querySelector('.roll'), sheet = bar.querySelector('.dbar__sheet'), prog = bar.querySelector('.dbar__prog i');

  function state() {                    // position : deck Torso (pages) ou visionneuse T1 (étiquette « 03 / 09 · … »)
    if (window.SLIDES) return [window.CURRENT + 1, window.SLIDES.length];
    const m = (document.getElementById('label')?.textContent || '').match(/(\d+)\s*\/\s*(\d+)/);
    return m ? [+m[1], +m[2]] : null;
  }
  const nameOf = i => (slides[i - 1] && slides[i - 1][1]) || '';

  // titre : le nom du projet, puis (au bout de 3 s) le nom de l'écran ; il suit ensuite les écrans
  let shown = '', n = 0, titleT, cleanT;
  function setTitle(text) {
    if (!text || text === shown) return;
    const s = document.createElement('span'); s.textContent = text;
    if (!shown) { roll.append(s); shown = text; return; }
    roll.append(s); void roll.offsetHeight;
    roll.style.setProperty('--y', ++n); shown = text;
    clearTimeout(cleanT); cleanT = setTimeout(() => { roll.classList.add('no-t'); while (roll.children.length > 1) roll.firstChild.remove(); roll.style.setProperty('--y', (n = 0)); void roll.offsetHeight; roll.classList.remove('no-t'); }, 700);
  }
  // largeur fixe, mais juste de la taille du nom le plus long (pas de vide entre le titre et le compteur)
  const titleBox = bar.querySelector('.dbar__title');
  function fitTitle() {
    const m = document.createElement('span'); m.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:inherit';
    titleBox.append(m); let w = 0;
    [project, ...slides.map(x => x[1])].forEach(t => { m.textContent = t; w = Math.max(w, m.offsetWidth); });
    m.remove(); if (w) titleBox.style.width = Math.min(Math.ceil(w) + 2, 190) + 'px';
  }
  const first = !store.get(key('seen')); store.set(key('seen'), '1');
  let started = !first;                 // première visite : le projet d'abord ; ensuite on montre directement l'écran
  const curName = nameOf((state() || [0])[0]) || project, lastName = store.get(key('title'));
  store.set(key('title'), first ? project : curName);
  if (first) setTitle(project);
  else if (lastName && lastName !== curName) {   // page suivante : on repart de l'ancien titre et il défile vers le nouveau
    setTitle(lastName); setTimeout(() => setTitle(curName), 350);
  } else setTitle(curName);
  if (first) titleT = setTimeout(() => { started = true; refresh(); }, 3000);

  let progAt = +(store.get(key('prog')) || 0);
  // la progression est lancée dès le clic sur l'ancienne page (légère), pas à l'arrivée de la nouvelle (lourde à afficher) : la nouvelle page démarre déjà à la bonne valeur
  function setProg(i, n) {
    const p = n > 1 ? (i - 1) / (n - 1) : 1;
    if (p !== progAt) prog.animate([{ transform: `scaleX(${progAt})` }, { transform: `scaleX(${p})` }], { duration: 600, easing: 'cubic-bezier(.65,0,.15,1)' });
    progAt = p; prog.style.transform = `scaleX(${p})`; store.set(key('prog'), p);
  }
  prog.style.transform = `scaleX(${progAt})`;
  function refresh() {
    const s = state(); if (!s) return;
    count.textContent = `${pad(s[0])} / ${pad(s[1])}`;
    prev.disabled = s[0] <= 1; next.disabled = s[0] >= s[1];
    if (started) { const nm = nameOf(s[0]) || project; setTitle(nm); store.set(key('title'), nm); }
    setProg(s[0], s[1]);
    sheet.querySelectorAll('[data-i]').forEach(b => b.classList.toggle('is-on', +b.dataset.i === s[0]));
  }

  // sommaire : un clic sur le compteur
  let open = false;
  sheet.firstElementChild.innerHTML = slides.map((s, i) => `<button type="button" class="dbar__item" data-i="${i + 1}" style="--i:${i}" tabindex="-1"><b>${pad(i + 1)}</b><span>${esc(s[1])}</span></button>`).join('');
  function goTo(i) {
    const s = slides[i - 1]; if (!s) return;
    setProg(i, slides.length);
    if (window.DECK) { window.DECK.open(s[0]); return; }
    if (window.SLIDES) { location.href = s[0] + '.html'; return; }
    const f = document.querySelector('#view iframe:last-of-type'), d = f && f.contentDocument;     // visionneuse T1 : on passe par le lien du sommaire, qu'elle sait déjà suivre
    if (d) { const a = d.createElement('a'); a.href = s[0] + '.html'; d.body.append(a); a.click(); a.remove(); }
  }
  const setSheet = on => { open = on; sheet.inert = !on; count.setAttribute('aria-expanded', on); bar.classList.toggle('has-sheet', on); wake(); };
  if (slides.length) count.addEventListener('click', () => setSheet(!open));
  else count.disabled = true;
  sheet.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { setSheet(false); goTo(+b.dataset.i); } });
  addEventListener('pointerdown', e => { if (open && !bar.contains(e.target)) setSheet(false); }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape' && open) setSheet(false); });

  bar.querySelectorAll('.dbar__b[data-k]').forEach(b => {
    b.addEventListener('click', () => { const st = state(); if (st) setProg(Math.min(st[1], Math.max(1, st[0] + (b.dataset.k === 'ArrowRight' ? 1 : -1))), st[1]); window.dispatchEvent(new KeyboardEvent('keydown', { key: b.dataset.k, bubbles: true, cancelable: true })); });
  });
  bar.querySelectorAll('button').forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));   // pas de focus : la barre d'espace reste au deck
  // plein écran : la page du deck (ou son cadre, dans la visionneuse) ; la barre reste, discrète, et se rappelle au mouvement de la souris
  const fs = bar.querySelector('.dbar__fs'), root = document.documentElement;
  const fsDoc = viewer ? parent.document : document, fsEl = viewer || root;      // dans la visionneuse, c'est elle (et non le cadre) qui passe en plein écran
  if (!(fsEl.requestFullscreen || fsEl.webkitRequestFullscreen)) fs.remove();
  const inFs = () => !!(fsDoc.fullscreenElement || fsDoc.webkitFullscreenElement);
  fs.addEventListener('click', () => {
    try { if (inFs()) (fsDoc.exitFullscreen || fsDoc.webkitExitFullscreen).call(fsDoc); else (fsEl.requestFullscreen || fsEl.webkitRequestFullscreen).call(fsEl); } catch (e) {}
  });
  const fsSync = () => { bar.classList.toggle('is-fs', inFs()); fs.setAttribute('aria-label', inFs() ? 'Quitter le plein écran' : 'Plein écran'); };
  fsDoc.addEventListener('fullscreenchange', fsSync); fsDoc.addEventListener('webkitfullscreenchange', fsSync);
  fsSync();
  document.documentElement.classList.add('has-dbar');
  document.body.append(bar);
  fitTitle(); document.fonts?.ready.then(fitTitle);
  refresh();
  const lab = document.getElementById('label');
  if (lab) new MutationObserver(refresh).observe(lab, { childList: true, characterData: true, subtree: true });

  // visible quand on bouge, discrète après quelques secondes
  let t, over = false;
  const keep = () => matchMedia('(pointer: coarse) and (orientation: portrait)').matches;   // téléphone tenu droit : la barre a sa place sous l'écran, elle reste
  function wake() { bar.classList.remove('is-idle'); clearTimeout(t); t = setTimeout(() => { if (!over && !open && !keep()) bar.classList.add('is-idle'); }, 2800); }
  bar.addEventListener('pointerenter', () => { over = true; wake(); });
  bar.addEventListener('pointerleave', () => { over = false; wake(); });
  const evs = ['mousemove', 'pointerdown', 'touchstart', 'keydown'];
  evs.forEach(ev => addEventListener(ev, wake, { passive: true }));
  // les écrans de la visionneuse T1 sont dans des cadres : leurs mouvements de souris n'arrivent pas à la page, on les relaie
  const hook = f => { try { const d = f.contentDocument; if (d && !d.__dbar) { d.__dbar = 1; evs.forEach(ev => d.addEventListener(ev, wake, { passive: true })); } } catch (e) {} };
  const hookAll = () => document.querySelectorAll('iframe').forEach(f => { hook(f); f.addEventListener('load', () => hook(f)); });
  hookAll(); new MutationObserver(hookAll).observe(document.body, { childList: true, subtree: true });
  wake();

  // la croix : la pastille se fond dans la navigation du site (transition entre pages), repli : fondu
  if (viewer) {                         // dans la visionneuse : la croix la ferme , le nom mène à l'accueil
    viewer.classList.add('has-dbar');
    bar.querySelector('.dbar__name').target = '_top';
    bar.querySelector('a[aria-label="Fermer le deck"]').addEventListener('click', e => { e.preventDefault(); viewer.querySelector('.p-viewer__close')?.click(); });
  } else bar.querySelector('a[aria-label="Fermer le deck"]').addEventListener('click', () => { if (!document.startViewTransition) document.body.style.cssText += ';transition:opacity .35s;opacity:0'; });
})();
