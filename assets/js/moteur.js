/* moteur.js — lit une carte collée, propose les ingrédients d'un plat, calcule l'état des 14 allergènes. Aucune page, aucun affichage ici.
   États d'un allergène dans un plat : '0' rien dans les ingrédients indiqués, '?' dépend de la marque (à trancher), 'c' contient, 't' traces possibles. */
(function (root) {
  'use strict';
  const D = root.DATA, norm = D.norm, N = 14;
  /* ---------- mots ---------- */
  const STOP = new Set('de du des d la le les l a au aux un une et en avec sur ou son sa ses nos notre facon style the of with maison frais fraiche'.split(' '));
  const avant = s => String(s || '').replace(/p[âa]t[ée]s?(?=\s|$|,)/gi, m => /é/i.test(m) ? 'terrine' : m).replace(/glacée?s?/gi, m => /é/i.test(m) ? ' ' : m).replace(/\bcafé\b/gi, 'cafe').replace(/&/g, ' et ');
  const rac = w => (w.length > 3 ? w.replace(/(ss|us|is)$/, '$1_').replace(/[sx]$/, '').replace(/_$/, '') : w);
  const mots = s => norm(avant(s)).replace(/['-]/g, ' ').split(' ').filter(w => w && !STOP.has(w)).map(rac);
  const index = new Map(); // première racine -> [{t:[racines], ing|plat|base}]
  const range = (cle, val) => { const t = mots(cle); if (!t.length) return; (index.get(t[0]) || index.set(t[0], []).get(t[0])).push(Object.assign({ t }, val)); };
  D.ingredients.forEach(i => [i.nom, ...i.syn].forEach(s => range(s, { ing: i.nom })));
  D.plats.forEach(p => range(p.nom, { plat: p }));
  D.bases.forEach(b => range(b.cle, { base: b }));
  const poids = x => (x.plat ? 2 : x.ing ? 1 : 0);
  index.forEach(l => l.sort((a, b) => b.t.length - a.t.length || poids(b) - poids(a)));
  /* cherche dans une phrase les plats, ingrédients et mots de carte connus, du plus long au plus court */
  const lire = phrase => {
    const t = mots(phrase), out = []; let i = 0;
    while (i < t.length) { const hit = (index.get(t[i]) || []).find(x => x.t.every((w, k) => t[i + k] === w)); if (hit) { out.push(hit); i += hit.t.length; } else i++; }
    return { t, out };
  };
  /* proposer('Entrecôte, sauce au bleu, frites') -> {ing:[noms], source:'plat'|'mots'|'rien', en} */
  const proposer = (nom, desc) => {
    const exact = D.plat(nom); if (exact && !desc) return { ing: exact.ing.slice(), source: 'plat', en: exact.en };
    const a = lire(nom), b = lire(desc || ''); const ing = []; const add = l => l.forEach(x => { if (!ing.includes(x)) ing.push(x); }); let source = 'rien';
    if (exact) { add(exact.ing); source = 'plat'; }
    const aPlat = a.out.some(x => x.plat);
    [...(exact ? [] : a.out), ...b.out].forEach(x => { if (x.plat) { add(x.plat.ing); if (source === 'rien') source = 'mots'; } else if (x.ing) add([x.ing]); else if (!aPlat) add(x.base.ing); });
    if (ing.length && source === 'rien') source = 'mots';
    return { ing, source, en: exact ? exact.en : '' };
  };
  /* recherche libre dans la bibliothèque (outil gratuit et ajout d'ingrédient) */
  const chercher = (q, quoi = 'tout', max = 12) => {
    const k = norm(q); if (!k) return []; const res = [];
    const note = (cle, syn) => { if (cle === k) return 100; if (cle.startsWith(k)) return 80 - cle.length / 10; if ((syn || []).some(s => s === k)) return 78; if ((' ' + cle).includes(' ' + k)) return 60 - cle.length / 10; if ((syn || []).some(s => s.startsWith(k))) return 55; if (k.length > 2 && cle.includes(k)) return 30; if (k.length > 2 && (syn || []).some(s => s.includes(k))) return 25; return 0; };
    if (quoi !== 'plat') D.ingredients.forEach(i => { const n = note(i.cle, i.syn); if (n) res.push({ n, type: 'ing', o: i }); });
    if (quoi !== 'ing') D.plats.forEach(p => { const n = note(p.cle); if (n) res.push({ n: n - 1, type: 'plat', o: p }); });
    if (!res.length && k.length > 3) { const l = lire(q).out; l.forEach(x => { if (x.ing && quoi !== 'plat') res.push({ n: 10, type: 'ing', o: D.ing(x.ing) }); if (x.plat && quoi !== 'ing') res.push({ n: 9, type: 'plat', o: x.plat }); }); }
    return res.sort((a, b) => b.n - a.n).slice(0, max);
  };
  /* ingrédient de la bibliothèque, ou texte libre : un texte libre qui ressemble à un ingrédient connu ne donne que des « à vérifier » */
  const fiche = nom => { const i = D.ing(nom); if (i) return i; const v = {}; lire(nom).out.forEach(x => { (x.ing ? [x.ing] : x.plat ? x.plat.ing : x.base.ing).forEach(n => { const j = D.ing(n); [j.c, j.v].forEach(m => Object.keys(m).forEach(k => { v[k] = (v[k] || '') + m[k]; })); }); }); return { nom, c: {}, v, syn: [], note: '', libre: true }; };
  /* état calculé des 14 allergènes d'un plat : [{s, de:[{nom, sur}], det, manuel}] */
  const etats = p => {
    const r = Array.from({ length: N }, () => ({ s: '0', de: [], det: '' }));
    (p.ing || []).forEach(nom => { const f = fiche(nom); for (const k in f.c) { r[k].de.push({ nom, sur: true }); r[k].s = 'c'; r[k].det += f.c[k]; } for (const k in f.v) if (f.c[k] === undefined) { r[k].de.push({ nom, sur: false }); if (r[k].s === '0') r[k].s = '?'; } });
    r.forEach((x, k) => { x.det = [...new Set(x.det)].join(''); const m = (p.m || {})[k]; if (m && !(m !== 'c' && x.de.some(d => d.sur))) { x.s = m; x.manuel = true; } });
    if (p.g !== undefined && r[0].s === 'c') r[0].det = p.g; if (p.f !== undefined && r[7].s === 'c') r[7].det = p.f;
    return r;
  };
  const aTrancher = p => etats(p).map((x, i) => (x.s === '?' ? i : -1)).filter(i => i >= 0);
  /* précision obligatoire du règlement : nommer la céréale et le fruit à coque */
  const manqueDetail = p => { const e = etats(p); return [e[0].s === 'c' && !e[0].det ? 0 : -1, e[7].s === 'c' && !e[7].det ? 7 : -1].filter(i => i >= 0); };
  const pret = p => !aTrancher(p).length && !manqueDetail(p).length;
  const detail = (i, det, en) => { const T = i === 0 ? D.CEREALS : i === 7 ? D.NUTS : null; return T ? [...(det || '')].filter(c => T[c]).map(c => T[c][en ? 1 : 0]).join(', ') : ''; };
  /* « blé, œufs, amande » : les mots à écrire pour un état donné */
  const liste = (p, s = 'c', en = false) => etats(p).map((x, i) => (x.s === s ? (s === 'c' && detail(i, x.det, en)) || (en ? D.ALLERGENS[i].en : D.ALLERGENS[i].court).toLowerCase() : null)).filter(Boolean);
  /* ---------- partages de matériel ---------- */
  const partagesDe = (p, choix) => D.PARTAGES.filter(x => (choix || []).includes(x.v) && (x.tous || (x.mots && x.mots.test(p.n)) || (x.ing || []).some(i => (p.ing || []).includes(i))));
  const tracesPossibles = (p, choix) => { const e = etats(p), out = {}; partagesDe(p, choix).forEach(x => [...x.al].forEach(k => { const i = D.ORDER.indexOf(k); if (e[i].s === '0') (out[i] = out[i] || []).push(x.court); })); return out; };
  /* ---------- lecture d'une carte collée ---------- */
  const PRIX = /[\s.…·_–—-]*\(?((?:(?:\d{1,3}(?:[.,]\d{1,2})?\s*(?:€|eur(?:os?)?\b)\s?(?:\d{2}\b)?)(?:\s*(?:\/|-|–|ou|,)?\s*)?)+)\)?\s*$/i, PRIX2 = /(?:[.…_]{2,}|\s{2,}|\t|\s)\s*(\d{1,3}[.,]\d{2})\s*$/, PRIX3 = /(?:[.…_]{2,}|\s{3,}|\t+)\s*(\d{1,3})\s*$/;
  const prixPropre = s => s.replace(/(\d)\s*€\s?(\d{2})\b/g, '$1,$2 €').replace(/\s*(?:€|eur(?:os?)?\b)/gi, ' €').replace(/(\d)\.(\d)/g, '$1,$2').replace(/\s+/g, ' ').replace(/[\s/,ou–-]+$/, '').trim();
  const phrase = s => { s = s.trim().replace(/\s+/g, ' '); const l = s.replace(/[^A-Za-zÀ-ÿ]/g, ''); if (l.length > 3 && l === l.toUpperCase()) s = s.toLowerCase(); return s.charAt(0).toUpperCase() + s.slice(1); };
  const titre = l => { const k = norm(l).replace(/^[- ]+|[- ]+$/g, ''); if (!k || k.split(' ').length > 6 || /\b(du jour|du chef|du mois|enfant|garni|garnie)\b/.test(k) && !/^(menu|formule)/.test(k)) return null; return D.TITRES.find(t => t[0].test(k)) || null; };
  const analyser = txt => {
    const lignes = String(txt || '').replace(/\u00a0/g, ' ').split(/\r?\n/).map(l => l.replace(/^\s*(?:[•▪●*✦–—-]+|\d{1,2}[.)])\s+/, '').trimEnd()).filter(l => /[A-Za-zÀ-ÿ]{2}/.test(l));
    const caps = l => { const x = l.replace(/[^A-Za-zÀ-ÿ]/g, ''); return x.length > 2 && x === x.toUpperCase(); }; const nbCaps = lignes.filter(caps).length, capsTitres = nbCaps <= lignes.length * .4;
    const lus = lignes.map(l => { let x = '', n = l; for (const re of [PRIX, PRIX2, PRIX3]) { const m = n.match(re); if (m && m.index > 1) { x = prixPropre(m[1] + (/€|eur/i.test(m[1]) ? '' : ' €')); n = n.slice(0, m.index); break; } } return { n: n.replace(/[\s.…:_–—-]+$/, '').trim(), x, brut: l }; });
    const avecPrix = lus.filter(l => l.x).length > lus.length * .35; const petits = lus.filter(l => /^[a-zà-ÿ(]/.test(l.n)).length > lus.length * .5;
    if (avecPrix) lus.forEach(l => { const m = !l.x && l.n.match(/^(.{4,}[A-Za-zÀ-ÿ)])\s+(\d{1,2})$/); if (m && +m[2] > 1) { l.n = m[1]; l.x = m[2] + ' €'; } }); const sections = []; let cur = null, dernier = null;
    const ouvre = (t, e) => { cur = sections.find(s => s.t === t); if (!cur) sections.push(cur = { t, e: e || '', plats: [] }); dernier = null; };
    lus.forEach(l => {
      if (!l.n) return; const T = !l.x && titre(l.n);
      if (!l.x && (T || (capsTitres && caps(l.n) && l.n.length < 42) || (/:\s*$/.test(l.brut) && l.n.length < 42))) { const propre = phrase(l.n.replace(/:\s*$/, '')); return ouvre(propre, T ? T[2] : ''); }
      if (!l.x && dernier && !dernier.d && ((!petits && /^[a-zà-ÿ(]/.test(l.n)) || (avecPrix && dernier.x))) { dernier.d = l.n.replace(/^\(|\)$/g, '').slice(0, 220); return; }
      if (!cur) ouvre('Notre carte', 'Our menu'); let n = l.n, d = ''; if (n.length > 48) { const m = n.match(/^(.{6,60}?)\s*(?::|\s[–—-]\s|,|\()\s*(.+)$/); if (m) { n = m[1]; d = m[2].replace(/\)$/, ''); } }
      dernier = { n: phrase(n).slice(0, 120), d: d.slice(0, 220), x: l.x }; cur.plats.push(dernier);
    });
    return sections.filter(s => s.plats.length);
  };
  /* ---------- plats du projet ---------- */
  let seq = 0; const id = () => 'p' + Date.now().toString(36) + (seq++).toString(36);
  const creerPlat = (n, o = {}) => { const s = proposer(n, o.d); return Object.assign({ id: id(), n, d: '', x: '', e: '', s: 'Notre carte', ing: s.ing, m: {}, ok: false, src: s.source, note: '' }, o); };
  /* rubrique d'un plat de la bibliothèque, selon le métier */
  const rubriqueDe = (nom, metier) => { const l = D.plat(nom); if (!l) return 'Notre carte'; const k = l.cle;
    if (metier === 'b') return /^(baguette|fougasse|pain (de campagne|aux cereales|aux noix))/.test(k) ? 'Pains' : /croissant|pain au chocolat|pain aux raisins|chausson|brioche|chouquette|kouign/.test(k) ? 'Viennoiseries' : 'bd'.includes(l.sec) ? 'Pâtisseries' : l.sec === 'x' ? 'Boissons' : 'Salé et sandwichs';
    if (metier === 'g') return /glace|sorbet/.test(k) ? 'Glaces et sorbets' : l.sec === 'x' ? 'Boissons' : 'Gourmandises';
    return D.SECTIONS[l.sec][0]; };
  const anglais = p => p.e || (D.plat(p.n) || {}).en || '';
  const EN_SEC = t => { const T = D.TITRES.find(x => x[0].test(norm(t))) || Object.values(D.SECTIONS).map(x => [null, x[0], x[1]]).find(x => x[1] === t); return T ? T[2] : ({ 'Notre carte': 'Our menu', 'Salé et sandwichs': 'Savoury and sandwiches', Gourmandises: 'Sweet treats' }[t] || ''); };
  const rubriques = s => { const out = []; (s.plats || []).forEach(p => { let r = out.find(x => x.t === p.s); if (!r) out.push(r = { t: p.s, e: (s.enSec || {})[p.s] || EN_SEC(p.s), plats: [] }); r.plats.push(p); }); const o = s.ordre || []; return out.sort((a, b) => (o.indexOf(a.t) + 1 || 99) - (o.indexOf(b.t) + 1 || 99)); };
  const bilan = s => { const l = s.plats || []; return { total: l.length, faits: l.filter(p => p.ok).length, reste: l.filter(p => !p.ok).length, trancher: l.filter(p => !p.ok && aTrancher(p).length).length }; };
  /* objet transporté par le QR code */
  const carte = (s, o = {}) => ({ apercu: !!o.apercu, nom: (s.ent && s.ent.nom) || 'Notre établissement', tel: s.telPublic ? s.tel || '' : '', maj: s.maj || root.K && root.K.today() || new Date().toISOString().slice(0, 10), sections: rubriques(s).map(r => ({ t: r.t, e: r.e, plats: r.plats.filter(p => p.ok).map(p => { const e = etats(p); return { n: p.n, d: s.avecDesc === false ? '' : p.d, x: s.avecPrix === false ? '' : p.x, e: anglais(p), a: e.map(x => (x.s === '?' ? 'c' : x.s)).join(''), g: e[0].s === 'c' ? e[0].det : '', f: e[7].s === 'c' ? e[7].det : '' }; }) })).filter(r => r.plats.length) });
  root.MOTEUR = { mots, lire, proposer, chercher, fiche, etats, aTrancher, manqueDetail, pret, detail, liste, partagesDe, tracesPossibles, analyser, creerPlat, rubriqueDe, anglais, EN_SEC, rubriques, bilan, carte, id };
  if (typeof module !== 'undefined') module.exports = root.MOTEUR;
})(typeof window !== 'undefined' ? window : globalThis);
