/* =====================================================================
   Anouk Journo — script de la page d'accueil
   les livres (liste L), le tourniquet 3D, la fiche d'un livre, la vidéo de la loupe.
   Les livres seront déplacés dans donnees/livres.json avec la page catalogue.
   ===================================================================== */
(() => {   /* fonction englobante : les anciens Safari (iPadOS 16) gèrent mal les fonctions déclarées dans un simple bloc */
const C = {j:'#2E8A96', a:'#C98A98', p:'#D9C26A'};
const T = {
 fr:{u:{j:'Jeunesse',a:'Adultes',p:'Poésie'}, date:'Date à préciser', aucun:'Aucun livre dans cet univers.', sig:'Signature', par:'Parution', ed:'Éditeur', col:'Collection', univ:'Univers', apre:'à préciser', am:'Découvrir aux Éditions L’AMagie', nouv:'Voir la nouvelle édition', edit:'Voir chez l’éditeur', lien:'Lien à compléter.', fiche:'Voir la fiche complète', fermer:'Fermer la fiche', prec:'Livre précédent', suiv:'Livre suivant', cf:'Livres d’Anouk Journo. Flèches gauche et droite pour parcourir, Entrée pour ouvrir la fiche.', lentille:'Entrer dans la bibliothèque'},
 en:{u:{j:'Young readers',a:'Adult',p:'Poetry'}, date:'Date to be confirmed', aucun:'No books in this category.', sig:'Author', par:'Published', ed:'Publisher', col:'Series', univ:'Readership', apre:'to be confirmed', am:'Discover at Éditions L’AMagie', nouv:'See the new edition', edit:'See the publisher’s page', lien:'Link to be added.', fiche:'See the full page', fermer:'Close', prec:'Previous book', suiv:'Next book', cf:'Books by Anouk Journo. Use the left and right arrows to browse, Enter to open a book.', lentille:'Enter the library'}
};
const t = k => T[Site.lang][k];
const U = new Proxy({}, {get:(_,k) => T[Site.lang].u[k]});
const AM = 'https://www.l-amagie.art/';
/* les livres viennent de donnees/livres.js, le fichier partagé avec le catalogue et les fiches */
const L = window.LIVRES.map(b => ({id: b.id, t: b.titre, y: b.annee, e: b.editeur, c: b.collection, u: b.univers, img: b.id, href: b.lien, note: b.note, sig: b.signature || 'Anouk Journo'}));

const esc = s => String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const nuances = {j:['#0F4C55','#1D5F4A','#1E4A3E'],a:['#5E2E36','#7A3E45'],p:['#2F4A2E','#24443F','#4B5A26']};
const couverture = (b,i) => b.img
  ? `<img data-src="${Site.racine}couvertures/${esc(b.img)}.webp" alt="Couverture : ${esc(b.t)}" draggable="false" decoding="async" width="420" height="590">`
  : `<span class="faux" style="background:linear-gradient(160deg,${nuances[b.u][i%nuances[b.u].length]},#121A1E 130%)"><i>${esc(b.sig)}</i><b>${esc(b.t)}</b><em>${esc(b.e)}</em></span>`;

/* tourniquet */
const cf = document.getElementById('cf'), leg = document.getElementById('legende'), cpt = document.getElementById('compteur'), lueur = document.getElementById('lueur');
let liste = L, pos = 0, cible = 0, els = [], items = [], anim = null, bouge = false, W = 200;
function construire(){
  els.forEach(e => e.remove());
  els = liste.map((b,i) => {
    const el = document.createElement('button');
    el.className = 'livre'; el.type = 'button'; el.tabIndex = -1; el.setAttribute('aria-label', b.t);
    el.innerHTML = `<span class="couv">${couverture(b,i)}<i class="vitrage"></i><i class="ombre-couv"></i></span><span class="reflet" aria-hidden="true">${couverture(b,i).replace(/alt="[^"]*"/,'alt=""')}</span>`;
    cf.appendChild(el); return el;
  });
  /* références mises en cache : rien n'est recherché ni mesuré pendant l'animation */
  items = els.map(el => ({el, rf: el.querySelector('.reflet'), o: el.querySelector('.ombre-couv'), imgs: [...el.querySelectorAll('img[data-src]')], v: '', t: '', z: '', op: '', r: '', oo: ''}));
  W = els[0]?.offsetWidth || 200;
  pos = cible = 0; rendu(); legende(); precharger();
}
function rendu(){
  for (let i = 0; i < items.length; i++) {
    const it = items[i], el = it.el, d = i - pos, ad = Math.abs(d);
    if (ad > 7.5) { if (it.v !== 'hidden') { el.style.visibility = it.v = 'hidden'; } continue; }
    if (it.v !== 'visible') el.style.visibility = it.v = 'visible';
    const sg = Math.sign(d), a1 = Math.min(ad,1), a2 = Math.max(ad-1,0);
    const t = `translate3d(${(sg*(a1*W*.66 + a2*W*.36)).toFixed(1)}px,0,${(-a1*W*.5 - a2*18).toFixed(1)}px) rotateY(${(-sg*a1*52).toFixed(2)}deg)`;
    if (t !== it.t) el.style.transform = it.t = t;
    const z = String(200 - Math.round(ad*10)); if (z !== it.z) el.style.zIndex = it.z = z;
    const op = ad > 6.5 ? Math.max(0, 7.5 - ad).toFixed(2) : '1'; if (op !== it.op) el.style.opacity = it.op = op;
    const r = ad < 3.5 ? 'visible' : 'hidden'; if (it.rf && r !== it.r) it.rf.style.visibility = it.r = r;
    const oo = (Math.min(.45, a1*.25 + a2*.05) * .45).toFixed(2); if (it.o && oo !== it.oo) it.o.style.opacity = it.oo = oo;
    if (pret && it.imgs.length) charger(it);
  }
}
/* couvertures : les plus proches tout de suite, les autres en douceur pendant les temps morts */
let pret = false;
function charger(it){ for (const im of it.imgs) { im.src = im.dataset.src; im.removeAttribute('data-src'); } it.imgs = []; }
function precharger(){
  const reste = items.filter(it => it.imgs.length);
  const suite = () => { const it = reste.shift(); if (!it) return; if (it.imgs.length) charger(it); (window.requestIdleCallback || (f => setTimeout(f, 120)))(suite, {timeout: 800}); };
  if (pret) { suite(); return; }
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); pret = true; rendu(); suite(); } }, {rootMargin: '300px'}).observe(cf);
}
function legende(){
  const k = Math.round(cible), b = liste[k]; if (!b) { leg.innerHTML = `<p>${t('aucun')}</p>`; return; }
  leg.innerHTML = `<h3>${esc(b.t)}</h3><p>${b.y ? b.y : t('date')} · ${esc(b.e)}${b.c ? ' · ' + esc(b.c) : ''}</p><span class="pastille" style="--t:${C[b.u]}">${U[b.u]}</span>${b.sig !== 'Anouk Journo' ? `<span class="pastille" style="--t:${C.a}">${esc(b.sig)}</span>` : ''}${b.note ? `<p style="margin-top:8px;font-size:14px">${esc(b.note)}</p>` : ''}`;
  cpt.textContent = `${k + 1} / ${liste.length}`;
  lueur.style.setProperty('--l', C[b.u]);
}
function boucle(){ pos += (cible - pos) * .2; if (Math.abs(cible - pos) < .003) { pos = cible; anim = null; rendu(); return; } rendu(); anim = requestAnimationFrame(boucle); }
function aller(k){ cible = Math.max(0, Math.min(liste.length - 1, k)); legende(); if (Site.reduit()) { pos = cible; rendu(); return; } if (!anim) anim = requestAnimationFrame(boucle); }
let x0 = 0, p0 = 0, tire = false, vx = 0, xp = 0, tp = 0;
cf.addEventListener('pointerdown', e => { tire = true; bouge = false; x0 = xp = e.clientX; tp = performance.now(); p0 = pos; vx = 0; cf.setPointerCapture(e.pointerId); cf.classList.add('tire'); if (anim) { cancelAnimationFrame(anim); anim = null; } });
cf.addEventListener('pointermove', e => {
  if (!tire) return; const dx = e.clientX - x0; if (Math.abs(dx) > 6) bouge = true;
  const now = performance.now();
  vx = (e.clientX - xp) / Math.max(1, now - tp); xp = e.clientX; tp = now;
  pos = Math.max(-.4, Math.min(liste.length - .6, p0 - dx / (W * .45))); cible = pos; rendu();
});
/* un appui sans glisser vaut un clic : livre central → aperçu, livre latéral → il vient au centre
   (le glisser capture le pointeur, le clic est donc reconnu ici plutôt que sur le livre) */
const lacher = e => {
  if (!tire) return; tire = false; cf.classList.remove('tire');
  if (!bouge && e && e.type === 'pointerup') {
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('.livre'), k = els.indexOf(el);
    if (k > -1) { pos = cible; if (k === Math.round(cible)) ouvrir(liste[k]); else aller(k); return; }
  }
  aller(Math.round(pos - vx * 2.2)); setTimeout(() => bouge = false, 30);
};
cf.addEventListener('pointerup', lacher); cf.addEventListener('pointercancel', lacher);
let roue = 0;
cf.addEventListener('wheel', e => { if (Math.abs(e.deltaX) < 1 && !e.shiftKey) return; e.preventDefault(); roue += e.deltaX || e.deltaY; if (Math.abs(roue) > 45) { aller(cible + Math.sign(roue)); roue = 0; } }, {passive:false});
cf.addEventListener('keydown', e => {
  const k = {ArrowRight:cible+1, ArrowLeft:cible-1, Home:0, End:liste.length-1}[e.key];
  if (k !== undefined) { aller(k); e.preventDefault(); } else if (e.key === 'Enter' || e.key === ' ') { if (liste[cible]) ouvrir(liste[cible]); e.preventDefault(); }
});
document.getElementById('prec').addEventListener('click', () => aller(cible - 1));
document.getElementById('suiv').addEventListener('click', () => aller(cible + 1));
for (const o of document.querySelectorAll('.onglet')) o.addEventListener('click', () => {
  document.querySelectorAll('.onglet').forEach(x => x.setAttribute('aria-pressed', String(x === o)));
  liste = o.dataset.u === 'tous' ? L : L.filter(b => b.u === o.dataset.u); construire();
});
const obsTaille = new ResizeObserver(() => { W = els[0]?.offsetWidth || 200; for (const it of items) it.t = ''; rendu(); }); obsTaille.observe(cf);


/* fiche */
const dlg = document.getElementById('fiche'), corps = document.getElementById('ficheCorps');
function ouvrir(b){
  const chezAM = b.e.includes('AMagie'), nouvelle = !chezAM && (b.note || '').includes('L’AMagie');
  const bouton = b.href ? `<a class="btn verre premier" href="${esc(b.href)}" data-s="livres">${chezAM ? t('am') : nouvelle ? t('nouv') : t('edit')}</a>` : `<p style="color:var(--pale);font-size:14px">${t('lien')}</p>`;
  corps.innerHTML = `<div>${couverture(b,0).replace('data-src=','src=')}</div><div><h3 id="ficheTitre">${esc(b.t)}</h3><dl><dt>${t('sig')}</dt><dd>${esc(b.sig)}</dd><dt>${t('par')}</dt><dd>${b.y || t('apre')}</dd><dt>${t('ed')}</dt><dd>${esc(b.e)}</dd>${b.c ? `<dt>${t('col')}</dt><dd>${esc(b.c)}</dd>` : ''}<dt>${t('univ')}</dt><dd>${U[b.u]}</dd></dl>${b.note ? `<p style="margin:0 0 18px;font-size:15px;color:var(--doux)">${esc(b.note)}</p>` : ''}${bouton}<p style="margin:16px 0 0"><a class="lien-fiche" href="${esc(Site.ficheLivre(b.id))}">${t('fiche')} →</a></p></div><button class="rond fermer" id="fermer" aria-label="${t('fermer')}">×</button>`;
  Site.poserSymboles(corps);
  document.getElementById('fermer').addEventListener('click', () => dlg.close());
  dlg.showModal();
}
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

/* loupe : vidéo muette en boucle, lue seulement quand elle est visible ;
   image fixe (affiche) si le visiteur réduit les animations, économise ses données ou si la vidéo manque */
const loupe = document.getElementById('lentille'), video = document.getElementById('loupeVideo');
const econome = navigator.connection && navigator.connection.saveData;
let visible = false;
const lire = () => { if (Site.reduit() || econome || !visible || document.hidden) { video.pause(); return; } const p = video.play(); if (p && p.catch) p.catch(() => {}); };
if (Site.reduit() || econome) { video.removeAttribute('autoplay'); video.preload = 'none'; video.pause(); }
new IntersectionObserver(([e]) => { visible = e.isIntersecting; lire(); }, {threshold: .15}).observe(loupe);
document.addEventListener('visibilitychange', lire);
/* réglage « Animations » : la vidéo s'arrête sur son image fixe ou repart aussitôt */
document.addEventListener('reglage', e => { if (e.detail.cle === 'mouvement') { if (Site.reduit()) { video.pause(); video.currentTime = 0; } else { video.preload = 'auto'; lire(); } } });
video.addEventListener('error', () => video.classList.add('absente'), true);
video.querySelector('source').addEventListener('error', () => video.classList.add('absente'));

/* l'anneau et le flottement de la loupe s'arrêtent quand le héros est hors de l'écran */
new IntersectionObserver(([e]) => document.body.classList.toggle('heros-cache', !e.isIntersecting)).observe(document.querySelector('.ouverture'));


/* langue : le tourniquet suit la bascule FR/EN */
Site.surLangue(() => {
  document.getElementById('prec').setAttribute('aria-label', t('prec')); document.getElementById('suiv').setAttribute('aria-label', t('suiv'));
  cf.setAttribute('aria-label', t('cf')); document.getElementById('lentille').setAttribute('aria-label', t('lentille'));
  legende();
});
construire();
})();
