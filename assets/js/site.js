/* =====================================================================
   Anouk Journo — script commun à toutes les pages
   Il construit l'en-tête, le menu, le pied de page et le panneau « Réglages du site »,
   gère la bascule FR/EN, les boutons à médaillon, le halo du verre et le formulaire de contact.

   POUR LE WEBMASTER — ce qui se modifie ici sans risque :
   · MENU   : la liste des liens du menu (adresse, texte français, texte anglais)
   · PIED   : les textes du bas de page
   Toutes les pages en profitent d'un coup.
   ===================================================================== */
(() => {
'use strict';
/* dossier racine du site, déduit de l'emplacement de ce fichier (assets/js/site.js) :
   les liens fonctionnent donc aussi bien depuis l'accueil que depuis une page en sous-dossier */
/* diagnostic provisoire : sur l'adresse d'essai (.pages.dev), toute erreur de script s'affiche en bas de page */
if (/\.pages\.dev$/.test(location.hostname)) window.addEventListener('error', e => {
  const b = document.createElement('div');
  b.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:9999;padding:10px 14px;border-radius:12px;background:#fff3f3;color:#7a1020;font:13px/1.4 system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.25)';
  b.textContent = 'Erreur : ' + e.message + ' — ' + String(e.filename || '').split('/').slice(-2).join('/') + ' ligne ' + e.lineno + ':' + e.colno + ' — ' + navigator.userAgent;
  (document.body || document.documentElement).appendChild(b);
});
const RACINE = new URL('../../', document.currentScript.src).href;

/* ---------- MENU : [adresse depuis la racine, français, anglais] ---------- */
const MENU = [
  ['livres/',            'Les livres',            'Books'],
  ['traductions/',       'Traductions',           'Translations'],
  ['ateliers/',          'Ateliers & formations', 'Workshops'],
  ['mediation-animale/', 'Médiation animale',     'Animal care'],
  ['rencontres/',        'Rencontres',            'Visits'],
  ['a-propos/',          'À propos',              'About'],
  ['#pros',              'Espace pros',           'Pros'],
  ['#contact',           'Contact',               'Contact']
];
/* ---------- PIED DE PAGE ---------- */
const PIED = {
  droits: ['© Anouk Journo 2026 — Tous droits réservés', '© Anouk Journo 2026 — All rights reserved'],
  webmaster: 'Webmaster Meichelus'
};

const attr = s => String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const html = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const ici = location.pathname.replace(/index\.html$/,'');

/* ---------- réglages du site : toile, reflet des couvertures, animations — mémorisés ---------- */
const CLE = 'reglages-site';
const REGLAGES = {
  decor:     {defaut:'lumineuse', choix:[['lumineuse','Lumineuse','Luminous'],['crepuscule','Rose','Rose']], fr:'Toile', en:'Background'},
  reflet:    {defaut:'verre', choix:[['verre','Effet verre','Glass'],['aucun','Aucun','None']], fr:'Reflet des couvertures', en:'Cover reflections', seulement:'.cf'},
  mouvement: {defaut:'actif', choix:[['actif','Actives','On'],['reduit','Réduites','Reduced']], fr:'Animations', en:'Animations'}
};
let memoire = {}; try { memoire = JSON.parse(localStorage.getItem(CLE) || '{}'); } catch (e) {}
for (const k in REGLAGES) if (!document.body.dataset[k]) document.body.dataset[k] = memoire[k] || REGLAGES[k].defaut;
const reduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.dataset.mouvement === 'reduit';

/* ---------- en-tête ---------- */
const entete = document.getElementById('entete');
if (entete) entete.innerHTML = `
  <a class="nom" href="${RACINE}" data-en="To write is to give a part of oneself, to share, to transmute…">Écrire, c’est offrir une part de soi, partager, transmuer…</a>
  <div class="droite"><div class="langue verre" role="group" aria-label="Langue / Language"><button data-l="fr" aria-pressed="true" lang="fr">FR</button><button data-l="en" aria-pressed="false" lang="en">EN</button></div>
  <nav id="nav" aria-label="Navigation principale">
    <button class="rond menu" id="menuBtn" aria-expanded="false" aria-controls="nav" aria-label="Ouvrir le menu">☰</button>
    <ul>${MENU.map(([h, fr, en]) => { const url = new URL(h, RACINE); const actif = !url.hash && url.pathname === ici ? ' aria-current="page"' : ''; return `<li><a href="${attr(url.href)}"${actif} data-en="${attr(en)}">${html(fr)}</a></li>`; }).join('')}</ul>
  </nav></div>`;

/* ---------- pied de page ---------- */
const pied = document.getElementById('pied');
if (pied) pied.innerHTML = `<span data-en="${attr(PIED.droits[1])}">${html(PIED.droits[0])}</span><span class="webm">${html(PIED.webmaster)}</span>`;

/* ---------- panneau « Réglages du site » ---------- */
document.body.insertAdjacentHTML('beforeend', `<details class="reg verre"><summary><span class="engrenage" aria-hidden="true">⚙</span><span class="reg-titre" data-en="SITE SETTINGS">RÉGLAGES DU SITE</span></summary>${
  Object.entries(REGLAGES).filter(([, r]) => !r.seulement || document.querySelector(r.seulement)).map(([k, r]) =>
    `<div role="group" aria-label="${attr(r.fr)}"><span data-en="${attr(r.en)}">${html(r.fr)}</span>${r.choix.map(([v, fr, en]) =>
      `<button type="button" data-r="${k}" data-v="${v}" aria-pressed="${document.body.dataset[k] === v}" data-en="${attr(en)}">${html(fr)}</button>`).join('')}</div>`).join('')
}</details>`);
for (const b of document.querySelectorAll('.reg [data-r]')) b.addEventListener('click', () => {
  const k = b.dataset.r, v = b.dataset.v;
  document.body.dataset[k] = v; memoire[k] = v;
  try { localStorage.setItem(CLE, JSON.stringify(memoire)); } catch (e) {}
  document.querySelectorAll(`.reg [data-r="${k}"]`).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  document.dispatchEvent(new CustomEvent('reglage', {detail: {cle: k, valeur: v}}));
});

/* ---------- menu mobile ---------- */
const nav = document.getElementById('nav'), mb = document.getElementById('menuBtn');
if (nav && mb) {
  mb.addEventListener('click', () => { const o = nav.classList.toggle('ouvert'); mb.setAttribute('aria-expanded', String(o)); });
  nav.addEventListener('click', e => { if (e.target.closest('a')) { nav.classList.remove('ouvert'); mb.setAttribute('aria-expanded','false'); } });
}

/* symboles dessinés : trait fin, un or qui accroche la lumière */
const S = {
 livres:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 9C12 6.5 7 6.5 3.5 7.5v16c3.5-1 8.5-1 12.5 1.5 4-2.5 9-2.5 12.5-1.5v-16C25 6.5 20 6.5 16 9z"/><path d="M16 9v16"/><path class="s-page" d="M16 9c2.5-1.6 5.5-2 8-1.6v14"/><path d="M8 27h16" stroke="#D4A847"/></svg>',
 poesie:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 4.5a9 9 0 1 0 8.5 13A7.5 7.5 0 0 1 13 4.5z"/><path d="M27 6c-4 1-7.5 4.5-8.5 9.5L18 18l2.5-1c4-1.8 6.3-6 6.5-11z"/><path d="M18.5 17.5 15 21"/><path class="s-trace" d="M4 27c4-3 7 2 11-1s6 1 11-2" stroke="#D4A847"/></svg>',
 genet:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><path d="M16 29c0-8 1-15 6-24"/><path d="M16.5 20c-3-1-5-3-6-6"/><path d="M18 13c2.5-.5 4.5-2 5.5-4"/><circle class="s-fleur" cx="9.5" cy="12.5" r="2.4" fill="#D4A847" stroke="none"/><circle class="s-fleur" cx="24.5" cy="7.5" r="2.2" fill="#D4A847" stroke="none"/><circle class="s-fleur" cx="21.5" cy="4" r="1.7" fill="#D4A847" stroke="none"/></svg>',
 traduire:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><g class="s-g"><path d="M4 10h15"/><path d="M15 6.5 19 10l-4 3.5"/></g><g class="s-d"><path d="M28 22H13"/><path d="M17 18.5 13 22l4 3.5"/></g><path d="M4 16h8M20 16h8" stroke="#D4A847" opacity=".7"/></svg>',
 ateliers:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="16" height="23" rx="2"/><path d="M5 9h-1.5M5 15h-1.5M5 21h-1.5"/><path d="M24 7l3 3-11 11-4 1 1-4z"/><path class="s-trace" d="M8.5 12h8M8.5 16.5h5" stroke="#D4A847"/></svg>',
 rencontres:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="s-b1" d="M3.5 6.5h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H10l-4 3.5v-3.5H3.5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z"/><path class="s-b2" d="M14 15.5v1a2 2 0 0 0 2 2h7.5l4 3.5v-3.5h1a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2H22" stroke="#D4A847"/></svg>',
 mediation:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="11" cy="21.5" rx="5" ry="4"/><circle cx="5.5" cy="15" r="2"/><circle cx="9.5" cy="11.5" r="2"/><circle cx="14.5" cy="11.8" r="2"/><circle cx="17.8" cy="15.6" r="2"/><path class="s-feuille" d="M20 28c0-8 3-14 10-16-1 8-4 14-10 16z M20 28c2-4 4.5-7.5 8.5-11" stroke="#D4A847"/></svg>',
 ensemble:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M28 3c-5 1.2-9 5.5-10 11.5l-.5 3 3-1.2C25.5 14 27.8 9 28 3z"/><path d="M17.5 17.5 13 22"/><circle cx="4.5" cy="26" r="2"/><circle cx="25" cy="26" r="2"/><path class="s-trace" d="M6.5 26h16.5" stroke="#D4A847"/></svg>'
};
/* médaillons : neuf visuels — quatre photographies, cinq scènes de crayons dessinées dans le même esprit */
const VISUELS = {livres:'elan', mediation:'vivant', ateliers:'sentier', ensemble:'plume', poesie:'poesie', genet:'genet', traduire:'traduire', rencontres:'rencontres', journalisme:'journalisme', amagie:'amagie'};
const poserSymboles = racine => racine.querySelectorAll('[data-s]').forEach(a => {
  if (a.querySelector('.sym')) return;
  const v = VISUELS[a.dataset.s];
  a.insertAdjacentHTML('afterbegin', v ? `<span class="sym photo"><img src="${RACINE}boutons/${v}.webp" alt="" width="80" height="80" decoding="async"></span>` : `<span class="sym">${S[a.dataset.s]}</span>`);
});

/* halo localisé qui suit le pointeur sur chaque plan de verre */
if (matchMedia('(pointer:fine)').matches && !reduit()) document.addEventListener('pointermove', e => {
  const v = e.target.closest && e.target.closest('.verre'); if (!v) return;
  const r = v.getBoundingClientRect(); v.style.setProperty('--mx', (e.clientX - r.left) + 'px'); v.style.setProperty('--my', (e.clientY - r.top) + 'px'); v.style.setProperty('--h', 1);
});
document.addEventListener('pointerout', e => { const v = e.target.closest && e.target.closest('.verre'); if (v && !v.contains(e.relatedTarget)) v.style.setProperty('--h', 0); });


/* ---------- langue : bascule FR/EN mémorisée, appliquée à tout élément portant data-en ---------- */
const abonnes = [];
let textes = null, lang = 'fr';
function langue(l){
  lang = l === 'en' ? 'en' : 'fr';
  if (!textes) textes = [...document.querySelectorAll('[data-en]')].map(el => ({el, fr: el.innerHTML, en: el.dataset.en}));
  document.documentElement.lang = lang;
  for (const x of textes) { if (lang === 'en') x.el.textContent = x.en; else x.el.innerHTML = x.fr; }
  /* liens qui changent selon la langue (ex. dossier de presse) : data-en-href */
  document.querySelectorAll('[data-en-href]').forEach(el => { if (!el.dataset.frHref) el.dataset.frHref = el.getAttribute('href'); el.setAttribute('href', lang === 'en' ? el.dataset.enHref : el.dataset.frHref); });
  document.querySelectorAll('.langue button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === lang)));
  if (mb) mb.setAttribute('aria-label', lang === 'en' ? 'Open menu' : 'Ouvrir le menu');
  abonnes.forEach(f => f(lang));
  try { localStorage.setItem('lang', lang); } catch (e) {}
}
document.querySelectorAll('.langue button').forEach(b => b.addEventListener('click', () => langue(b.dataset.l)));

/* ---------- consultation en local (fichier ouvert depuis l'ordinateur, sans serveur) ----------
   un serveur ouvre index.html tout seul quand on demande un dossier ; en local, le navigateur
   afficherait la liste des fichiers : on complète donc les liens vers « …/index.html » */
const PROD = /(^|\.)anoukjourno\.(fr|com)$|\.pages\.dev$/.test(location.hostname);
if (!PROD) {   /* en local et dans les aperçus, on ne compte pas sur le serveur pour ouvrir index.html */
  const completer = racine => [...(racine.matches?.('a[href]') ? [racine] : []), ...racine.querySelectorAll('a[href]')].forEach(a => {
    const h = a.getAttribute('href'); if (/^(#|mailto:|tel:)/.test(h)) return;
    const u = new URL(h, location.href);
    if (u.origin === location.origin && u.pathname.endsWith('/')) { u.pathname += 'index.html'; a.href = u.href; }
  });
  completer(document);
  new MutationObserver(m => m.forEach(r => r.addedNodes.forEach(n => n.querySelectorAll && completer(n)))).observe(document.body, {childList: true, subtree: true});
}

/* ---------- papillon de cristal : retour à l'accueil, en tête du héros, sur toutes les pages ----------
   injecté juste avant <main> (les pages qui réécrivent leur <main>, comme la fiche livre, ne l'effacent pas) */
const surAccueil = new URL(RACINE).pathname.replace(/index\.html$/,'') === ici;
const mainEl = document.querySelector('main');
if (mainEl && !document.querySelector('.papillon')) {
  const P = 'M33 23.4C35.6 11.6 45.2 3.2 56.6 4.2c6.4.6 7 8.4 1.9 13.6-4.8 4.9-14.2 6.9-25.5 5.6Z';
  const Q = 'M33 26.2c7.9-.3 15.6 2.6 17.1 9.4 1.4 6.4-4 10.6-9.1 7.6-4.6-2.7-7.2-9.3-8-17Z';
  const V = 'M33.6 23c6.5-6.2 13.3-12.2 22.6-16.4M33.6 23.2c8.2-3 15.8-5.3 24-6.6M33.8 23.4c6.4.3 12.6-1 18.3-3.6M33.6 26.6c4.4 3.8 7.6 9 8.4 15M33.8 26.4c5.6 1.6 10.9 4.6 14.8 9.6';
  /* couleurs écrites aussi dans le dessin lui-même : jamais de papillon noir, même si une feuille de style manque */
  const aile = c => `<g class="aile ${c}"><path class="pap-v" fill="url(#papAile)" stroke="url(#papBord)" stroke-width="1.05" d="${P}"/><path class="pap-v pap-bas" fill="url(#papAile)" stroke="url(#papBord)" stroke-width="1.05" d="${Q}"/><path class="pap-n" fill="none" stroke="#8C6270" stroke-width=".45" d="${V}"/><path class="pap-eclat" fill="none" stroke="#fff" stroke-width="1.1" d="M38.5 17.5c3.5-5.6 8.6-9.4 14.6-10.6"/></g>`;
  /* chaque page commence son irisation à une teinte différente */
  let h = 0; for (const ch of location.pathname + location.search) h = (h * 31 + ch.charCodeAt(0)) % 997;
  const decal = surAccueil ? 0 : -(h % 14);
  const mot = l => l === 'en' ? 'Home' : 'Accueil';
  const etiquette = l => l === 'en' ? 'Back to the home page' : 'Retour à la page d’accueil';
  mainEl.insertAdjacentHTML('beforebegin', `<div class="papillon-zone"><a class="papillon" href="${surAccueil ? '#haut' : RACINE}" style="animation-delay:${decal}s" aria-label="${etiquette(lang)}" title="${etiquette(lang)}">
    <svg viewBox="0 0 64 48" width="56" height="42" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="papAile" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" class="pap-s1" stop-color="#ffffff"/><stop offset=".55" class="pap-s2" stop-color="#c8e0f2"/><stop offset="1" class="pap-s3" stop-color="#4070a8"/></linearGradient>
        <linearGradient id="papBord" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="pap-b1" stop-color="#d69696"/><stop offset="1" class="pap-b2" stop-color="#5078af"/></linearGradient>
        <radialGradient id="papOmbre"><stop offset="0" stop-color="#3c6e96" stop-opacity=".32"/><stop offset="1" stop-color="#3c6e96" stop-opacity="0"/></radialGradient>
      </defs>
      <ellipse class="pap-ombre" cx="35" cy="45" rx="17" ry="2.6" fill="url(#papOmbre)"/>
      ${aile('aile-d')}
      <g transform="translate(64 0) scale(-1 1)">${aile('aile-g')}</g>
      <path class="pap-antenne" fill="none" stroke="#B9787A" stroke-width=".7" stroke-linecap="round" d="M31.4 15.4C29.6 10 27 6.4 23.6 4.4M32.6 15.4c1.8-5.4 4.4-9 7.8-11"/>
      <ellipse class="pap-corps" fill="#B9787A" cx="32" cy="25.4" rx="1.55" ry="9.2"/><circle class="pap-corps" fill="#B9787A" cx="32" cy="15.6" r="1.9"/>
    </svg><span class="pap-mot" aria-hidden="true">${mot(lang)}</span></a></div>`);
  const pap = document.querySelector('.papillon'), papMot = pap.querySelector('.pap-mot');
  abonnes.push(l => { pap.setAttribute('aria-label', etiquette(l)); pap.title = etiquette(l); papMot.textContent = mot(l); });
  if (surAccueil) pap.addEventListener('click', e => { e.preventDefault(); scrollTo({top: 0, behavior: reduit() ? 'auto' : 'smooth'}); history.replaceState(null, '', location.pathname + location.search); });
}

/* ---------- outils mis à disposition des scripts de page (accueil.js, livres.js…) ---------- */
window.Site = {
  racine: RACINE,
  get lang(){ return lang; },
  /* adresse de la fiche d'un livre : /livres/id/ sur le site en ligne (Cloudflare, voir _redirects),
     livres/fiche/?livre=id partout ailleurs (ordinateur, aperçu) */
  ficheLivre: id => PROD
    ? `${RACINE}livres/${encodeURIComponent(id)}/`
    : `${RACINE}livres/fiche/index.html?livre=${encodeURIComponent(id)}`,
  reduit,
  poserSymboles,
  surLangue: f => abonnes.push(f)
};

/* formulaire de contact : envoi vers le service indiqué dans action="" (Formspree, etc.) ;
   sans service configuré, il ouvre la messagerie avec le message déjà rédigé */
(function(){
  const f = document.querySelector('form.formulaire'); if (!f) return;
  const etat = f.querySelector('.etat'), DEST = 'anoukjourno.pro@gmail.com';
  const msg = (fr, en) => (document.documentElement.lang === 'en' ? en : fr);
  f.addEventListener('submit', async e => {
    e.preventDefault();
    if (f.site.value) return;
    let ok = true;
    for (const c of [f.nom, f.email, f.message, f.accord]) {
      const bon = c.type === 'checkbox' ? c.checked : c.value.trim() && (c.type !== 'email' || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.value));
      c.setAttribute('aria-invalid', String(!bon)); if (!bon) ok = false;
    }
    if (!ok) { etat.textContent = msg('Merci de compléter les champs indiqués.', 'Please complete the highlighted fields.'); return; }
    const d = new FormData(f); d.delete('site');
    d.set('_subject', 'anoukjourno.fr — ' + d.get('objet'));
    const action = f.getAttribute('action');
    if (action) {
      etat.textContent = msg('Envoi…', 'Sending…');
      try {
        const r = await fetch(action, {method: 'POST', body: d, headers: {Accept: 'application/json'}});
        if (!r.ok) throw 0;
        f.reset(); etat.textContent = msg('Merci, votre message est bien parti. Anouk vous répondra rapidement.', 'Thank you, your message has been sent. Anouk will reply soon.');
      } catch (_) { etat.textContent = msg('L’envoi a échoué. Écrivez directement à ' + DEST, 'Sending failed. Please write directly to ' + DEST); }
    } else {
      const corps = `${d.get('message')}\n\n— ${d.get('nom')}${d.get('structure') ? ', ' + d.get('structure') : ''}\n${d.get('email')}`;
      courriel(DEST, 'Site — ' + d.get('objet'), corps);
      etat.textContent = msg('Choisissez votre messagerie : le message est prêt à envoyer.', 'Choose your email service: the message is ready to send.');
    }
  });
})();


/* écrire à Anouk : un mailto seul ne fait rien quand aucune messagerie n'est réglée sur l'ordinateur.
   On propose donc le choix : messagerie, Gmail, Outlook, ou copier l'adresse. */
const courriel = (() => {
  const t = (fr, en) => (document.documentElement.lang === 'en' ? en : fr);
  let fen = null;
  function fermer() { if (fen) { fen.remove(); fen = null; document.removeEventListener('keydown', echap); } }
  function echap(e) { if (e.key === 'Escape') fermer(); }
  function ouvrir(adr, sujet = '', corps = '') {
    fermer();
    const q = (o) => Object.entries(o).filter(([, v]) => v).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');
    const mailto = 'mailto:' + adr + (sujet || corps ? '?' + q({subject: sujet, body: corps}) : '');
    const gmail = 'https://mail.google.com/mail/?view=cm&fs=1&' + q({to: adr, su: sujet, body: corps});
    const outlook = 'https://outlook.live.com/mail/0/deeplink/compose?' + q({to: adr, subject: sujet, body: corps});
    fen = document.createElement('div');
    fen.className = 'courriel-fond';
    fen.innerHTML = `<div class="courriel verre" role="dialog" aria-modal="true" aria-labelledby="courriel-titre">
      <button class="courriel-x" type="button" aria-label="${t('Fermer', 'Close')}">×</button>
      <p id="courriel-titre" class="courriel-titre">${t('Écrire à Anouk', 'Write to Anouk')}</p>
      <p class="courriel-adr">${adr}</p>
      <div class="courriel-choix">
        <a href="${mailto}">${t('Ma messagerie', 'My email app')}</a>
        <a href="${gmail}" target="_blank" rel="noopener">Gmail</a>
        <a href="${outlook}" target="_blank" rel="noopener">Outlook</a>
        <button type="button" class="courriel-copier">${t('Copier l’adresse', 'Copy address')}</button>
      </div></div>`;
    document.body.appendChild(fen);
    fen.addEventListener('click', e => { if (e.target === fen || e.target.closest('.courriel-x')) fermer(); });
    fen.querySelectorAll('.courriel-choix a').forEach(a => a.addEventListener('click', () => setTimeout(fermer, 300)));
    const cp = fen.querySelector('.courriel-copier');
    cp.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(adr); }
      catch (_) { const r = document.createRange(); r.selectNodeContents(fen.querySelector('.courriel-adr')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); document.execCommand('copy'); }
      cp.textContent = t('Adresse copiée ✓', 'Address copied ✓');
    });
    document.addEventListener('keydown', echap);
    fen.querySelector('.courriel-choix a').focus();
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="mailto:"]');
    if (!a || a.closest('.courriel')) return;
    e.preventDefault();
    const [adr, qs] = a.getAttribute('href').slice(7).split('?');
    const p = new URLSearchParams(qs || '');
    ouvrir(decodeURIComponent(adr), p.get('subject') || '', p.get('body') || '');
  });
  return ouvrir;
})();

/* les médaillons et la langue mémorisée s'appliquent une fois tous les scripts de la page chargés */
document.addEventListener('DOMContentLoaded', () => {
  poserSymboles(document);
  let memo = 'fr'; try { memo = localStorage.getItem('lang') || 'fr'; } catch (e) {}
  if (memo === 'en') langue('en'); else { textes = null; }
});
})();
