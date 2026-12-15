/* Animation des slides Torso exportées de Figma (texte vectorisé).
   Chaque calque du SVG est classé d'après sa boîte : barre de nav, ligne, image, point de trame, panneau ou texte,
   puis reçoit une entrée (révélation par masque, zoom dans le cadre, tracé…) et, pour certains, une boucle. */
(function () {
  const W = 1920, H = 1080, NS = "http://www.w3.org/2000/svg";
  const stage = document.getElementById("stage"), svg = stage.querySelector("svg");

  /* mise à l'échelle de la scène 1920×1080 dans la fenêtre */
  const fit = () => { const s = Math.min(innerWidth / W, innerHeight / H); gsap.set(stage, { xPercent: -50, yPercent: -50, scale: s }); };
  addEventListener("resize", fit); fit();

  let defs = svg.querySelector(":scope > defs");
  if (!defs) { defs = document.createElementNS(NS, "defs"); svg.appendChild(defs); }
  let uid = 0;

  /* ---------- 1. calques ---------- */
  const SKIP = new Set(["defs", "mask", "clipPath", "style", "title", "desc", "pattern", "linearGradient", "radialGradient", "filter"]);
  const root = svg.querySelector(":scope > g[clip-path]") || svg;
  const units = [];
  (function walk(parent, depth) {
    [...parent.children].forEach((el, k) => {
      if (SKIP.has(el.tagName)) return;
      const b = el.getBBox();
      if (!b.width && !b.height) return;
      /* fond de la slide */
      if (depth === 0 && k < 2 && el.tagName === "rect" && b.width >= W && b.height >= H) return;
      /* groupe trop grand : on anime ses enfants un par un */
      if (el.tagName === "g" && el.children.length >= 1 && (b.width * b.height > W * H * 0.15 || b.width > 640) && depth < 5) return walk(el, depth + 1);
      /* colonne groupée (visuel + titre + texte empilés) : on l'anime élément par élément, comme ses voisines */
      if (el.tagName === "g" && el.children.length > 1 && b.height > 300 && b.width < 640 && depth < 5) return walk(el, depth + 1);
      units.push(el);
    });
  })(root, 0);

  /* enveloppe chaque calque dans un <g> (le masque de révélation se pose sur l'enveloppe) */
  const items = units.map(el => {
    const g = document.createElementNS(NS, "g");
    el.parentNode.insertBefore(g, el); g.appendChild(el);
    const b = g.getBBox();
    const html = el.outerHTML.slice(0, 400);
    const isImg = el.tagName === "image" || /url\(#pattern/.test(el.getAttribute("fill") || "") || (el.tagName === "g" && !!el.querySelector("image,[fill^='url(#pattern']") && el.querySelectorAll("path").length < 4);
    const d = el.getAttribute("d") || "";
    const simple = el.tagName === "rect" || (el.tagName === "path" && d.length < 400);
    let kind;
    if (b.y + b.height <= 66) kind = "nav";
    else if (isImg) kind = "img";
    else if (b.height <= 2.5 || b.width <= 2.5) kind = "line";
    else if (b.width < 26 && b.height < 26) kind = "dot";
    else if (simple && b.width * b.height > 30000) kind = "panel";
    else kind = "text";
    return { el, g, b, kind, html };
  });
  /* un petit calque isolé (« T1 », « 007 »…) est du texte, pas un point de trame : les points d'une trame sont nombreux et de même taille */
  const tiny = {}, sk = i => Math.round(i.b.width / 2) + "x" + Math.round(i.b.height / 2);
  items.forEach(i => { if (i.kind === "dot") tiny[sk(i)] = (tiny[sk(i)] || 0) + 1; });
  items.forEach(i => { if (i.kind === "dot" && tiny[sk(i)] < 12) i.kind = "text"; });

  /* masque rectangulaire autour d'une boîte */
  function clip(it, pad, box) {
    const id = "rv" + (++uid), cp = document.createElementNS(NS, "clipPath"), r = document.createElementNS(NS, "rect");
    cp.setAttribute("id", id); cp.setAttribute("clipPathUnits", "userSpaceOnUse");
    const b = box || it.b;
    r.setAttribute("x", b.x - pad); r.setAttribute("y", b.y - pad);
    r.setAttribute("width", b.width + 2 * pad); r.setAttribute("height", b.height + 2 * pad);
    cp.appendChild(r); defs.appendChild(cp); it.g.setAttribute("clip-path", `url(#${id})`);
    return r;
  }

  /* ---------- 2. entrée ---------- */
  const tl = gsap.timeline({ paused: true });
  const loops = [];
  const reading = (a, c) => (Math.round(a.b.y / 70) - Math.round(c.b.y / 70)) || (a.b.x - c.b.x);
  /* carte qui contient un calque : le plus petit panneau ou image qui englobe son centre */
  const boxes = items.filter(i => i.kind === "panel" || (i.kind === "img" && i.b.width < 1200));
  /* contenu = entièrement dans le conteneur (tolérance 6 px), sinon un décor qui déborde « avale » une carte voisine */
  const inside = (it, p) => { const t = 6;
    return p !== it && it.b.x >= p.b.x - t && it.b.y >= p.b.y - t && it.b.x + it.b.width <= p.b.x + p.b.width + t
      && it.b.y + it.b.height <= p.b.y + p.b.height + t && it.b.width * it.b.height < p.b.width * p.b.height; };
  items.forEach(it => { it.card = boxes.filter(p => inside(it, p)).sort((a, c) => a.b.width * a.b.height - c.b.width * c.b.height)[0] || null; });
  /* visuel qui déborde de sa carte (tracé masqué par la carte) : rattaché à la carte qu'il recouvre le plus,
     s'il commence à hauteur des cartes (les grands décors qui viennent d'en haut ne sont pas concernés) */
  const cardsOnly = boxes.filter(p => p.kind === "panel" && p.b.width < 700 && p.b.height < 700);
  const overlap = (a, c) => Math.max(0, Math.min(a.x + a.width, c.x + c.width, W) - Math.max(a.x, c.x, 0))
                          * Math.max(0, Math.min(a.y + a.height, c.y + c.height, H) - Math.max(a.y, c.y, 0));
  items.forEach(it => {
    if (it.card || it.kind === "panel" || it.kind === "nav" || cardsOnly.includes(it)) return;
    /* (p.card !== it : pas de boucle, sinon aucun des deux n'entre dans la séquence et ils restent visibles d'emblée) */
    const best = cardsOnly.map(p => [p, overlap(it.b, p.b)]).filter(([p, o]) => o > 0 && it.b.y >= p.b.y - 150 && p.card !== it)
      .sort((a, c) => c[1] - a[1])[0];
    if (best && best[1] >= 0.2 * best[0].b.width * best[0].b.height) it.card = best[0];
  });
  /* visuel posé sur un fond (motif « Sounds ») : sa boîte déborde du cadre visible ; ce qui est hors du fond
     (titre, texte) reprend sa place dans l'ordre de lecture au lieu d'être joué avec le visuel */
  items.forEach(it => { const c = it.card;
    if (c && c.kind === "img" && it.kind !== "panel") { const p = items.find(x => x.kind === "panel" && x.card === c); if (p && !inside(it, p)) it.card = null; } });
  /* ordre : lecture de la slide, mais une carte joue son contenu juste après elle (carte par carte) */
  const order = [];
  const push = it => { order.push(it); items.filter(c => c.card === it && c.kind !== "dot" && c.kind !== "nav").sort(reading).forEach(push); };
  items.filter(i => !i.card && i.kind !== "dot" && i.kind !== "nav").sort(reading).forEach(push);
  const step = Math.min(0.06, 1.7 / Math.max(order.length, 1));

  /* nav : apparaît d'un bloc */
  const nav = items.filter(i => i.kind === "nav").map(i => i.g);
  if (nav.length) tl.from(nav, { opacity: 0, y: -10, duration: .6, ease: "power2.out", stagger: .015 }, 0);

  order.forEach((it, n) => {
    const t = 0.2 + n * step, b = it.b;
    if (it.kind === "text") {
      /* révélation par masque : le texte monte depuis sous sa ligne */
      clip(it, 3);
      const big = b.height > 60;
      /* décalage limité à 140 px : un grand visuel resterait en partie visible, il entre aussi en fondu */
      const tall = b.height + 6 > 140;
      tl.from(it.el, { y: Math.min(b.height + 6, 140), opacity: tall ? 0 : 1, duration: big ? 1.1 : .8, ease: "power3.out" }, t);
    } else if (it.kind === "line") {
      const hor = b.width >= b.height;
      tl.from(it.g, { scaleX: hor ? 0 : 1, scaleY: hor ? 1 : 0, transformOrigin: "0% 0%", duration: 1.1, ease: "power3.inOut" }, t);
    } else if (it.kind === "panel" && it.card && it.card.kind === "img") {
      /* fond posé sous un visuel (motif « Sounds ») : il se dévoile avec lui, au même rythme que les images voisines */
      const r = clip(it, 0);
      tl.from(r, { attr: { y: b.y + b.height, height: 0 }, duration: 1.1, ease: "power3.inOut" }, 0.2 + order.indexOf(it.card) * step);
    } else if (it.kind === "panel") {
      tl.from(it.g, { opacity: 0, scale: .97, transformOrigin: "50% 50%", duration: .9, ease: "power3.out" }, t);
    } else if (it.kind === "img") {
      /* l'image se dévoile du bas vers le haut et dézoome dans son cadre */
      /* posé sur un fond (motif « Sounds ») : le masque suit le fond, le motif ne déborde pas pendant l'entrée */
      const bg = items.find(x => x.kind === "panel" && x.card === it), bb = bg ? bg.b : b;
      const r = clip(it, 0, bb);
      tl.from(r, { attr: { y: bb.y + bb.height, height: 0 }, duration: 1.1, ease: "power3.inOut" }, t)
        .from(it.el, { scale: 1.15, transformOrigin: "50% 50%", duration: 1.8, ease: "power3.out" }, t);
      /* boucle : respiration lente dans le cadre */
      loops.push(() => gsap.to(it.el, { scale: 1.035, transformOrigin: "50% 50%", duration: 7 + (n % 3), ease: "sine.inOut", yoyo: true, repeat: -1 }));
    }
  });

  /* trames de points : apparition en vague, puis scintillement */
  /* trames de points, groupées par carte. Comportement par carte (window.DOTS, de gauche à droite) :
     twinkle : apparition en balayage puis scintillement aléatoire
     pulse   : apparition depuis le centre puis impulsions qui partent du centre
     wave    : apparition de gauche à droite puis vague qui traverse la trame en continu */
  const all = items.filter(i => i.kind === "dot"), groups = new Map();
  all.forEach(d => { const k = d.card || "free"; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(d); });
  const cards = [...groups.entries()].sort((a, c) => (a[0].b ? a[0].b.x : 1e9) - (c[0].b ? c[0].b.x : 1e9));
  cards.forEach(([card, dots], ci) => {
    const mode = (window.DOTS || [])[ci] || "twinkle";
    const pos = d => [d.b.x + d.b.width / 2, d.b.y + d.b.height / 2];
    const xs = dots.map(d => pos(d)[0]), ys = dots.map(d => pos(d)[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rMax = Math.hypot(x1 - cx, y1 - cy) || 1, span = x1 - x0 || 1;
    /* la trame entre quand sa carte est arrivée */
    const t0 = card && card.b ? Math.max(.3, 0.2 + order.indexOf(card) * step + .3) : .4;
    dots.forEach(d => {
      const [x, y] = pos(d);
      gsap.set(d.g, { transformOrigin: "50% 50%" });
      const k = mode === "pulse" ? Math.hypot(x - cx, y - cy) / rMax : (x - x0) / span;
      tl.from(d.g, { opacity: 0, scale: 0, duration: .5, ease: "back.out(2)" }, t0 + k * 1.1 + (mode === "twinkle" ? ((y % 97) / 97) * .25 : 0));
    });
    if (dots.length < 12) return;
    if (mode === "twinkle") loops.push(() => {
      (function tick() {
        gsap.to(dots[Math.floor(Math.random() * dots.length)].g, { opacity: .15, duration: .35, yoyo: true, repeat: 1, ease: "sine.inOut" });
        setTimeout(tick, 90 + Math.random() * 160);
      })();
    });
    else loops.push(() => {
      /* une passe : chaque point gonfle et revient, décalé selon sa distance (pulse) ou sa colonne (wave) */
      const PERIOD = mode === "pulse" ? 2.4 : 3.2, TRAVEL = mode === "pulse" ? 1.1 : 1.8;
      const pass = gsap.timeline({ repeat: -1, repeatDelay: Math.max(0, PERIOD - TRAVEL - .7) });
      dots.forEach(d => {
        const [x, y] = pos(d), k = mode === "pulse" ? Math.hypot(x - cx, y - cy) / rMax : (x - x0) / span;
        pass.to(d.g, mode === "pulse"
          ? { scale: 1.55, duration: .35, yoyo: true, repeat: 1, ease: "sine.inOut" }
          : { scale: 1.45, y: -6, duration: .35, yoyo: true, repeat: 1, ease: "sine.inOut" }, k * TRAVEL);
      });
    });
  });

  /* lancement */
  gsap.set(stage, { visibility: "visible" });
  tl.eventCallback("onComplete", () => loops.forEach(f => f()));
  /* ?t=1.2 : fige la slide à cet instant (contrôle, captures) */
  const tq = new URLSearchParams(location.search).get("t");
  if (tq !== null) tl.pause(+tq); else tl.play(0);

  /* ---------- 3. navigation ---------- */
  const go = k => {
    const n = window.CURRENT + k;
    if (n < 0 || n >= window.SLIDES.length) return;
    try { if (parent !== window && parent.DECK) { parent.DECK.go(n); return; } } catch (e) {}   // dans le lecteur (index.html) : c'est lui qui change d'écran
    gsap.to(stage, { opacity: 0, duration: .3, ease: "power1.in", onComplete: () => { location.href = window.SLIDES[n] + ".html"; } });
  };
  addEventListener("keydown", e => {
    if (["ArrowRight", "ArrowLeft", " "].includes(e.key) && parent !== window) { try { if (parent.DECK) { e.preventDefault(); return; } } catch (x) {} }   // le lecteur écoute déjà ces touches
    if (["ArrowRight", "PageDown", " "].includes(e.key)) { e.preventDefault(); go(1); }
    else if (["ArrowLeft", "PageUp"].includes(e.key)) go(-1);
    else if (e.key === "r" || e.key === "R") location.reload();
    else if (e.key === "f" || e.key === "F") (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen());
  });
  stage.addEventListener("click", e => go(e.clientX < innerWidth * .25 ? -1 : 1));

  window.TORSO_DECK = { items, tl };
})();
