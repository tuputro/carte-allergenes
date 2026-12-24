/* feuilleter.js — les dossiers d'exemple, page à page */
(function () {
  'use strict';
  const K = window.K, h = K.h, $ = K.$, D = window.DATA, M = window.MOTEUR, F = window.FORMAT, DOCS = window.DOCS, base = new URL('carte.html', location.href).href;
  const QUI = [['r', 'Un bistrot'], ['b', 'Une boulangerie'], ['f', 'Un food-truck']], DOC = { r: ['tableau', 'carte', 'chevalets', 'qr', 'cuisine', 'procedure', 'suivi'], b: ['tableau', 'etiquettes', 'qr', 'cuisine', 'procedure', 'suivi'], f: ['tableau', 'carte', 'qr', 'cuisine', 'procedure', 'suivi'] }; let q = 'r', pv; const cache = {};
  const etat = () => { if (!cache[q]) { const s = window.EXEMPLE.etat(q); s.docs = DOC[q]; if (q === 'r') s.chevIds = s.plats.slice(0, 4).map(p => p.id); cache[q] = { s, plan: F.plan(M.carte(s), base) }; } return cache[q]; };
  const fait = m => { const e = etat(); return DOCS.fabrique(e.s, { docs: e.s.docs, couverture: true, mark: m, plan: e.plan }); };
  const pose = d => { const f = $('#ex-vue .k-sheet'), n = +($('#ex-vue .k-pg').textContent.match(/\d+/) || [1])[0] - 1; f.classList.toggle('haut', d.pages[n].h > d.pages[n].w); const r = Object.entries(d.reperes).filter(x => x[1] <= n).sort((a, b) => b[1] - a[1])[0]; K.$$('#ex-plan button').forEach(b => b.setAttribute('aria-current', String(b.dataset.k === (r ? r[0] : 'couverture')))); };
  const plan = () => { const d = pv.doc; $('#ex-plan').replaceChildren(...[['couverture', 'Couverture et mode d’emploi'], ...DOCS.LISTE.filter(x => DOC[q].includes(x.k)).map(x => [x.k, x.nom])].map(([k, t]) => h('button', { type: 'button', 'data-k': k, onclick: () => { pv.goto(k === 'couverture' ? 0 : d.reperes[k]); if (innerWidth < 961) $('#ex-vue').scrollIntoView({ behavior: K.calm ? 'auto' : 'smooth', block: 'center' }); } }, t))); };
  const monte = () => { const v = $('#ex-vue'); v.replaceChildren(); pv = K.preview({ el: v, make: () => fait(null) }); plan(); new MutationObserver(() => pose(pv.doc)).observe($('.k-pg', v), { childList: true, characterData: true, subtree: true }); pv.goto(2); pose(pv.doc); const e = etat(); $('#ex-qr').innerHTML = F.svgQR(e.plan[0].m, { label: 'QR code de la carte d’exemple' }); $('#ex-lien').href = e.plan[0].url; K.$$('#ex-qui button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.q === q))); };
  $('#ex-qui').replaceChildren(...QUI.map(([k, t]) => h('button', { type: 'button', 'data-q': k, onclick: () => { q = k; monte(); } }, t))); monte();
  const b = $('#ex-pdf'); b.addEventListener('click', () => K.occupe(b, async () => { if (await K.download(await fait('SPÉCIMEN').blob(), 'exemple-dossier-allergenes.pdf')) K.toast('Spécimen téléchargé'); }));
  if (location.hash === '#qr') $('#qr').scrollIntoView();
})();
