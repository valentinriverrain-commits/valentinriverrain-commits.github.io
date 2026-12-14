/* Archive : menu, calque et transitions, partagés par toutes les pages */
(()=>{
const REG=[{"n": "01", "slug": "folding-flat-chair", "name": "Folding Flat Chair", "short": "Folding Chair", "k": "Assises", "mat": "Bouleau", "mats": ["Bouleau"], "des": "Casegoods", "c": "2023", "hcm": 80.0, "ratio": 0.703, "cut": "../assets_web/s/pieces/folding-flat-chair/natural_00.webp", "strip": true}, {"n": "02", "slug": "rivet-side-table", "name": "Rivet Side Table", "short": "Rivet Table", "k": "Tables", "mat": "Aluminium", "mats": ["Aluminium"], "des": "Jonas Trampedach", "c": "2014", "hcm": 40.0, "ratio": 1.034, "cut": "../assets_web/s/pieces/rivet-side-table/00.webp", "strip": true}, {"n": "03", "slug": "farmhouse-trestle-table", "name": "Farmhouse Trestle Table", "short": "Farmhouse", "k": "Tables", "mat": "Chêne", "mats": ["Chêne"], "des": "FRAMA Studio", "c": "2019", "hcm": 74.0, "ratio": 1.287, "cut": "../assets_web/s/pieces/farmhouse-trestle-table/00.webp", "strip": true}, {"n": "04", "slug": "shelf-library", "name": "Shelf Library", "short": "Shelf Library", "k": "Rangement", "mat": "Acier blanc", "mats": ["Acier"], "des": "Kim Richardt", "c": "2022", "hcm": 108.4, "ratio": 0.83, "cut": "../assets_web/s/pieces/shelf-library/00.webp", "strip": true}, {"n": "05", "slug": "canvas-cabinet", "name": "Canvas Cabinet", "short": "Canvas", "k": "Rangement", "mat": "Chêne, toile", "mats": ["Chêne", "Toile"], "des": "Kim Richardt", "c": "2022", "hcm": 68.0, "ratio": 1.097, "cut": "../assets_web/s/pieces/canvas-cabinet/02.webp", "strip": true}, {"n": "06", "slug": "tasca-chair", "name": "Tasca Chair", "short": "Tasca Chair", "k": "Assises", "mat": "Aluminium", "mats": ["Aluminium"], "des": "Pedro Sottomayor", "c": "2022", "hcm": 78.8, "ratio": 0.576, "cut": "../assets_web/s/pieces/tasca-chair/00.webp", "strip": true}, {"n": "07", "slug": "aml-stool", "name": "AML Stool", "short": "AML Stool", "k": "Assises", "mat": "Pin", "mats": ["Pin"], "des": "Andreas Martin-Löf", "c": "2018", "hcm": 32.5, "ratio": 0.721, "cut": "../assets_web/s/pieces/aml-stool/00.webp", "strip": true}, {"n": "08", "slug": "union-easy-chair", "name": "Union Easy Chair", "short": "Union Chair", "k": "Assises", "mat": "Aluminium, lin", "mats": ["Aluminium", "Toile"], "des": "Michael Antrobus", "c": "2025", "hcm": 67.0, "ratio": 0.96, "cut": "../assets_web/s/pieces/union-easy-chair/00.webp", "strip": true}, {"n": "09", "slug": "rivet-chair", "name": "Rivet Chair", "short": "Rivet Chair", "k": "Assises", "mat": "Aluminium", "mats": ["Aluminium"], "des": "Jonas Trampedach", "c": "2011", "hcm": 80.5, "ratio": 0.66, "cut": "../assets_web/s/detoures/rivet-chair-aluminum_021.webp", "strip": true}, {"n": "10", "slug": "folding-flat-trestle-table", "name": "Folding Flat Trestle Table", "short": "Folding Flat Trestle Table", "k": "Tables", "mat": "Bouleau", "mats": ["Bouleau"], "des": "Casegoods", "c": "2024", "hcm": 75.0, "ratio": 1.724, "cut": "../assets_web/s/pieces/folding-flat-trestle-table/00.webp", "strip": false}, {"n": "11", "slug": "chair-01", "name": "Chair 01", "short": "Chair 01", "k": "Assises", "mat": "Bouleau", "mats": ["Bouleau"], "des": "FRAMA Studio", "c": "2018", "hcm": 81.0, "ratio": 0.674, "cut": "../assets_web/s/pieces/chair-01/00.webp", "strip": true}, {"n": "12", "slug": "rivet-case", "name": "Rivet Case", "short": "Rivet Case", "k": "Rangement", "mat": "Aluminium", "mats": ["Aluminium"], "des": "Jonas Trampedach", "c": "2014", "hcm": 48.1, "ratio": 1.598, "cut": "../assets_web/s/pieces/rivet-case/00.webp", "strip": false}, {"n": "13", "slug": "rivet-shelf", "name": "Rivet Shelf", "short": "Rivet Shelf", "k": "Rangement", "mat": "Aluminium", "mats": ["Aluminium"], "des": "Jonas Trampedach", "c": "2014", "hcm": 20.6, "ratio": 6.422, "cut": "../assets_web/s/pieces/rivet-shelf/00.webp", "strip": false}, {"n": "14", "slug": "bracket-shelf", "name": "Bracket Shelf", "short": "Bracket Shelf", "k": "Rangement", "mat": "Pin", "mats": ["Pin"], "des": "Frederik Gustav", "c": "2019", "hcm": 27.0, "ratio": 1.824, "cut": "../assets_web/s/pieces/bracket-shelf/00.webp", "strip": false}, {"n": "15", "slug": "t-table", "name": "T-Table", "short": "T-Table", "k": "Tables", "mat": "Terrazzo", "mats": ["Terrazzo"], "des": "FRAMA Studio", "c": "2017", "hcm": 55.0, "ratio": 0.724, "cut": "../assets_web/s/pieces/t-table/00.webp", "strip": true}, {"n": "16", "slug": "stool-01", "name": "Stool 01", "short": "Stool 01", "k": "Assises", "mat": "Bouleau", "mats": ["Bouleau"], "des": "FRAMA Studio", "c": "2020", "hcm": 76.0, "ratio": 0.633, "cut": "../assets_web/s/pieces/stool-01/c0_00.webp", "strip": false}, {"n": "17", "slug": "bench-01", "name": "Bench 01", "short": "Bench 01", "k": "Assises", "mat": "Bouleau", "mats": ["Bouleau"], "des": "FRAMA Studio", "c": "2020", "hcm": 46.0, "ratio": 2.041, "cut": "../assets_web/s/pieces/bench-01/c3_00.webp", "strip": true}, {"n": "18", "slug": "sintra-dining-table", "name": "Sintra Dining Table", "short": "Sintra Table", "k": "Tables", "mat": "Pierre, liège", "mats": ["Pierre"], "des": "Nicholai Wiig Hansen", "c": "2011", "hcm": 77.0, "ratio": 1.651, "cut": "../assets_web/s/pieces/sintra-dining-table/c1_00.webp", "strip": true}, {"n": "19", "slug": "adam-stool", "name": "Adam Stool", "short": "Adam Stool", "k": "Assises", "mat": "Acier, chêne", "mats": ["Acier", "Chêne"], "des": "Toke Lauridsen", "c": "2010", "hcm": 65.0, "ratio": 0.671, "cut": "../assets_web/s/pieces/adam-stool/c0_00.webp", "strip": false}, {"n": "20", "slug": "table-57", "name": "Table 57", "short": "Table 57", "k": "Tables", "mat": "Inox", "mats": ["Acier", "Pierre"], "des": "Per Holland Bastrup", "c": "1990", "hcm": 76.0, "ratio": 0.682, "cut": "../assets_web/s/pieces/table-57/c0_00.webp", "strip": true}, {"n": "21", "slug": "petit-rond-chair", "name": "Petit Rond Chair", "short": "Petit Rond", "k": "Assises", "mat": "Inox", "mats": ["Acier"], "des": "Troels Grum-Schwensen", "c": "2020", "hcm": 85.0, "ratio": 0.566, "cut": "../assets_web/s/pieces/petit-rond-chair/c0_00.webp", "strip": false}, {"n": "22", "slug": "triangolo-chair", "name": "Triangolo Chair", "short": "Triangolo", "k": "Assises", "mat": "Inox", "mats": ["Acier"], "des": "Per Holland Bastrup", "c": "1989", "hcm": 69.2, "ratio": 0.689, "cut": "../assets_web/s/pieces/triangolo-chair/c0_00.webp", "strip": true}, {"n": "23", "slug": "symmetry-lounge-chair", "name": "Symmetry Lounge Chair", "short": "Symmetry", "k": "Assises", "mat": "Frêne, lin", "mats": ["Frêne", "Toile"], "des": "Studio 0405", "c": "2022", "hcm": 71.0, "ratio": 1.209, "cut": "../assets_web/s/pieces/symmetry-lounge-chair/c0_00.webp", "strip": true}, {"n": "24", "slug": "circle-mirror", "name": "CM-1 Circle Mirror", "short": "CM-1 Mirror", "k": "Rangement", "mat": "Chêne, miroir", "mats": ["Chêne"], "des": "FRAMA Studio", "c": "2013", "hcm": 60.0, "ratio": 0.87, "cut": "../assets_web/s/pieces/circle-mirror/c0_00.webp", "strip": true}, {"n": "25", "slug": "64-bench", "name": "64 Bench", "short": "64 Bench", "k": "Assises", "mat": "Travertin, corten", "mats": ["Pierre", "Acier"], "des": "FRAMA Studio", "c": "2013", "hcm": 43.0, "ratio": 2.071, "cut": "../assets_web/s/pieces/64-bench/c0_00.webp", "strip": true}, {"n": "26", "slug": "frame-room-divider", "name": "Frame Room Divider", "short": "Room Divider", "k": "Rangement", "mat": "Chêne, toile", "mats": ["Chêne", "Toile"], "des": "FRAMA Studio", "c": "2019", "hcm": 180.0, "ratio": 0.651, "cut": "../assets_web/s/pieces/frame-room-divider/c0_00.webp", "strip": true}, {"n": "27", "slug": "bracket-chair", "name": "Bracket Chair", "short": "Bracket Chair", "k": "Assises", "mat": "Frêne", "mats": ["Frêne"], "des": "Frederik Gustav", "c": "2023", "hcm": 79.5, "ratio": 0.613, "cut": "../assets_web/s/pieces/bracket-chair/c1_00.webp", "strip": true}, {"n": "28", "slug": "easy-chair-01", "name": "Easy Chair 01", "short": "Easy Chair 01", "k": "Assises", "mat": "Bouleau", "mats": ["Bouleau"], "des": "FRAMA Studio", "c": "2021", "hcm": 72.0, "ratio": 1.039, "cut": "../assets_web/s/pieces/easy-chair-01/c0_00.webp", "strip": true}, {"n": "29", "slug": "tasca-table", "name": "Tasca Table", "short": "Tasca Table", "k": "Tables", "mat": "Aluminium", "mats": ["Aluminium"], "des": "Pedro Sottomayor", "c": "2026", "hcm": 75.5, "ratio": 1.029, "cut": "../assets_web/s/pieces/tasca-table/c0_00.webp", "strip": true}, {"n": "30", "slug": "petit-rond-table", "name": "Petit Rond Table", "short": "Petit Rond Table", "k": "Tables", "mat": "Inox", "mats": ["Acier"], "des": "Troels Grum-Schwensen", "c": "2025", "hcm": 73.0, "ratio": 1.084, "cut": "../assets_web/s/pieces/petit-rond-table/c0_00.webp", "strip": false}, {"n": "31", "slug": "rivet-box-table", "name": "Rivet Box Table", "short": "Rivet Box", "k": "Tables", "mat": "Aluminium", "mats": ["Aluminium"], "des": "Jonas Trampedach", "c": "2014", "hcm": 48.1, "ratio": 0.65, "cut": "../assets_web/s/pieces/rivet-box-table/c0_00.webp", "strip": true}, {"n": "32", "slug": "rivet-cart", "name": "Rivet Cart", "short": "Rivet Cart", "k": "Rangement", "mat": "Aluminium", "mats": ["Aluminium"], "des": "Jonas Trampedach", "c": "2021", "hcm": 65.0, "ratio": 0.514, "cut": "../assets_web/s/pieces/rivet-cart/c0_00.webp", "strip": true}, {"n": "33", "slug": "rivet-typecase", "name": "Rivet Typecase", "short": "Rivet Typecase", "k": "Rangement", "mat": "Aluminium", "mats": ["Aluminium"], "des": "Jonas Trampedach", "c": "2018", "hcm": 44.6, "ratio": 1.118, "cut": "../assets_web/s/pieces/rivet-typecase/c0_00.webp", "strip": true}, {"n": "34", "slug": "ratio-console", "name": "Ratio Console", "short": "Ratio Console", "k": "Rangement", "mat": "Bouleau", "mats": ["Bouleau"], "des": "Ilo", "c": "2024", "hcm": 40.0, "ratio": 3.211, "cut": "../assets_web/s/pieces/ratio-console/c0_00.webp", "strip": false}, {"n": "35", "slug": "symmetry-mirror", "name": "Symmetry Mirror", "short": "Symmetry Mirror", "k": "Rangement", "mat": "Frêne, miroir", "mats": ["Frêne"], "des": "Studio 0405", "c": "2023", "hcm": 163.2, "ratio": 0.301, "cut": "../assets_web/s/pieces/symmetry-mirror/c0_00.webp", "strip": false}, {"n": "36", "slug": "sheet-cabinet", "name": "Sheet Cabinet", "short": "Sheet Cabinet", "k": "Rangement", "mat": "Inox", "mats": ["Acier"], "des": "Bjørn van den Berg", "c": "2018", "hcm": 59.6, "ratio": 0.681, "cut": "../assets_web/s/pieces/sheet-cabinet/c0_00.webp", "strip": false}], MATS=[["Aluminium", "../assets_web/details/rivet-chair-aluminum_028.webp", "Brut, découpé au laser, riveté à froid. Il reste non traité et prend avec le temps une patine propre à chaque pièce."], ["Bouleau", "../assets_web/pieces/folding-flat-chair/03.webp", "Massif, parfois contreplaqué, verni ou teinté. Un bois clair et dense, qui garde les assemblages visibles."], ["Chêne", "../assets_web/pieces/farmhouse-trestle-table/08.webp", "Massif, avec ses nœuds, protégé à la cire-huile. Le veinage reste la première chose qu'on regarde."], ["Frêne", "../assets_web/pieces/bracket-chair/c1_05.webp", "Massif, teinté et laqué. Un bois dur au veinage marqué, qui porte les assises Bracket et la série Symmetry."], ["Pin", "../assets_web/pieces/aml-stool/08.webp", "Massif, huilé ou teinté. Le vert de l'AML Stool vient d'une peinture à l'huile de lin et de pigments naturels."], ["Pierre", "../assets_web/pieces/sintra-dining-table/c3_01.webp", "Marbre, calcaire, travertin : le plateau montre ses veines et son grain, poli ou brut selon la pièce."], ["Toile", "../assets_web/pieces/canvas-cabinet/05.webp", "Du coton épais de 590 g sur la Canvas Cabinet, du lin sur les assises et les paravents."], ["Acier", "../assets_web/pieces/shelf-library/x-shelf-steel_03.webp", "En acier laqué, en inox ou en corten brut, pour les structures, les rails et les bases."], ["Terrazzo", "../assets_web/pieces/t-table/02.webp", "Une matière minérale, sans finition ajoutée, tantôt apparente, tantôt lisse."]];
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], body=document.body;
const here=location.pathname.split('/').pop()||'index.html';
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const VIEWS={archive:'Archive',chrono:'Chronologie',matieres:'Matières'};
const COLS=['Assises','Tables','Rangement'];
const sheet=document.createElement('aside');
sheet.id='sheet'; sheet.className='paper'; sheet.tabIndex=-1; sheet.style.outline='0'; sheet.setAttribute('aria-label','Index');
sheet.innerHTML=`<div class="m-top"><div class="m-links" role="group" aria-label="Classer l'archive">${Object.entries(VIEWS).map(([k,l])=>`<button data-view="${k}" aria-pressed="false"><span class="box" aria-hidden="true"></span>${l}</button>`).join('')}</div></div>
<div class="m-head" aria-hidden="true"><span>Index</span><span id="m-count"></span><span><span id="m-span"></span><span id="m-sheet"></span></span></div>
<div id="cols"></div>
<div id="page" hidden></div>
<img id="cut" alt=""><p id="tag" aria-hidden="true"></p>`;
body.append(sheet);
const tag=$('#tag'), cut=$('#cut'), btn=$('#toggle'), cols=$('#cols'), page=$('#page');
const A=window.Archive={REG,onPick:null,toggle};
let view='archive', current=null;

const LI={
  chrono:()=>[...new Set(REG.map(p=>+p.c))].sort((a,b)=>a-b).map(y=>`<section class="yr"><h2>${y}</h2><div class="line">${REG.filter(p=>+p.c===y).map(p=>`<a class="fr" href="${p.slug}.html" style="--h:${p.hcm};--r:${p.ratio}"><img loading="lazy" decoding="async" src="../assets_web/trim/${p.slug}.webp" alt=""><span>[${p.n}] ${p.name}</span><span>${p.des}</span></a>`).join('')}</div></section>`).join(''),
  matieres:()=>MATS.map(([m,img,t])=>`<section class="mat"><figure><img loading="lazy" decoding="async" src="${img}" alt="Gros plan : ${m.toLowerCase()}"></figure><div><h2>${m}</h2><p>${t}</p><ul>${REG.filter(p=>p.mats.includes(m)).map(p=>`<li><a href="${p.slug}.html"><span>[${p.n}] ${p.name}</span><span>→</span></a></li>`).join('')}</ul></div></section>`).join(''),
};
let seen=null;
function reveal(){
  if(seen)seen.disconnect();
  if(reduce||!('IntersectionObserver' in window))return;
  page.classList.add('anim');
  $$('.yr').forEach(y=>y.querySelectorAll('.fr').forEach((f,i)=>{f.style.transitionDelay=(.15+i*.12)+'s'}));
  seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');seen.unobserve(e.target)}}),{root:page,rootMargin:'0px 0px -14% 0px',threshold:.05});
  $$('.yr').forEach(y=>seen.observe(y));
}
function render(k){
  view=k; const list=k==='archive', box=list?cols:page;
  cols.hidden=!list; page.hidden=list; page.classList.remove('anim');
  const yrs=REG.map(p=>+p.c);
  $('#m-count').textContent=REG.length+' pièces'; $('#m-span').textContent=Math.min(...yrs)+'–'+Math.max(...yrs); $('#m-sheet').textContent='Feuille '+(Object.keys(VIEWS).indexOf(k)+1)+'/3';
  if(list)cols.innerHTML=COLS.map(t=>`<section class="col"><h2><span>${t==='Rangement'?'Rangement & objets':t}</span><span>(${String(REG.filter(p=>p.k===t).length).padStart(2,'0')})</span></h2>${REG.filter(p=>p.k===t).map(p=>`<a class="row" data-n="${p.n}" href="${p.slug}.html"><img class="r-img" loading="lazy" src="${p.cut}" alt=""><span>[${p.n}]</span><span>${p.name}</span><span>${p.mat}</span></a>`).join('')}</section>`).join('');
  else{cut.classList.remove('on');tag.classList.remove('on');page.innerHTML=LI[k]();page.scrollTop=0;if(k==='chrono')reveal()}
  $$('.m-links button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===k));
  box.classList.remove('swap'); void box.offsetWidth; box.classList.add('swap');
}
function pick(row){
  if(!row)return;
  $$('.row').forEach(r=>r.classList.toggle('on',r===row));
  const p=REG.find(x=>x.n===row.dataset.n), bottom=innerHeight-40, end=e=>e.querySelector('.row:last-child').getBoundingClientRect().bottom;
  let col=row.closest('.col'); if(bottom-end(col)<180)col=$$('.col').reduce((a,b)=>end(b)<end(a)?b:a);
  const c=col.getBoundingClientRect(), top=Math.max(end(col)+16,bottom-440), foot=bottom-30;
  current=p.n;
  cut.src=p.cut; cut.style.cssText=`left:${c.left-sheet.offsetLeft}px;top:${top}px;width:${c.width}px;height:${foot-top-12}px`; cut.classList.add('on');
  tag.innerHTML=`<span>[${p.n}] ${p.name}</span><span>${p.des}, ${p.c}</span>`; tag.style.cssText=`left:${c.left-sheet.offsetLeft}px;top:${foot}px;width:${c.width}px`; tag.classList.add('on');
  if(A.onPick)A.onPick(p);
}
const rowOf=n=>$(`.row[data-n="${n}"]`);
function holes(){
  $$('.paper,#slip').forEach(e=>{const h=e.offsetHeight||innerHeight;e.style.setProperty('--hy',(h-32)/Math.max(1,Math.round((h-32)/28))+'px')});
}
const content=$('main');
function toggle(o){
  body.classList.remove('slip'); body.classList.toggle('open',o);
  btn.setAttribute('aria-expanded',o); btn.setAttribute('aria-label',o?"Fermer l'index":"Ouvrir l'index");
  if(content)content.toggleAttribute('inert',o);
  const foot=$('.foot'); if(foot)foot.toggleAttribute('inert',o);
  if(o){
    holes();
    const cur=REG.find(p=>p.slug+'.html'===here)||REG.find(p=>p.n===A.current)||REG[0];
    current=cur.n; if(view==='archive')pick(rowOf(cur.n));
    sheet.focus({preventScroll:true});
  }else btn.focus({preventScroll:true});
}
btn.addEventListener('click',e=>{e.stopPropagation();toggle(!body.classList.contains('open'))});
sheet.addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b){render(b.dataset.view);if(view==='archive')pick(rowOf(current)||$('.row'))}});
sheet.addEventListener('pointerover',e=>{const r=e.target.closest('.row');if(r&&!r.classList.contains('on'))pick(r)});
sheet.addEventListener('focusin',e=>{const r=e.target.closest('.row');if(r)pick(r)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&body.classList.contains('open'))toggle(false)});
addEventListener('resize',holes); holes(); render('archive');
setTimeout(()=>document.documentElement.classList.remove('tr-in'),1200);

/* Calque caractéristiques */
const slip=$('#slip');
if(slip){
  let from=null;
  const open=el=>{from=el;const im=el.querySelector&&el.querySelector('img');if(im)$('#s-img').src=im.currentSrc||im.src;body.classList.add('slip');content.toggleAttribute('inert',true);slip.focus({preventScroll:true})};
  const close=()=>{body.classList.remove('slip');content.toggleAttribute('inert',false);if(from)from.focus({preventScroll:true})};
  document.addEventListener('click',e=>{
    if(e.target.closest('#slip')){if(e.target.closest('#close'))close();return}
    const t=e.target.closest('button.tile:not(.sw),#open');
    if(body.classList.contains('slip'))close(); else if(t)open(t);
  });
  addEventListener('keydown',e=>{if(e.key==='Escape'&&body.classList.contains('slip'))close()});
}

/* Changement de page : une feuille perforée passe devant, avec le nom de la destination */
function turn(url){
  const go=()=>{location.href=url};
  const slug=url.replace(/\.html$/,''), p=REG.find(x=>x.slug===slug), label=p?p.name:'Archive';
  if(reduce)return go();
  try{sessionStorage.setItem('tr',label)}catch(e){}
  const t=document.createElement('div'); t.className='tr'; t.textContent=label; body.append(t);
  t.animate([{transform:'translateX(102%)'},{transform:'none'}],{duration:620,easing:'cubic-bezier(.65,0,.35,1)',fill:'forwards'}).finished.then(go);
  setTimeout(go,800);
  addEventListener('pageshow',e=>{if(e.persisted){t.remove();document.documentElement.classList.remove('tr-in')}},{once:true});
}
const fade=turn;
A.fade=fade;
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href$=".html"]');
  if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;
  if(a.hasAttribute('data-home')){
    if(body.classList.contains('home'))return;
    try{if(body.dataset.n)sessionStorage.setItem('retour',body.dataset.n)}catch(err){}
  }
  e.preventDefault(); turn(a.getAttribute('href'));
});
})();
