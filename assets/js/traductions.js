/* =====================================================================
   Anouk Journo — page « Traductions »
   Données : donnees/traductions.js (window.TRADUCTIONS). Une carte de verre par série.
   ===================================================================== */
(() => {
const S = window.TRADUCTIONS || [], zone = document.getElementById('series'), res = document.getElementById('resultat'), champ = document.getElementById('recherche');
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const plat = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const T = {
  fr: {titres: n => n > 1 ? `${n} titres` : '1 titre', apres: 'd’après', trouve: (n, t) => `${n} titre${n > 1 ? 's' : ''} sur ${t}`, aucun: 'Aucun titre ne correspond.', ph: 'Rechercher un titre, une série, un auteur…'},
  en: {titres: n => n > 1 ? `${n} titles` : '1 title', apres: 'after', trouve: (n, t) => `${n} of ${t} titles`, aucun: 'No matching title.', ph: 'Search a title, a series, an author…'}
};
let univers = 'tous';
const total = S.reduce((n, g) => n + g.titres.length, 0);

function rendu(){
  const t = T[Site.lang] || T.fr, q = plat(champ.value.trim());
  let n = 0;
  const html = S.filter(g => univers === 'tous' || g.univers === univers).map(g => {
    const dansSerie = q && plat([g.serie, g.original, g.auteur, g.editeur].join(' ')).includes(q);
    const liste = g.titres.filter(x => !q || dansSerie || plat(x.titre + ' ' + (x.editeur || '') + ' ' + x.isbn).includes(q)).sort((a, b) => a.annee - b.annee);
    if (!liste.length) return '';
    n += liste.length;
    const ans = g.titres.map(x => x.annee), periode = Math.min(...ans) === Math.max(...ans) ? Math.min(...ans) : `${Math.min(...ans)} – ${Math.max(...ans)}`;
    const meta = [g.original || g.auteur ? `${t.apres} ${[g.original ? `<i lang="en">${esc(g.original)}</i>` : '', esc(g.auteur || '')].filter(Boolean).join(', ')}` : '', esc(g.editeur || '')].filter(Boolean).join(' · ');
    return `<section class="tr-serie verre" id="${esc(g.id)}" style="--t:${g.univers === 'a' ? 'var(--rose)' : 'var(--turq2)'}">
      <div class="tr-serie-tete"><p class="tr-periode">${periode} · ${t.titres(g.titres.length)}</p><h2>${esc(g.serie)}</h2>${meta ? `<p class="tr-meta">${meta}</p>` : ''}${g.texte && Site.lang !== 'en' ? `<p class="tr-texte">${esc(g.texte)}</p>` : ''}</div>
      <ol class="tr-titres">${liste.map(x => `<li><span class="tr-an">${x.annee}</span><span class="tr-t">${esc(x.titre)}${x.editeur ? `<small>${esc(x.editeur)}</small>` : ''}</span><span class="tr-isbn">${esc(x.isbn || "")}</span></li>`).join('')}</ol>
    </section>`;
  }).join('');
  zone.innerHTML = html || `<p class="vide verre">${t.aucun}</p>`;
  res.textContent = t.trouve(n, total);
  champ.placeholder = t.ph;
}
document.querySelectorAll('.onglet').forEach(o => o.addEventListener('click', () => {
  document.querySelectorAll('.onglet').forEach(x => x.setAttribute('aria-pressed', String(x === o)));
  univers = o.dataset.u; rendu();
}));
champ.addEventListener('input', rendu);
Site.surLangue(rendu);
rendu();
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
})();
