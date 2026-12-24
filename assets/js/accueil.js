/* accueil.js — la table : une cloche se lève, les pictogrammes concernés se lèvent, le vrai document gagne une ligne. Puis le déroulé lié au défilement. */
(function () {
  'use strict';
  const K = window.K, $ = K.$, $$ = K.$$, D = window.DATA, M = window.MOTEUR, attendre = ms => new Promise(r => setTimeout(r, ms));
  /* ---------- la table ---------- */
  const liste = $('#assiettes'), li = $$('li', liste), dit = $('#dit'), service = $('#service'), met = $('#met'), boutons = $$('#choix button'), feuille = $('#feuille .page');
  const servis = window.EXEMPLE.etat('r'); servis.plats = servis.plats.slice(0, 5); const depart = servis.plats.slice();
  const dessine = nom => {
    const d = window.DOCS.fabrique(servis, { docs: ['tableau'] }); feuille.innerHTML = d.svg(0); const svg = feuille.firstChild; svg.setAttribute('aria-label', 'Tableau des allergènes, ' + servis.plats.length + ' plats'); if (!nom || K.calm) return;
    const t = $$('text', svg).find(x => x.textContent.trim() === nom); if (!t) return; let a = t; for (let i = 0; i < 7 && a.previousElementSibling; i++) a = a.previousElementSibling; let n = 0; for (let e = a; e; e = e.nextElementSibling) { e.animate([{ opacity: 0, transform: 'translateX(26px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 60 + n++ * 16, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.2,1)' }); if (e.tagName === 'line') break; }
  };
  const et = l => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1]);
  let tour = 0, occupe = false, attente = null;
  const servir = async b => {
    if (occupe) { attente = b; return; } occupe = true; const nom = b.dataset.plat, mien = ++tour; boutons.forEach(x => x.setAttribute('aria-pressed', x === b));
    if (!K.calm) { service.classList.add('couvert'); await attendre(430); }
    met.innerHTML = window.ILLUS.plat(b.dataset.ill); if (!K.calm) { await attendre(240); service.classList.remove('couvert'); }
    const e = M.etats({ ing: D.plat(nom).ing }); liste.classList.add('trie'); let n = 0;
    li.forEach((x, i) => { const oui = e[i].s === 'c', p = e[i].s === '?'; x.classList.toggle('oui', oui); x.classList.toggle('peut', p); x.classList.remove('saute'); if (oui && !K.calm) setTimeout(() => { if (tour === mien) x.classList.add('saute'); }, 90 * n++); });
    const c = e.map((x, i) => x.s === 'c' ? (i === 0 ? 'blé' : D.ALLERGENS[i].court.toLowerCase()) : null).filter(Boolean), q = e.map((x, i) => x.s === '?' ? D.ALLERGENS[i].court.toLowerCase() : null).filter(Boolean);
    dit.replaceChildren(K.h('b', nom), ' : ' + et(c) + (q.length ? '. Selon la marque, ' : '.'), q.length ? K.h('b', et(q)) : '', q.length ? ' : là, seule l’étiquette répond.' : '');
    if (!servis.plats.some(p => p.n === nom)) { const l = D.plat(nom); servis.plats.push(window.EXEMPLE.tranche(M.creerPlat(nom, { s: D.SECTIONS[l.sec][0] }), servis.plats.length)); } else if (servis.plats.length > 9) servis.plats = depart.concat(servis.plats.filter(p => p.n === nom)); dessine(nom);
    await attendre(K.calm ? 0 : 420); occupe = false; if (attente) { const x = attente; attente = null; servir(x); }
  };
  boutons.forEach(b => { b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => { auto = false; servir(b); }); });
  /* arrivée : les pictogrammes tombent sur la table puis se rangent */
  const arrivee = () => {
    if (K.calm) return; const W = innerWidth, petit = W < 960; li.forEach((x, i) => { const r = $('.rond', x), q = r.getBoundingClientRect(), ax = (((i * 5) % 14) / 13 * (W * .78) + W * .1) - q.left - q.width / 2, ay = (petit ? 16 : 34) * ((i % 3) - 1), tomb = -(q.bottom + 40), rot = (i % 2 ? 1 : -1) * (14 + i * 3);
      r.animate([{ transform: `translate(${ax}px,${tomb}px) rotate(${rot * 3}deg)`, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: `translate(${ax}px,${ay}px) rotate(${rot}deg)`, offset: .42, easing: 'cubic-bezier(.2,.8,.4,1)' }, { transform: `translate(${ax}px,${ay - 26}px) rotate(${rot * .6}deg)`, offset: .52, easing: 'cubic-bezier(.6,0,.8,.4)' }, { transform: `translate(${ax}px,${ay}px) rotate(${rot}deg)`, offset: .61, easing: 'linear' }, { transform: `translate(${ax}px,${ay}px) rotate(${rot}deg)`, offset: .68, easing: 'cubic-bezier(.5,0,.2,1)' }, { transform: 'none' }], { duration: 1750, delay: 120 + i * 55, fill: 'backwards' }); });
  };
  let auto = true, vu = false; const tourne = async () => { let i = 0; await attendre(K.calm ? 0 : 2900); if (K.calm) return; for (;;) { if (!auto) return; if (vu && !document.hidden) servir(boutons[i++ % boutons.length]); if (i > boutons.length) return; await attendre(5200); } };
  new IntersectionObserver(e => { vu = e[0].isIntersecting; }, { threshold: .15 }).observe($('.table')); dessine(); arrivee(); tourne();
  /* ---------- déroulé ---------- */
  const sec = $('#etapes'), plan = $('#plan'), rec = $$('#recit li'); if (!K.calm && innerHeight > 520) {
    sec.classList.add('anime'); let n = -1, tick = 0; const suit = () => { tick = 0; const q = sec.getBoundingClientRect(), p = Math.max(0, Math.min(.999, -(q.top - 74) / (q.height - innerHeight))); const k = Math.floor(p * 4); if (k === n) return; n = k; plan.dataset.n = k; rec.forEach((x, i) => { x.classList.toggle('on', i === k); x.classList.toggle('passe', i < k); }); };
    addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(suit); }, { passive: true }); suit();
  }
})();
