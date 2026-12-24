/* recherche.js — « Quels allergènes dans… ? » */
(function () {
  'use strict';
  const K = window.K, h = K.h, $ = K.$, D = window.DATA, M = window.MOTEUR, P = window.PICTOS, res = $('#res'), q = $('#q');
  const nom = i => D.ALLERGENS[i].court;
  const liste = (o, cls) => h('ul', { class: 'r-al ' + cls }, Object.keys(o).map(i => h('li', h('span.rond', { html: P.svg(+i) }), nom(i), M.detail(+i, o[i]) ? h('small', M.detail(+i, o[i])) : null)));
  const fiche = r => {
    if (r.type === 'ing') { const i = r.o, c = Object.keys(i.c).length, v = Object.keys(i.v).length; return h('article.r-fiche', h('h2', i.nom), h('p.r-plat', i.groupe), c ? [h('h3', 'Présent d’office'), liste(i.c, 'oui')] : null, v ? [h('h3', 'À vérifier sur l’étiquette'), liste(i.v, 'peut')] : null, !c && !v ? h('p.r-note', 'Aucun des quatorze allergènes n’est attendu dans ce produit brut. S’il est préparé, assaisonné, en conserve ou surgelé, lisez tout de même l’étiquette.') : null, i.note ? h('p.r-note', h('b', 'À savoir. '), i.note) : null); }
    const p = r.o, e = M.etats({ ing: p.ing }), c = {}, v = {}; e.forEach((x, i) => { if (x.s === 'c') c[i] = x.det; if (x.s === '?') v[i] = ''; });
    return h('article.r-fiche', h('h2', p.nom), h('p.r-plat', 'Recette courante : ' + p.ing.join(', ').toLowerCase() + '.'), Object.keys(c).length ? [h('h3', 'Presque toujours'), liste(c, 'oui')] : null, Object.keys(v).length ? [h('h3', 'Selon vos marques'), liste(v, 'peut')] : null, !Object.keys(c).length && !Object.keys(v).length ? h('p.r-note', 'Rien d’attendu dans la recette courante. Vérifiez vos étiquettes et votre matériel partagé.') : null, h('p.r-actions', h('a.k-btn', { href: 'creer.html?plat=' + encodeURIComponent(p.nom) }, 'Ajouter ce plat à ma carte')));
  };
  const montre = () => {
    const v = q.value.trim(); if (v.length < 2) { res.replaceChildren(h('p.chapo', `${D.ingredients.length} ingrédients et ${D.plats.length} plats sont renseignés. Commencez à taper, la réponse s’affiche tout de suite.`)); return; }
    const r = M.chercher(v, 'tout', 9); if (!r.length) { res.replaceChildren(h('div.r-fiche', h('h2', 'Rien à ce nom chez nous'), h('p', { style: 'margin:.8rem 0 0' }, `« ${v.slice(0, 60)} » n’est pas dans notre liste. Essayez un mot plus simple (« saucisse » plutôt qu’une marque), ou cherchez les ingrédients un par un.`))); return; }
    res.replaceChildren(fiche(r[0]), ...(r.length > 1 ? [h('div.r-autres', h('p', 'Vous cherchiez peut-être'), h('ul.puces', r.slice(1).map(x => h('li', h('button.pastille', { type: 'button', onclick: () => { q.value = x.o.nom; montre(); res.scrollIntoView({ block: 'nearest', behavior: K.calm ? 'auto' : 'smooth' }); } }, x.o.nom)))))] : [])); K.motion(res);
  };
  q.addEventListener('input', K.debounce(montre, 130)); $('#rech').addEventListener('submit', e => { e.preventDefault(); montre(); const f = $('.r-fiche h2'); if (f) { f.tabIndex = -1; f.focus({ preventScroll: true }); f.scrollIntoView({ block: 'center', behavior: K.calm ? 'auto' : 'smooth' }); } });
  $('#essais').replaceChildren(...['Bouillon de volaille', 'Pesto', 'Surimi', 'Sauce soja', 'Pain à burger', 'Tiramisu'].map(x => h('li', h('button.pastille', { type: 'button', onclick: () => { q.value = x; montre(); } }, x))));
  const u = new URL(location.href).searchParams.get('q'); if (u) { q.value = u.slice(0, 80); montre(); }
})();
