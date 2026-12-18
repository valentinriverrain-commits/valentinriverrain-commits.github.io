/* Apparition du texte ligne par ligne, masquée (une seule courbe, pas de fondu) */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const sel = '.p-num, .p-info__id .p-muted, .p-info h1, .p-info__text p, .p-text p, .p-spec__t, .p-next__label b';
  const els = [...document.querySelectorAll(sel)];
  /* crédits : chaque ligne (libellé + valeur) monte sous son masque, l'une après l'autre */
  const credits = document.querySelector('.p-credits');
  if (credits) {
    credits.querySelectorAll('dt, dd').forEach((c, k) => {
      c.innerHTML = `<span class="ln"><span style="--i:${Math.floor(k / 2) + 3}">${c.innerHTML}</span></span>`;
    });
    els.push(credits);
  }
  /* liens sous l'intro (Voir le site, Infos) : chacun monte sous son masque, juste après les lignes du texte */
  const links = document.querySelector('.p-links');
  if (links) {
    [...links.children].forEach(c => { c.innerHTML = `<span class="ln"><span>${c.innerHTML}</span></span>`; });
    els.push(links);
  }
  const delayLinks = () => {
    if (!links) return;
    const n = links.parentElement.querySelectorAll('p .ln').length;
    [...links.children].forEach((c, k) => c.querySelector('.ln > span').style.setProperty('--i', n + k));
  };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.15 });

  function split(el) {
    const text = el.dataset.t || (el.dataset.t = el.textContent.trim());
    el.setAttribute('aria-label', text);
    el.innerHTML = text.split(/\s+/).map(w => `<span class="w">${w.replace(/</g, '&lt;')}</span>`).join(' ');
    const lines = []; let top = null;
    el.querySelectorAll('.w').forEach(w => {
      if (top === null || Math.abs(w.offsetTop - top) > 4) { lines.push([]); top = w.offsetTop; }
      lines[lines.length - 1].push(w.textContent);
    });
    el.innerHTML = lines.map((l, i) => `<span class="ln" aria-hidden="true"><span style="--i:${i}">${l.join(' ')}</span></span>`).join('');
  }
  const run = () => { els.forEach(el => { if (el === credits || el === links) return; const was = el.classList.contains('in'); split(el); if (was) el.classList.add('in'); }); delayLinks(); };
  // page pré-rendue en arrière-plan : on attend qu'elle soit réellement affichée pour lancer les apparitions
  const shown = new Promise(r => document.prerendering ? document.addEventListener('prerenderingchange', r, { once: true }) : r());
  Promise.all([shown, document.fonts ? document.fonts.ready : null]).then(() => {
    document.documentElement.classList.add('has-reveal');
    run();
    /* arrivée depuis une autre page du site : on attend la fin de la transition de page avant de lire l'animation */
    let internal = false;
    try { internal = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) {}
    setTimeout(() => els.forEach(el => io.observe(el)), internal ? 500 : 0);
    let w = innerWidth, t;
    addEventListener('resize', () => { if (innerWidth === w) return; w = innerWidth; clearTimeout(t); t = setTimeout(run, 200); });
  });
})();
