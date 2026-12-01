/* =====================================================================
   Anouk Journo — catalogue « Les livres » et fiche d'un livre
   Les données viennent de donnees/livres.js : rien à modifier ici pour ajouter un livre.
   ===================================================================== */
(() => {   /* fonction englobante : les anciens Safari (iPadOS 16) gèrent mal les fonctions déclarées dans un simple bloc */
'use strict';
const LIVRES = window.LIVRES || [];
const R = Site.racine;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const COUL = {j:'#2E8A96', a:'#C98A98', p:'#D9C26A'};
const T = {
  fr:{u:{j:'Jeunesse',a:'Adultes',p:'Poésie'}, livres:n => n > 1 ? `${n} livres` : `${n} livre`, sur:(n,t) => `${n} sur ${t}`, sans:'Date à préciser', aucun:'Aucun livre ne correspond à cette recherche.',
      par:'Parution', ed:'Éditeur', col:'Collection', ill:'Illustrations', isbn:'ISBN', sig:'Signé', voirEd:'Voir chez l’éditeur', voirAM:'Découvrir aux Éditions L’AMagie', nouv:'Voir la nouvelle édition',
      tous:'Tous les livres', prec:'Livre précédent', suiv:'Livre suivant', proches:'Dans le même univers', introuvable:'Ce livre est introuvable.', retour:'Retour au catalogue', accueil:'Accueil', catalogue:'Les livres', ecrit:'Écrit par'},
  en:{u:{j:'Young readers',a:'Adult',p:'Poetry'}, livres:n => n > 1 ? `${n} books` : `${n} book`, sur:(n,t) => `${n} of ${t}`, sans:'Date to be confirmed', aucun:'No book matches this search.',
      par:'Published', ed:'Publisher', col:'Series', ill:'Illustrations', isbn:'ISBN', sig:'Written as', voirEd:'See the publisher’s page', voirAM:'Discover at Éditions L’AMagie', nouv:'See the new edition',
      tous:'All books', prec:'Previous book', suiv:'Next book', proches:'In the same collection', introuvable:'This book could not be found.', retour:'Back to the catalogue', accueil:'Home', catalogue:'Books', ecrit:'Written by'}
};
const t = k => T[Site.lang][k];
const sansAccent = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const couverture = (b, cls = '') => `<img src="${R}couvertures/${esc(b.id)}.webp" alt="" loading="lazy" decoding="async" width="400" height="568"${cls}>`;
const carte = b => `<li><a class="carte-livre" href="${esc(Site.ficheLivre(b.id))}" style="--t:${COUL[b.univers]}">
  <span class="cl-couv">${couverture(b)}</span><span class="cl-socle" aria-hidden="true"></span>
  <span class="cl-titre">${esc(b.titre)}</span><span class="cl-ed"><i aria-hidden="true"></i>${esc(b.editeur)}</span></a></li>`;
const reduit = () => Site.reduit();

/* apparition douce des étagères quand elles entrent à l'écran */
const voir = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vu'); voir.unobserve(e.target); } }), {rootMargin: '0px 0px -8% 0px'});
const apparaitre = racine => racine.querySelectorAll('.apparait').forEach(el => reduit() ? el.classList.add('vu') : voir.observe(el));

/* =================== CATALOGUE =================== */
const etageres = document.getElementById('etageres');
if (etageres) {
  const params = new URLSearchParams(location.search);
  let univers = ['j','a','p'].includes(params.get('univers')) ? params.get('univers') : 'tous';
  let tri = 'recent', requete = '';
  const resultat = document.getElementById('resultat'), champ = document.getElementById('recherche');

  function afficher(){
    let liste = LIVRES.filter(b => univers === 'tous' || b.univers === univers);
    if (requete) { const q = sansAccent(requete); liste = liste.filter(b => sansAccent([b.titre, b.editeur, b.collection, b.signature, b.illustration, b.annee].join(' ')).includes(q)); }
    resultat.textContent = liste.length === LIVRES.length ? t('livres')(liste.length) : t('sur')(liste.length, t('livres')(LIVRES.length));
    if (!liste.length) { etageres.innerHTML = `<p class="vide verre">${t('aucun')}</p>`; return; }
    if (tri === 'az') {
      liste.sort((a, b) => a.titre.localeCompare(b.titre, 'fr'));
      etageres.innerHTML = `<section class="annee apparait"><h2 class="annee-titre">A–Z<small>${t('livres')(liste.length)}</small></h2><div class="etagere verre"><ul class="rayon">${liste.map(carte).join('')}</ul></div></section>`;
    } else {
      const groupes = new Map();
      for (const b of liste) { const k = b.annee || 0; if (!groupes.has(k)) groupes.set(k, []); groupes.get(k).push(b); }
      const cles = [...groupes.keys()].filter(k => k).sort((a, b) => tri === 'recent' ? b - a : a - b);
      if (groupes.has(0)) cles.push(0);
      etageres.innerHTML = cles.map(k => { const g = groupes.get(k);
        return `<section class="annee apparait${k ? '' : ' sans-annee'}"><h2 class="annee-titre">${k || t('sans')}<small>${t('livres')(g.length)}</small></h2><div class="etagere verre"><ul class="rayon">${g.map(carte).join('')}</ul></div></section>`; }).join('');
    }
    apparaitre(etageres);
  }
  /* onglets d'univers, tri et recherche ; l'univers choisi s'inscrit dans l'adresse (partageable) */
  document.querySelectorAll('.onglet[data-u]').forEach(o => {
    o.setAttribute('aria-pressed', String(o.dataset.u === univers));
    o.addEventListener('click', () => {
      univers = o.dataset.u;
      document.querySelectorAll('.onglet[data-u]').forEach(x => x.setAttribute('aria-pressed', String(x === o)));
      const u = new URL(location.href); if (univers === 'tous') u.searchParams.delete('univers'); else u.searchParams.set('univers', univers); history.replaceState(null, '', u);
      afficher();
    });
  });
  document.querySelectorAll('.tri button').forEach(b => b.addEventListener('click', () => {
    tri = b.dataset.tri; document.querySelectorAll('.tri button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); afficher();
  }));
  let delai; champ.addEventListener('input', () => { clearTimeout(delai); delai = setTimeout(() => { requete = champ.value.trim(); afficher(); }, 120); });
  Site.surLangue(() => { champ.placeholder = Site.lang === 'en' ? 'Search a title, a publisher…' : 'Rechercher un titre, un éditeur…'; afficher(); });
  afficher();
}

/* =================== FICHE D'UN LIVRE =================== */
const fiche = document.getElementById('fiche-livre');
if (fiche) {
  /* l'identifiant vient de l'adresse : /livres/id/ en ligne, ?livre=id en local */
  const m = location.pathname.match(/\/livres\/([^/]+)\/?(?:index\.html)?$/);
  const id = new URLSearchParams(location.search).get('livre') || (m && m[1] !== 'fiche' ? decodeURIComponent(m[1]) : '');
  const i = LIVRES.findIndex(b => b.id === id), b = LIVRES[i];

  function rendre(){
    if (!b) {
      fiche.innerHTML = `<section class="page-tete verre"><p class="fil"><a href="${R}">${t('accueil')}</a> · <a href="${R}livres/">${t('catalogue')}</a></p><h1>${t('introuvable')}</h1>
        <div class="actions"><a class="btn verre" href="${R}livres/" data-s="livres"><span class="lbl">${t('retour')}</span></a></div></section>`;
      Site.poserSymboles(fiche); return;
    }
    const chezAM = /AMagie/.test(b.editeur), nouvelle = !chezAM && /L’AMagie|L'AMagie/.test(b.note || '');
    const infos = [[t('par'), b.annee || t('sans')], [t('ed'), b.editeur], [t('col'), b.collection], [t('ill'), b.illustration], [t('isbn'), b.isbn]].filter(([, v]) => v);
    const prec = LIVRES[i - 1], suiv = LIVRES[i + 1];
    const proches = LIVRES.filter(x => x !== b && x.univers === b.univers && (x.collection && x.collection === b.collection)).concat(LIVRES.filter(x => x !== b && x.univers === b.univers)).filter((x, k, a) => a.indexOf(x) === k).slice(0, 6);
    fiche.innerHTML = `
      <p class="fil"><a href="${R}">${t('accueil')}</a> · <a href="${R}livres/">${t('catalogue')}</a> · <span>${esc(b.titre)}</span></p>
      <article class="fiche-livre">
        <div class="fl-scene">
          <div class="fl-couv" id="flCouv"><img src="${R}couvertures/${esc(b.id)}.webp" alt="${Site.lang === 'en' ? 'Cover' : 'Couverture'} : ${esc(b.titre)}" width="400" height="568"><i class="eclat" aria-hidden="true"></i></div>
          <div class="fl-reflet" aria-hidden="true"><img src="${R}couvertures/${esc(b.id)}.webp" alt=""></div>
        </div>
        <div class="fl-texte verre">
          <p class="metiers"><span class="pastille" style="--t:${COUL[b.univers]};margin:0">${T[Site.lang].u[b.univers]}</span></p>
          <h1>${esc(b.titre)}</h1>
          <p class="fl-sig">${t('ecrit')} ${esc(b.signature || 'Anouk Journo')}</p>
          ${b.resume ? `<p class="fl-resume">${esc(b.resume)}</p>` : ''}
          <dl class="fl-infos">${infos.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
          ${b.note ? `<p class="fl-note">${esc(b.note)}</p>` : ''}
          <div class="actions">
            ${b.lien ? `<a class="btn verre premier" href="${esc(b.lien)}" data-s="${chezAM ? 'amagie' : 'ensemble'}" style="--t:var(--or)" rel="noopener"><span class="lbl">${chezAM ? t('voirAM') : nouvelle ? t('nouv') : t('voirEd')}</span></a>` : ''}
            <a class="btn verre" href="${R}livres/" data-s="livres"><span class="lbl">${t('tous')}</span></a>
          </div>
        </div>
      </article>
      <nav class="fl-voisins" aria-label="${Site.lang === 'en' ? 'Other books' : 'Autres livres'}">
        ${prec ? `<a class="verre" href="${esc(Site.ficheLivre(prec.id))}"><small>← ${t('prec')}</small><span>${esc(prec.titre)}</span></a>` : ''}
        ${suiv ? `<a class="verre suivant" href="${esc(Site.ficheLivre(suiv.id))}"><small>${t('suiv')} →</small><span>${esc(suiv.titre)}</span></a>` : ''}
      </nav>
      ${proches.length ? `<section class="fl-proches apparait"><h2>${t('proches')}</h2><div class="etagere verre"><ul class="rayon">${proches.map(carte).join('')}</ul></div></section>` : ''}`;
    document.title = `${b.titre} — Anouk Journo`;
    const desc = document.querySelector('meta[name=description]'); if (desc) desc.content = b.resume || `${b.titre}, ${b.editeur}${b.annee ? ', ' + b.annee : ''}.`;
    Site.poserSymboles(fiche); apparaitre(fiche); incliner();
  }

  /* la couverture suit le pointeur, comme un livre que l'on tient dans la lumière */
  function incliner(){
    const c = document.getElementById('flCouv'), scene = c && c.parentElement; if (!c || reduit() || !matchMedia('(pointer:fine)').matches) return;
    scene.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.classList.add('suit');
      c.style.setProperty('--ry', ((x - .5) * 16).toFixed(2) + 'deg'); c.style.setProperty('--rx', ((.5 - y) * 12).toFixed(2) + 'deg');
      c.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
    });
    scene.addEventListener('pointerleave', () => { c.classList.remove('suit'); c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
  }

  /* données structurées pour les moteurs de recherche */
  if (b) {
    const ld = {'@context':'https://schema.org','@type':'Book', name:b.titre, author:{'@type':'Person', name:b.signature || 'Anouk Journo'}, publisher:{'@type':'Organization', name:b.editeur}, image:`${R}couvertures/${b.id}.webp`, inLanguage:'fr'};
    if (b.annee) ld.datePublished = String(b.annee); if (b.isbn) ld.isbn = b.isbn; if (b.resume) ld.description = b.resume; if (b.illustration) ld.illustrator = {'@type':'Person', name:b.illustration};
    const s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify(ld); document.head.appendChild(s);
  }
  Site.surLangue(rendre);
  rendre();
}
})();
