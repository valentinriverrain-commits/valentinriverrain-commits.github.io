/* Actions du projet dans la barre : pitch deck, site, Torso Play (+ flèche projet suivant sur les pages projet).
   Les icônes montent sous un masque ; au survol, le nom roule pour laisser place au libellé. */
(() => {
  const bar = document.querySelector('.bar');
  const slot = document.querySelector('[data-acts-slot]');
  if (!bar || !slot) return;
  const hint = bar.querySelector('.bar__hint');
  const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICONS = {   // Lucide : globe, presentation, music, arrow-right
    site: svg('<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>'),
    deck: svg('<path d="M2 3h20"/><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"/><path d="m7 21 5-5 5 5"/>'),
    play: svg('<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'),
    next: svg('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'),
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let key = null, timer;

  function html(list) {
    return list.map((a, i) => {
      const attrs = a.open ? `data-open="${esc(a.href)}"` : (a.k === 'next' ? '' : 'target="_blank" rel="noopener"');
      return `<a class="bar__act" href="${esc(a.href)}" ${attrs} data-label="${esc(a.label)}" aria-label="${esc(a.label)}" style="--i:${i}"><span>${ICONS[a.k]}</span></a>`;
    }).join('');
  }

  /* remplace les actions : les anciennes redescendent, la barre change de largeur, les nouvelles montent */
  function setActs(list) {
    list = list || [];
    const k = JSON.stringify(list);
    if (k === key) return;
    const first = key === null;
    key = k;
    clearTimeout(timer);
    slot.classList.remove('in');
    const apply = () => {
      slot.innerHTML = html(list);
      bar.style.setProperty('--acts', list.length);
      bar.classList.toggle('has-acts', list.length > 0);
      requestAnimationFrame(() => requestAnimationFrame(() => slot.classList.add('in')));
    };
    first || !slot.children.length ? apply() : (timer = setTimeout(apply, 300));
  }
  window.setBarActs = setActs;

  /* libellé au survol : chaque changement (nom → libellé → autre libellé → nom) roule toujours vers le haut,
     sous le même masque : le nouveau texte arrive par le bas, l'ancien sort par le haut */
  const roll = bar.querySelector('.bar__name .roll');
  if (matchMedia('(max-width: 520px)').matches) {   // mobile : nom court pour laisser la place aux boutons
    const full = roll.firstElementChild.textContent.trim().split(/\s+/);
    roll.firstElementChild.textContent = full[0][0] + '. ' + full.slice(1).join(' ').replace(/\w\S*/g, w => w[0] + w.slice(1).toLowerCase());
  }
  const name = roll.firstElementChild.textContent;
  hint.remove();
  let current = name, idle;
  function show(text) {
    if (text === current) return;
    current = text;
    clearTimeout(idle);
    const s = document.createElement('span');
    s.textContent = text;
    if (roll.children.length) s.setAttribute('aria-hidden', 'true');
    roll.append(s);
    void s.offsetWidth;   // le nouveau texte part bien d'en dessous avant de monter
    roll.style.setProperty('--y', roll.children.length - 1);
    // une fois le mouvement fini, on ne garde que le texte affiché (remis en position 0 sans animation)
    idle = setTimeout(() => {
      while (roll.children.length > 1) roll.firstElementChild.remove();
      roll.firstElementChild.removeAttribute('aria-hidden');
      roll.classList.add('is-reset');
      roll.style.setProperty('--y', 0);
      void roll.offsetWidth;
      roll.classList.remove('is-reset');
    }, 700);
  }
  const label = e => { const a = e.target instanceof Element && e.target.closest('.bar__act'); if (a) show(a.dataset.label); };
  slot.addEventListener('pointerover', label);
  slot.addEventListener('focusin', label);
  slot.addEventListener('pointerleave', () => show(name));
  slot.addEventListener('focusout', () => show(name));

  /* panneau : le bouton profil ouvre « à propos », le bouton Info (pages projet) ouvre la fiche du projet */
  const panel = document.getElementById('panel');
  const scrim = document.querySelector('.scrim');
  const sheets = [...bar.querySelectorAll('.m-sheet')];
  const btns = [...bar.querySelectorAll('[data-sheet]')];
  let openSheet = null;
  function setMenu(open, sheet) {
    const was = openSheet;
    sheet = open ? (sheet || was || 'about') : null;
    if (sheet && !sheets.some(s => s.dataset.sheet === sheet)) sheet = 'about';
    openSheet = sheet;
    if (sheet) sheets.forEach(s => { s.hidden = s.dataset.sheet !== sheet; });   // à la fermeture, le contenu reste le temps du repli
    bar.classList.toggle('is-open', !!sheet);
    btns.forEach(b => { const on = b.dataset.sheet === sheet; b.setAttribute('aria-expanded', String(on)); b.classList.toggle('is-on', on); });
    panel.inert = !sheet;
    scrim.hidden = !sheet;
    if (!sheet && was && bar.contains(document.activeElement)) btns.find(b => b.dataset.sheet === was)?.focus();
    if (!!sheet !== !!was) document.dispatchEvent(new CustomEvent('barmenu', { detail: { open: !!sheet } }));
  }
  btns.forEach(b => b.addEventListener('click', () => setMenu(openSheet !== b.dataset.sheet, b.dataset.sheet)));
  scrim.addEventListener('click', () => setMenu(false));
  window.barMenu = { set: setMenu };

  /* page projet : actions du projet + flèche vers le suivant (après la transition de page) */
  const b = document.body;
  if (b.dataset.acts !== undefined) {
    const list = JSON.parse(b.dataset.acts || '[]');
    let internal = false;
    try { internal = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) {}
    // les icônes arrivent une fois la transition de page terminée (sinon la barre change de taille en pleine transition)
    let done = false;
    const go = () => { if (!done) { done = true; setActs(list); } };
    const vt = document.activeViewTransition;
    if (vt) vt.finished.then(go, go);
    addEventListener('pagereveal', e => { if (e.viewTransition) e.viewTransition.finished.then(go, go); }, { once: true });
    const arm = () => setTimeout(go, internal ? 700 : 150);
    document.prerendering ? document.addEventListener('prerenderingchange', arm, { once: true }) : arm();   // page pré-rendue : attendre son affichage
  }
})();

/* survol du nom (en-tête + barre, ordinateur) : chaque lettre monte et laisse place à son double, en léger décalé.
   Les lettres sont découpées au moment du survol (le texte de la barre peut avoir été remplacé entre-temps) ;
   le double vient d'un ::after, le texte lu reste le même. */
(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const split = el => {
    if (!el || el.querySelector('.lr') || el.children.length) return;
    const t = el.textContent;
    el.textContent = '';
    [...t].forEach((c, i) => {
      const l = document.createElement('i');
      l.className = 'lr'; l.dataset.c = c; l.style.setProperty('--i', i); l.textContent = c;
      el.append(l);
    });
  };
  const head = document.querySelector('.head__id a');
  // le nom reste lisible tel quel par les lecteurs d'écran (lettres + doubles en ::after)
  document.querySelectorAll('.head__id a, .bar__name').forEach(a => { if (!a.getAttribute('aria-label')) a.setAttribute('aria-label', a.textContent.trim()); });
  if (head) { head.classList.add('lr-host'); head.addEventListener('pointerenter', () => split(head)); split(head); }
  const name = document.querySelector('.bar__name');
  if (name) {
    name.classList.add('lr-host');
    name.addEventListener('pointerenter', () => { const r = name.querySelector('.roll'); if (r && r.children.length === 1) split(r.firstElementChild); });
  }
})();
