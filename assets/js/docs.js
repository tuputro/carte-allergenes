/* docs.js — tous les documents imprimables : couverture, tableau, carte à pictogrammes, chevalets, étiquettes, QR codes, fiches de cuisine, procédure.
   DOCS.fabrique(etat, {docs:[…], mark, plan}) rend un Doc du kit. */
(function (root) {
  'use strict';
  const D = root.DATA, M = root.MOTEUR, P = root.PICTOS, F = root.FORMAT, G = root.GLYPHES, GK = root.GLYPHES_K, Doc = root.Doc, AL = D.ALLERGENS;
  const THEMES = {
    citron: { nom: 'Citron', fond: '#ffe02e', sur: '#3a1136', encre: '#3a1136', vif: '#ff6b57', c4: '#ffe02e', doux: '#fff8d2', gris: '#6b5568', ligne: '#ddd2dc' },
    tomate: { nom: 'Tomate', fond: '#d8392b', sur: '#ffffff', encre: '#3c1012', vif: '#ff8a6b', c4: '#ffd34d', doux: '#fdeee9', gris: '#75565a', ligne: '#e6d5d3' },
    basilic: { nom: 'Basilic', fond: '#1e5a42', sur: '#ffffff', encre: '#12352a', vif: '#f08a5d', c4: '#f5d04c', doux: '#e8f2ea', gris: '#4e6b5f', ligne: '#cfdcd4' },
    marine: { nom: 'Marine', fond: '#173f6b', sur: '#ffffff', encre: '#0f2942', vif: '#ff7b61', c4: '#ffd84a', doux: '#e9f0f7', gris: '#4f6479', ligne: '#cdd8e3' },
    ardoise: { nom: 'Ardoise', fond: '#33363d', sur: '#ffffff', encre: '#24262b', vif: '#e8825f', c4: '#f3cf55', doux: '#f0f1f2', gris: '#5d6168', ligne: '#d4d6da' }
  };
  const nb = s => String(s == null ? '' : s).replace(/« /g, '«\u00a0').replace(/ ([»:;?!€%])/g, '\u00a0$1'), nbc = c => (c && typeof c === 'object' ? Object.assign({}, c, { text: nb(c.text) }) : c == null ? c : nb(c));
  const typo = d => { const p = Doc.prototype; d.str = (s, ...a) => p.str.call(d, nb(s), ...a); d.block = (s, ...a) => p.block.call(d, nb(s), ...a); d.measure = (s, ...a) => p.measure.call(d, nb(s), ...a); d.text = (s, ...a) => p.text.call(d, nb(s), ...a); d.list = (l, ...a) => p.list.call(d, l.map(nb), ...a); d.callout = (t, b, ...a) => p.callout.call(d, nb(t), nb(b), ...a); d.table = t => p.table.call(d, Object.assign({}, t, { rows: t.rows.map(r => Object.assign(r.map(nbc), { minH: r.minH })) })); return d; };
  const mm = v => v * 72 / 25.4;
  /* ---------- titres en Lilita One, tracés vectoriels ---------- */
  const propre = s => [...Doc.clean(s).replace(/\n/g, ' ').replace(/\u00a0/g, ' ').replace(/'/g, '’')].filter(c => G[c]).join('');
  const lw = (s, z) => { s = propre(s); let w = 0; for (let i = 0; i < s.length; i++) w += G[s[i]][0] + (GK[s[i] + s[i + 1]] || 0); return w * z / 1000; };
  const lil = (d, s, x, y, z, o = {}) => { s = propre(s); if (!s.trim()) return 0; const w = lw(s, z); if (o.align === 'center') x -= w / 2; else if (o.align === 'right') x -= w; const c = []; for (let i = 0; i < s.length; i++) { const g = G[s[i]]; if (g[1]) c.push(...P.cmds(g[1], x, y, z / 1000)); x += (g[0] + (GK[s[i] + s[i + 1]] || 0)) * z / 1000; } d.path(c, { fill: o.color || d.theme.ink }); return w; };
  const lwrap = (s, z, w) => { const out = []; let l = ''; for (let m of nb(propre(s)).split(' ').filter(Boolean)) { while (lw(m, z) > w && m.length > 2) { let n = m.length; while (n > 2 && lw(m.slice(0, n), z) > w) n--; if (l) { out.push(l); l = ''; } out.push(m.slice(0, n)); m = m.slice(n); } const t = l ? l + ' ' + m : m; if (l && lw(t, z) > w) { out.push(l); l = m; } else l = t; } if (l) out.push(l); return out.length ? out : ['']; };
  /* titre sur n lignes au plus, à la plus grande taille possible ; coupe proprement si c'est encore trop long */
  const lbloc = (d, s, x, y, w, o) => { let z = o.max, ls; for (;; z -= .5) { ls = lwrap(s, z, w); if (ls.length <= (o.lignes || 2) || z <= (o.min || 9)) break; } if (ls.length > (o.lignes || 2)) { ls = ls.slice(0, o.lignes || 2); ls[ls.length - 1] = ls[ls.length - 1].slice(0, -2).trim() + '…'; } else if (ls.length > 1) { const large = Math.max(...nb(propre(s)).split(' ').map(m => lw(m, z))); for (let q = w * .96; q > large && q > w * .4; q -= w * .03) { const t = lwrap(s, z, q); if (t.length > ls.length) break; ls = t; } } const lh = z * (o.lh || 1.02); if (!o.mesure) ls.forEach((l, i) => lil(d, l, o.align === 'center' ? x + w / 2 : x, y + z * .74 + i * lh, z, o)); return { h: z * .78 + (ls.length - 1) * lh, z, n: ls.length }; };
  /* fait pivoter de 180° tout ce qui a été dessiné depuis l'opération i0 (verso des chevalets) */
  const retourne = (d, i0, cx, cy) => { const X = x => 2 * cx - x, Y = y => 2 * cy - y; for (let i = i0; i < d.p.ops.length; i++) { const o = d.p.ops[i].slice(); if (o[0] === 't') { o[1] = X(o[1]); o[2] = Y(o[2]); o[7] = (o[7] || 0) + Math.PI; } else if (o[0] === 'r') { o[1] = X(o[1]) - o[3]; o[2] = Y(o[2]) - o[4]; } else if (o[0] === 'l') { o[1] = X(o[1]); o[2] = Y(o[2]); o[3] = X(o[3]); o[4] = Y(o[4]); } else if (o[0] === 'c') { o[1] = X(o[1]); o[2] = Y(o[2]); } else if (o[0] === 'p') o[1] = o[1].map(c => { const r = [c[0]]; for (let k = 1; k < c.length; k += 2) r.push(X(c[k]), Y(c[k + 1])); return r; }); d.p.ops[i] = o; } };
  const coupe = (d, s, z, w, bold) => { s = Doc.clean(s).replace(/\n/g, ' '); if (d.textWidth(s, z, bold) <= w) return s; while (s.length > 1 && d.textWidth(s + '…', z, bold) > w) s = s.slice(0, -1); return s.trim() + '…'; };
  const pic = (d, i, x, y, z, T, o = {}) => P.draw(d, i, x, y, z, Object.assign({ ink: T.encre, c3: T.vif, c4: T.c4 }, o));
  /* jeton d'un pictogramme : contient = pastille pleine claire ; traces = bord en pointillé et lettre T */
  const jeton = (d, i, x, y, z, T, trace) => { if (trace) { const n = 14, r = z / 2; for (let k = 0; k < n; k++) { const a = k / n * 2 * Math.PI, b = a + Math.PI / n; d.line(x + r + r * Math.cos(a), y + r + r * Math.sin(a), x + r + r * Math.cos(b), y + r + r * Math.sin(b), { color: T.gris, lw: .9 }); } pic(d, i, x + z * .2, y + z * .2, z * .6, T, { flat: true, ink: T.gris }); } else { d.circle(x + z / 2, y + z / 2, z / 2, { fill: T.doux }); pic(d, i, x + z * .13, y + z * .13, z * .74, T); } };
  const marque = (d, s, cx, cy, r, T) => { if (s === 'c') { d.circle(cx, cy, r, { fill: T.encre }); d.path([['M', cx - r * .45, cy + r * .02], ['L', cx - r * .1, cy + r * .38], ['L', cx + r * .48, cy - r * .36]], { stroke: '#ffffff', lw: r * .26 }); } else if (s === 't') { d.circle(cx, cy, r - .5, { stroke: T.encre, lw: 1.1, fill: '#ffffff' }); d.str('T', cx, cy + r * .5, { size: r * 1.4, bold: true, align: 'center', color: T.encre }); } else if (s === '?') { d.circle(cx, cy, r - .5, { fill: '#ffffff', stroke: '#c22f1c', lw: 1.1 }); d.str('?', cx, cy + r * .5, { size: r * 1.4, bold: true, align: 'center', color: '#c22f1c' }); } };
  const page = (d, o = {}) => { if (!d._typo) { d._typo = true; typo(d); } if (!d._ouvert) { d.pages.length = 0; d._ouvert = true; } d.addPage({ landscape: !!o.land, bare: !!o.bare }); d.p.coin = o.coin; return d; };
  const unite = (s, n = 2) => (['b', 'g'].includes(s.metier) ? 'produit' : 'plat') + (n > 1 ? 's' : '');
  const nomEnt = s => (s.ent && s.ent.nom && s.ent.nom.trim()) || 'Nom de votre établissement';
  const dateMaj = s => root.K ? root.K.date(s.maj || root.K.today()) : s.maj;
  const maj1 = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  const RIEN = { fr: 'Aucun des 14 allergènes déclaré dans nos ingrédients.', en: 'None of the 14 allergens declared in our ingredients.' };
  const phrase = (p, en) => { const c = M.liste(p, 'c', en), t = M.liste(p, 't', en); const q = p.ok ? [] : M.liste(p, '?', en); return { c, t, txt: (c.length ? (en ? 'Contains: ' : 'Contient : ') + c.join(', ') + '.' : t.length || q.length ? '' : en ? RIEN.en : RIEN.fr) + (t.length ? (c.length ? ' ' : '') + (en ? 'May contain traces of: ' : 'Traces possibles : ') + t.join(', ') + '.' : '') + (q.length ? (c.length || t.length ? ' ' : '') + (en ? 'To be checked: ' : 'À vérifier : ') + q.join(', ') + '.' : '') }; };

  /* ================= couverture et mode d'emploi ================= */
  function couverture(d, s, T, suite) {
    page(d, { bare: true }); const W = d.p.w, H = d.p.h, b = M.bilan(s);
    d.rect(0, 0, W, H, { fill: T.fond });
    const nom = lbloc(d, nomEnt(s), 48, 66, W - 96, { max: 50, min: 22, lignes: 3, color: T.sur });
    d.str('Allergènes : le dossier complet de la carte', 49, 66 + nom.h + 27, { size: 15, bold: true, color: T.sur });
    /* les 14 pictogrammes posés sur la nappe */
    const y0 = 318, z = 92, g = 14, x0 = (W - (4 * z + 3 * g)) / 2; d.rect(0, y0 - 46, W, 474, { fill: '#ffffff' });
    for (let i = 0; i < 14; i++) { const l = i < 4 ? 0 : i < 7 ? 1 : i < 11 ? 2 : 3, n = [4, 3, 4, 3][l], k = i - [0, 4, 7, 11][l], xl = l % 2 ? x0 + (z + g) / 2 : x0; const x = xl + k * (z + g), y = y0 - 22 + l * (z + 12); d.circle(x + z / 2, y + z / 2, z / 2, { fill: T.doux }); pic(d, i, x + z * .17, y + z * .17, z * .66, T); }
    const y = H - 62; d.str(`${b.total} ${unite(s, b.total)} passé${b.total > 1 ? 's' : ''} en revue`, 48, y, { size: 12, bold: true, color: T.sur }); d.str('Mise à jour du ' + dateMaj(s), W - 48, y, { size: 12, bold: true, align: 'right', color: T.sur });
    d.str(coupe(d, 'Référent allergènes : ' + (s.resp || 'à désigner'), 10.5, W - 96), 48, y + 18, { size: 10.5, color: T.sur });
  }
  const OU = {
    tableau: s => ({ d: 'Tableau des allergènes', ou: s.vente.includes('vitrine') && !s.vente.includes('place') ? 'Près de la vitrine, lisible sans demander.' : 'Au comptoir ou à l’entrée de la salle, dans un porte-document ouvert.', nb: '1 exemplaire en salle, 1 en cuisine' }),
    carte: s => ({ d: 'Carte à pictogrammes' + (s.en ? ' (français et anglais)' : ''), ou: s.vente.includes('place') ? 'Glissée dans la carte des plats, ou remise avec elle.' : 'Au comptoir, à côté des prix.', nb: s.vente.includes('place') ? '1 par carte en circulation' : '2 ou 3 exemplaires' }),
    chevalets: () => ({ d: 'Chevalets de plats', ou: 'Devant chaque plat du buffet ou de la vitrine. Imprimez sur papier épais, coupez, pliez.', nb: '1 par plat présenté' }),
    etiquettes: () => ({ d: 'Étiquettes de vitrine', ou: 'Collées ou piquées à côté du produit, sans confusion possible avec le voisin.', nb: '1 par produit' }),
    qr: s => ({ d: 'Affiche et chevalets QR code', ou: s.vente.includes('place') ? 'Sur les tables et la porte, en plus du papier, jamais à sa place.' : 'Au comptoir ou dans la file d’attente, en plus du papier, jamais à sa place.', nb: s.vente.includes('place') ? '1 chevalet par table' : '1 affiche, 1 ou 2 chevalets' }),
    cuisine: () => ({ d: 'Fiche cuisine et étiquettes à contrôler', ou: 'Au passe et au bureau. Document interne, à ne pas afficher en salle.', nb: '1 exemplaire' }),
    procedure: () => ({ d: 'Procédure et bons « allergie »', ou: 'Au mur côté service. Les bons près de la prise de commande.', nb: '1 affiche, et des bons d’avance' }),
    suivi: () => ({ d: 'Suivi des changements', ou: 'Dans le classeur, avec les fiches de vos fournisseurs.', nb: '1 exemplaire' })
  };
  function emploi(d, s, T, liste) {
    page(d); d.h1('Par où commencer'); const n = liste.length;
    d.text('Vos documents sont prêts à imprimer sur une imprimante ordinaire, en A4 et en taille réelle (sans « ajuster à la page »). Voici où mettre chacun.', { after: 10 });
    d.table({ cols: [{ w: 1.25, label: 'Document', bold: true }, { w: 2.1, label: 'Où le mettre' }, { w: 1.1, label: 'Combien' }], rows: liste.filter(k => OU[k]).map(k => { const o = OU[k](s); return [o.d, o.ou, o.nb]; }), size: 9.5, py: 7 });
    const v = [];
    if (s.vente.includes('place')) v.push('Repas sur place : l’information doit être écrite, visible, et accessible sans avoir à la réclamer (code de la consommation, article R412-14).');
    if (s.vente.includes('vitrine') || s.vente.includes('emporter')) v.push('Vitrine et vente à emporter : l’information se trouve sur le produit ou juste à côté, sans doute possible sur le produit concerné (article R412-13).');
    if (s.vente.includes('livraison')) v.push('Livraison et commande à distance : le client doit pouvoir lire les allergènes avant de payer, puis à la livraison (règlement (UE) 1169/2011, article 14). Reportez les mentions sur chaque plateforme et glissez l’étiquette ou la carte dans le sac.');
    if (s.metier === 'c') v.push('Restauration collective : une affiche ou un classeur suffit. Si un convive refuse à l’avance certains ingrédients, gardez son document trois ans (article R412-15).');
    if (v.length) { d.h2('Ce que demande la règle chez vous'); d.list(v, { size: 9.5 }); }
    d.h2('Quand refaire un tour complet'); d.list(['Un plat change, même un seul ingrédient ou une garniture.', 'Un fournisseur change, ou la marque livrée n’est pas celle d’habitude : relisez l’étiquette avant de servir.', 'La carte de saison arrive. Vos réponses sont gardées : vous ne reprenez que les plats nouveaux.'], { size: 9.5 });
    d.callout('Ce dossier est une aide à la rédaction', 'Il reprend ce que vous avez déclaré et vérifié sur les étiquettes de vos fournisseurs. Vous restez responsable de l’information donnée à vos clients : faites relire le tableau par la personne qui cuisine avant de l’afficher.');
  }

  /* ================= tableau paysage ================= */
  function tableau(d, s, T) {
    const rub = M.rubriques(s), X = 26, W = 841.89 - 52, H = 595.28, CW = 39.6, NW = W - CW * 14, BAS = H - 62; let y, no = 0; const pages = [];
    const tete = () => {
      page(d, { land: true, bare: true }); pages.push(d.p); no++;
      d.rect(0, 0, d.p.w, 62, { fill: T.fond }); { const o = { max: 25, min: 12, lignes: 2, color: T.sur }, b = lbloc(d, nomEnt(s), X, 0, 560, Object.assign({ mesure: true }, o)); lbloc(d, nomEnt(s), X, (62 - b.h) / 2 - 1, 560, o); }
      d.str('Tableau des allergènes', d.p.w - X, 29, { size: 13, bold: true, align: 'right', color: T.sur }); d.str('Mis à jour le ' + dateMaj(s), d.p.w - X, 45, { size: 9.5, align: 'right', color: T.sur });
      y = 70; AL.forEach((a, i) => { const x = X + NW + i * CW; if (i % 2 === 0) d.rect(x, y, CW, 50, { fill: T.doux }); pic(d, i, x + (CW - 27) / 2, y + 3, 27, T); const m = a.court === 'Fruits à coque' ? ['Fruits', 'à coque'] : [a.court]; m.forEach((t, k) => { const z = d.fit(t, CW - 1.5, 7.4, true, 6); d.str(t, x + CW / 2, y + (m.length > 1 ? 37.5 + k * 7.6 : 42), { size: z, bold: true, align: 'center', color: T.encre }); }); });
      d.str('Nos ' + unite(s), X + 4, y + 42, { size: 9.5, bold: true, color: T.gris }); y += 50; d.line(X, y, X + W, y, { color: T.encre, lw: 1.2 });
    };
    tete();
    if (!rub.length) { d.str('Ajoutez vos plats : ils viendront se ranger ici.', X + 4, y + 30, { size: 12, color: T.gris }); }
    const hauteur = p => { const e = M.etats(p), prec = [M.detail(0, e[0].det), M.detail(7, e[7].det)].filter(Boolean); const n = Math.min(3, d.measure(p.n, NW - 14, { size: 9.6, bold: true, lh: 1.15 }) / (9.6 * 1.15)); const l2 = [prec.length ? prec.join(', ') : '', s.en && M.anglais(p) ? M.anglais(p) : ''].filter(Boolean); return { e, n, prec, h: Math.max(22, 8 + n * 11 + (prec.length ? 9 : 0)) }; };
    const tot0 = rub.reduce((a, r) => a + 18 + r.plats.reduce((b, p) => b + hauteur(p).h, 0), 0), nb0 = (s.plats || []).length, plus = nb0 && tot0 < BAS - 126 ? Math.min(10, (BAS - 126 - tot0) / nb0) : 0;
    rub.forEach(r => {
      const hs = r.plats.map(p => { const f = hauteur(p); f.h += plus; return f; }); if (y + 19 + (hs[0] ? hs[0].h : 0) > BAS) tete();
      const bandeau = suite => { d.rect(X, y, W, 18, { fill: T.encre }); lil(d, coupe(d, r.t, 12, 500, true) + (suite ? ' (suite)' : ''), X + 7, y + 13.4, 12, { color: '#ffffff' }); y += 18; }; bandeau();
      r.plats.forEach((p, k) => {
        const f = hs[k]; if (y + f.h > BAS) { tete(); bandeau(true); }
        for (let i = 0; i < 14; i += 2) d.rect(X + NW + i * CW, y, CW, f.h, { fill: T.doux });
        let ty = y + (f.h - f.n * 11 - (f.prec.length ? 9 : 0)) / 2; const ls = []; { let rest = Doc.clean(p.n); const mots = rest.split(' '); let l = ''; mots.forEach(m => { const t = l ? l + ' ' + m : m; if (d.textWidth(t, 9.6, true) > NW - 14 && l) { ls.push(l); l = m; } else l = t; }); ls.push(l); }
        ls.slice(0, 3).forEach((l, i) => d.str(coupe(d, i === 2 && ls.length > 3 ? l + '…' : l, 9.6, NW - 10, true), X + 4, ty + 8.6 + i * 11, { size: 9.6, bold: true, color: T.encre }));
        if (f.prec.length) d.str(coupe(d, maj1(f.prec.join(', ')), 7.6, NW - 10), X + 4, ty + f.n * 11 + 7, { size: 7.6, color: T.gris });
        f.e.forEach((x, i) => x.s !== '0' && marque(d, x.s, X + NW + i * CW + CW / 2, y + f.h / 2, 7, T));
        y += f.h; d.line(X, y, X + W, y, { color: T.ligne, lw: .6 });
      });
    });
    if (rub.length && BAS - y > 64) { d.rect(X, y, W, 18, { fill: T.encre }); lil(d, unite(s, 1) === 'plat' ? 'Plats du jour' : 'Nouveautés', X + 7, y + 13.4, 12, { color: '#ffffff' }); d.str('à remplir à la main : une croix si le ' + unite(s, 1) + ' contient l’allergène, T pour des traces possibles', X + NW, y + 12.6, { size: 8.6, color: '#ffffff' }); y += 18; const n = Math.floor((BAS - y) / 24), h = Math.min(28, (BAS - y) / n); for (let k = 0; k < n; k++) { for (let i = 0; i < 14; i += 2) d.rect(X + NW + i * CW, y, CW, h, { fill: T.doux }); y += h; d.line(X, y, X + W, y, { color: T.ligne, lw: .6 }); } }
    pages.forEach((p, i) => { d.p = p; const by = H - 40; marque(d, 'c', X + 7, by, 6, T); d.str('contient', X + 17, by + 3.2, { size: 9, bold: true, color: T.encre }); marque(d, 't', X + 73, by, 6, T); d.str('traces possibles', X + 83, by + 3.2, { size: 9, bold: true, color: T.encre }); d.str('Case vide : rien de déclaré dans nos ingrédients.', X + 163, by + 3.2, { size: 9, color: T.gris });
      d.str('Vous avez une allergie ? Dites-le nous avant de commander, même pour un plat habituel.', X, by + 18, { size: 9.5, bold: true, color: T.encre }); d.str(`${s.resp ? 'Référent : ' + coupe(d, s.resp, 9, 150) + '   ' : ''}${i + 1} / ${pages.length}`, X + W, by + 18, { size: 9, align: 'right', color: T.gris }); });
    d.p = pages[pages.length - 1];
  }

  /* ================= carte à pictogrammes ================= */
  function carte(d, s, T, en) {
    const rub = M.rubriques(s), W = 595.28, H = 841.89, X = 40, G2 = 26, CW = (W - 2 * X - G2) / 2, HAUT = 148, HAUT2 = 86, BAS = H - 96;
    const nomP = p => (en && M.anglais(p)) || p.n, sousP = p => (en && M.anglais(p) && M.anglais(p) !== p.n ? p.n : '');
    const blocs = k => { const out = []; rub.forEach(r => { r.plats.forEach((p, i) => { const f = phrase(p, en), e = M.etats(p), jet = e.map((x, n) => (x.s === 'c' ? [n, 0] : x.s === 't' ? [n, 1] : null)).filter(Boolean), pw = p.x && s.avecPrix !== false ? d.textWidth(p.x, 10.5 * k, true) + 10 : 0; const nz = 11.4 * k, tz = 8.6 * k, dz = 8.4 * k; const hn = d.measure(nomP(p), CW - pw, { size: nz, bold: true, lh: 1.16 }), sd = [sousP(p), en ? '' : s.avecDesc === false ? '' : p.d].filter(Boolean).join('. '), hd = sd ? d.measure(sd, CW, { size: dz, lh: 1.25 }) + 1 : 0, zj = 19 * k, parL = Math.floor((CW + 4) / (zj + 4)), hj = jet.length ? Math.ceil(jet.length / parL) * (zj + 4) : 0, ht = d.measure(f.txt, CW, { size: tz, lh: 1.28 }); out.push({ r: i === 0 ? (en ? r.e || r.t : r.t) : null, p, f, jet, sd, nz, tz, dz, zj, parL, hn, hd, hj, ht, pw, k, h: hn + hd + (hj ? hj + 3 : 2) + ht + 13 * k, hr: i === 0 ? 34 * k : 0 }); }); }); return out; };
    const pose = k => { const bs = blocs(k), pgs = []; let pg = 0, col = 0, y = HAUT; pgs[0] = [[], []]; bs.forEach(b => { const h = b.h + b.hr; if (y + h > BAS && y > (pg ? HAUT2 : HAUT) + 1) { if (col) { pg++; col = 0; pgs[pg] = [[], []]; } else col = 1; y = pg ? HAUT2 : HAUT; } pgs[pg][col].push(b); y += h; }); return pgs; };
    const essais = [1.6, 1.45, 1.3, 1.16, 1.08, 1, .94, .9].map(k => ({ k, pgs: pose(k) })), mini = Math.min(...essais.map(e => e.pgs.length)); const pgs = essais.find(e => e.pgs.length === mini).pgs;
    /* dernière page : colonnes équilibrées */
    { const der = pgs[pgs.length - 1], tous = [...der[0], ...der[1]], tot = tous.reduce((a, b) => a + b.h + b.hr, 0), max = BAS - (pgs.length > 1 ? HAUT2 : HAUT); let a = 0, i = 0; while (i < tous.length && a + (tous[i].h + tous[i].hr) / 2 < tot / 2 && a + tous[i].h + tous[i].hr <= max) { a += tous[i].h + tous[i].hr; i++; } if (tous.length > 1 && tot - a <= max) { if (i < tous.length && i > 0 && tous[i - 1].hr) i--; der[0] = tous.slice(0, i || 1); der[1] = tous.slice(i || 1); } }
    pgs.forEach((cols, n) => {
      page(d, { bare: true }); const h0 = n ? 58 : 120; d.rect(0, 0, W, h0, { fill: T.fond });
      if (!n) { const b = lbloc(d, nomEnt(s), X, 26, W - 2 * X - 96, { max: 32, min: 15, lignes: 2, color: T.sur }); d.str(en ? 'Allergens, item by item' : `Les allergènes, ${unite(s, 1)} par ${unite(s, 1)}`, X, Math.min(108, 26 + b.h + 23), { size: 13, bold: true, color: T.sur }); [[4, 0, 0], [1, 46, 12], [6, 10, 44]].forEach(([i, dx, dy]) => { d.circle(W - X - 78 + dx + 21, 12 + dy + 21, 21, { fill: '#ffffff' }); pic(d, i, W - X - 78 + dx + 7, 12 + dy + 7, 28, T); }); }
      else { lil(d, coupe(d, nomEnt(s), 17, W - 2 * X, true), X, 37, 17, { color: T.sur }); }
      cols.forEach((l, c) => { let y = n ? HAUT2 : HAUT; const x = X + c * (CW + G2); l.forEach((b, i) => {
        if (b.r) { if (i) y += 0; const z = 19 * b.k, zr = Math.max(11, Math.min(z, z * CW / Math.max(1, lw(b.r, z)))); lil(d, lw(b.r, zr) > CW ? b.r.slice(0, 26).trim() + '…' : b.r, x, y + z * .74, zr, { color: T.encre }); d.rect(x, y + z * .74 + 5, CW, 2.2, { fill: T.fond }); y += b.hr; }
        else if (i) { d.line(x, y - 6 * b.k, x + CW, y - 6 * b.k, { color: T.ligne, lw: .6 }); }
        d.block(nomP(b.p), x, y, CW - b.pw, { size: b.nz, bold: true, lh: 1.16, color: T.encre }); if (b.pw) d.str(b.p.x, x + CW, y + b.nz * .9, { size: 10.5 * b.k, bold: true, align: 'right', color: T.encre }); y += b.hn;
        if (b.sd) { d.block(b.sd, x, y, CW, { size: b.dz, lh: 1.25, color: T.gris }); y += b.hd; }
        if (b.jet.length) { y += 3; b.jet.forEach(([a, t], j) => jeton(d, a, x + (j % b.parL) * (b.zj + 4), y + Math.floor(j / b.parL) * (b.zj + 4), b.zj, T, t)); y += b.hj; } else y += 2;
        d.block(b.f.txt, x, y, CW, { size: b.tz, lh: 1.28, color: T.encre }); y += b.ht + 13 * b.k;
      }); });
      if (!rub.length) d.str('Ajoutez vos plats : ils viendront se ranger ici.', X, HAUT + 20, { size: 12, color: T.gris });
      if (n === pgs.length - 1 && rub.length) { const haut = Math.max(...cols.map(l => l.reduce((a, b) => a + b.h + b.hr, n ? HAUT2 : HAUT))) + 14, hb = 168, li = Math.min(2, Math.floor((BAS - haut) / hb)); for (let k = 0; k < li; k++) for (let c = 0; c < 2; c++) duJour(d, s, X + c * (CW + G2), haut + 6 + k * hb, CW, hb - 14, T, true, en); }
      /* légende sur chaque page */
      const ly = H - 84; d.rect(0, ly, W, 84, { fill: T.doux }); const lw1 = (W - 2 * 22) / 14; AL.forEach((a, i) => { const x = 22 + i * lw1; pic(d, i, x + (lw1 - 20) / 2, ly + 8, 20, T); const t = en ? a.en : a.court, m = t === 'Fruits à coque' ? ['Fruits', 'à coque'] : t === 'Tree nuts' ? ['Tree', 'nuts'] : [t]; m.forEach((q, j) => d.str(q, x + lw1 / 2, ly + 36 + j * 7, { size: d.fit(q, lw1 - 2, 6.8, true, 5.6), bold: true, align: 'center', color: T.encre })); });
      d.str(en ? 'Solid picture: contains. Dotted circle: possible traces. Allergic? Please tell us before you order.' : 'Pictogramme plein : contient. Cercle pointillé : traces possibles. Une allergie ? Dites-le nous avant de commander.', W / 2, ly + 60, { size: 8.8, bold: true, align: 'center', color: T.encre });
      d.str((en ? 'Updated ' : 'Mise à jour du ') + (en ? new Date((s.maj || root.K.today()) + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : dateMaj(s)) + (pgs.length > 1 ? `, page ${n + 1} / ${pgs.length}` : ''), W / 2, ly + 73, { size: 8, align: 'center', color: T.gris });
    });
  }

  /* ================= chevalets ================= */
  const FW = 595.28 / 2, FH = 841.89 / 4;
  const reperes = (d, x, y, T) => { d.line(x + 14, y + FH, x + FW - 14, y + FH, { color: '#b5a9b4', dash: 3, lw: .6 }); };
  const traitsCoupe = d => { d.line(FW, 0, FW, 841.89, { color: '#b5a9b4', lw: .5 }); d.line(0, 2 * FH, 595.28, 2 * FH, { color: '#b5a9b4', lw: .5 }); };
  function face(d, s, p, x, y, T) {
    const m = 16, w = FW - 2 * m, e = M.etats(p), jet = e.map((v, i) => (v.s === 'c' ? [i, 0] : v.s === 't' ? [i, 1] : null)).filter(Boolean), ph = phrase(p), en = s.en && M.anglais(p) !== p.n ? M.anglais(p) : '';
    d.rect(x + m, y + 13, w, 78, { fill: T.fond, radius: 9 }); const pr = p.x && s.avecPrix !== false ? p.x : '', pw = pr ? Math.min(78, d.textWidth(pr, 13, true)) + 12 : 0;
    const t = lbloc(d, p.n, x + m + 12, 0, w - 24 - pw, { max: 23, min: 11, lignes: 3, mesure: true }), ht = t.h + (en ? 13 : 0); lbloc(d, p.n, x + m + 12, y + 13 + (78 - ht) / 2 - 1, w - 24 - pw, { max: 23, min: 11, lignes: 3, color: T.sur });
    if (en) d.str(coupe(d, en, 9.5, w - 24 - pw), x + m + 12, y + 13 + (78 - ht) / 2 + t.h + 11, { size: 9.5, italic: true, color: T.sur }); if (pr) d.str(pr, x + m + w - 12, y + 57, { size: d.fit(pr, 78, 13, true, 7), bold: true, align: 'right', color: T.sur });
    const n = jet.length; let yy = y + 100; if (n) { const parL = n > 7 ? Math.ceil(n / 2) : n, z = n > 7 ? 28 : n > 6 ? 34 : n > 5 ? 38 : 45, pas = Math.min(w / parL, z + 7); jet.forEach(([i, tr], k) => { const l = Math.floor(k / parL), c = k % parL; jeton(d, i, x + m + c * pas, yy + l * (z + 5), z, T, tr); }); yy += (n > 7 ? 2 : 1) * (z + 5) + 2; } else yy += 10;
    let z = n > 7 ? 8.4 : 10.6; while (d.measure(ph.txt, w, { size: z, lh: 1.25 }) > y + FH - 22 - yy && z > 6.6) z -= .3; d.block(ph.txt, x + m, yy, w, { size: z, lh: 1.25, bold: true, color: T.encre });
    d.str(coupe(d, nomEnt(s), 7.4, w * .5), x + m, y + FH - 11, { size: 7.4, color: T.gris }); d.str('Une allergie ? Parlez-nous en.', x + m + w, y + FH - 11, { size: 7.4, align: 'right', color: T.gris });
  }
  /* support vierge pour le plat du jour, à cocher à la main : remplit les places libres d'une planche */
  function duJour(d, s, x, y, w, h, T, bande, en) {
    const titre = unite(s, 1) === 'plat' ? (en ? 'Today’s special' : 'Plat du jour') : en ? 'New' : 'Nouveau', nom = a => (en ? a.en : a.court);
    if (bande) { d.rect(x, y, w, 44, { fill: T.fond, radius: 9 }); lil(d, titre, x + 12, y + 28, 19, { color: T.sur }); } else lil(d, titre, x, y + 14, h < 100 ? 13 : 17, { color: T.encre });
    const x1 = bande ? x + (en ? 156 : 140) : x + (h < 100 ? 92 : 116), y1 = bande ? y + 30 : y + 14; d.line(x1, y1, x + w - (bande ? 12 : 0), y1, { color: bande ? T.sur : T.gris, lw: .7 }); const y2 = bande ? y + 54 : y + (h < 100 ? 21 : 27), hh = h - (y2 - y), li = h < 100 ? 2 : 5, co = Math.ceil(14 / li), cw = w / co, ch = Math.min(29, hh / li);
    AL.forEach((a, i) => { const xx = x + (i % co) * cw, yy = y2 + Math.floor(i / co) * ch, z = Math.min(18, ch - 5); d.check(xx, yy + (z - 8.5) / 2, 8.5, { color: T.encre }); pic(d, i, xx + 11, yy, z, T); if (li === 5) d.str(nom(a), xx + 13 + z, yy + z / 2 + 2.8, { size: d.fit(nom(a), cw - z - 15, 7.6, true, 5), bold: true, color: T.encre }); });
  }
  const tentes = (d, T, items, dessin) => { for (let i = 0; i < items.length; i += 4) { page(d, { bare: true }); traitsCoupe(d); items.slice(i, i + 4).forEach((it, k) => { const x = (k % 2) * FW, y = Math.floor(k / 2) * 2 * FH; const i0 = d.p.ops.length; dessin(it, x, y); retourne(d, i0, x + FW / 2, y + FH / 2); dessin(it, x, y + FH); reperes(d, x, y, T); }); } };
  function chevalets(d, s, T) { const ids = s.chevIds && s.chevIds.length ? s.chevIds : null, l = M.rubriques(s).flatMap(r => r.plats).filter(p => !ids || ids.includes(p.id)); if (!l.length) return; const v = Array((4 - l.length % 4) % 4).fill(null); tentes(d, T, [...l, ...v], (p, x, y) => { if (p) return face(d, s, p, x, y, T); duJour(d, s, x + 16, y + 13, FW - 32, FH - 34, T, true); d.str('Cochez ce que le plat contient. Une allergie ? Parlez-nous en.', x + 16, y + FH - 11, { size: 7.4, color: T.gris }); }); }

  /* ================= étiquettes ================= */
  function etiquette(d, s, p, x, y, w, h, T, o = {}) {
    d.rect(x, y, w, h, { stroke: '#cfc4ce', lw: .5, radius: 6 }); const pet = h < 130, m = pet ? 10 : 14, e = M.etats(p), jet = e.map((v, i) => (v.s === 'c' ? [i, 0] : v.s === 't' ? [i, 1] : null)).filter(Boolean), ph = phrase(p), pr = p.x && s.avecPrix !== false ? p.x : '', pw = pr ? Math.min(82, d.textWidth(pr, pet ? 11 : 14, true)) + 26 : 0;
    d.rect(x, y, w, pet ? 7 : 9, { fill: T.fond, radius: 3 }); const t = lbloc(d, p.n, x + m, y + (pet ? 14 : 21), w - 2 * m - pw, { max: pet ? 16 : 21, min: 9, lignes: 2, color: T.encre });
    if (pr) { const z = d.fit(pr, 82, pet ? 11 : 14, true, 7), bw = d.textWidth(pr, z, true) + 14; d.rect(x + w - m - bw, y + (pet ? 13 : 19), bw, z + 9, { fill: T.fond, radius: 5 }); d.str(pr, x + w - m - bw / 2, y + (pet ? 13 : 19) + z * .86 + 4, { size: z, bold: true, align: 'center', color: T.sur }); }
    let yy = y + (pet ? 14 : 21) + t.h + (pet ? 5 : 9); const parLigne = Math.floor((w - 2 * m + 4) / ((pet ? 17 : 27) + 4)), z = pet ? (jet.length > 9 ? 17 : jet.length > 6 ? 21 : 27) : jet.length > 12 ? 21 : jet.length > 6 ? 26 : 36;
    if (!pet && s.avecDesc !== false && p.d && jet.length <= 7) { const l = coupe(d, p.d, 8.4, w - 2 * m); d.str(l, x + m, yy + 5, { size: 8.4, color: T.gris }); yy += 14; }
    if (jet.length) { const pl = Math.floor((w - 2 * m + 4) / (z + 4)); jet.forEach(([i, tr], k) => jeton(d, i, x + m + (k % pl) * (z + 4), yy + Math.floor(k / pl) * (z + 3), z, T, tr)); yy += Math.ceil(jet.length / pl) * (z + 3) + (pet ? 2 : 5); }
    const reste = y + h - (pet ? 6 : 20) - yy; let tz = pet ? 9.6 : 11; while (d.measure(ph.txt, w - 2 * m, { size: tz, lh: 1.22, bold: true }) > reste && tz > 5.4) tz -= .2; d.block(ph.txt, x + m, yy, w - 2 * m, { size: tz, lh: 1.22, bold: true, color: T.encre });
    if (!pet && !s.sansNom) d.str(coupe(d, nomEnt(s), 7.4, w - 2 * m), x + m, y + h - 9, { size: 7.4, color: T.gris });
  }
  function etiquettes(d, s, T, o = {}) { const l = o.liste || M.rubriques(s).flatMap(r => r.plats), pet = s.etiq === 'm', w = mm(99.1), h = mm(pet ? 38.1 : 67.7), par = pet ? 14 : 8, vides = o.liste ? 0 : (par - l.length % par) % par, tout = [...l, ...Array(vides).fill(null)], x0 = (595.28 - 2 * w - mm(2.5)) / 2, y0 = (841.89 - h * (par / 2)) / 2; if (!l.length) return; for (let i = 0; i < tout.length; i += par) { page(d, { bare: true }); tout.slice(i, i + par).forEach((p, k) => { const x = x0 + (k % 2) * (w + mm(2.5)), y = y0 + Math.floor(k / 2) * h; if (p) return etiquette(d, s, p, x, y, w, h, T); d.rect(x, y, w, h, { stroke: '#cfc4ce', lw: .5, radius: 6 }); d.rect(x, y, w, pet ? 7 : 9, { fill: T.fond, radius: 3 }); duJour(d, s, x + 12, y + (pet ? 14 : 22), w - 24, h - (pet ? 22 : 34), T); }); } }

  /* ================= QR codes ================= */
  const nomPart = c => { const t = c.sections.map(x => x.t); return t.length < 4 ? t.join(', ') : t.slice(0, 2).join(', ') + '… ' + t[t.length - 1]; };
  function qr(d, s, T, plan) {
    const W = 595.28, H = 841.89, n = plan ? plan.length : 0, ok = plan && plan.every(p => p.m); page(d, { bare: true });
    d.rect(0, 0, W, H, { fill: T.fond }); lil(d, 'Une allergie ?', 44, 88, 50, { color: T.sur }); lil(d, 'Scannez notre carte.', 44, 140, 50, { color: T.sur }); const b = { h: 92 };
    d.block('Scannez avec l’appareil photo de votre téléphone. Touchez vos allergènes : chaque ligne vous dit si elle en contient.', 44, 54 + b.h + 14, W - 130, { size: 13.5, bold: true, color: T.sur });
    const top = 232, bas = H - 188; d.rect(44, top, W - 88, bas - top, { fill: '#ffffff', radius: 18 });
    if (!ok) d.block('Le QR code apparaîtra ici dès que vos plats seront validés.', 80, (top + bas) / 2 - 20, W - 160, { size: 15, bold: true, align: 'center', color: T.gris });
    else { const cols = n === 1 ? 1 : n <= 4 ? 2 : 3, li = Math.ceil(n / cols), cw = (W - 88 - 30) / cols, ch = (bas - top - 30) / li, z = Math.min(cw - 36, ch - (n > 1 ? 52 : 40), 340); plan.forEach((p, i) => { const seuls = Math.floor(i / cols) === li - 1 && n % cols ? (cols - n % cols) * cw / 2 : 0, cx = 44 + 15 + (i % cols) * cw + cw / 2 + seuls, cy = top + 15 + Math.floor(i / cols) * ch + ch / 2 - (n > 1 ? 10 : 0); F.dessine(d, p.m, cx - z / 2, cy - z / 2, z); if (n > 1) d.str(coupe(d, nomPart(p.carte), 11, cw - 14, true), cx, cy + z / 2 + 25, { size: 11, bold: true, align: 'center', color: T.encre }); }); }
    d.str('Scan for allergens in English', 44, H - 152, { size: 13, bold: true, color: T.sur }); d.block('Pas de téléphone ? Notre tableau papier est à votre disposition, sans avoir à le demander. Et dans tous les cas, dites votre allergie avant de commander.', 44, H - 140, W - 88, { size: 12, color: T.sur, lh: 1.35 });
    d.str(coupe(d, nomEnt(s), 11, W - 240, true), 44, H - 44, { size: 11, bold: true, color: T.sur }); d.str('Mise à jour du ' + dateMaj(s), W - 44, H - 44, { size: 10, align: 'right', color: T.sur });
    if (!ok) return; const its = n === 1 ? [0, 0, 0, 0] : n === 2 ? [-1, -1, -1, -1] : Array.from({ length: Math.ceil(n / 4) * 4 }, (_, i) => i % n);
    tentes(d, T, its, (k, x, y) => { const m = 14; d.rect(x + m, y + 11, FW - 2 * m, FH - 26, { fill: T.fond, radius: 10 }); const paire = k === -1, z = paire ? 104 : 140; (paire ? [0, 1] : [k]).forEach((q, i) => { const xx = paire ? x + m + 20 + i * (z + 22) : x + FW - m - 12 - z, yy = paire ? y + 50 : y + 11 + (FH - 26 - z) / 2; d.rect(xx - 8, yy - 8, z + 16, z + (paire ? 28 : 16), { fill: '#ffffff', radius: 7 }); F.dessine(d, plan[q].m, xx, yy, z); if (paire) d.str(coupe(d, nomPart(plan[q].carte), 8.5, z + 8, true), xx + z / 2, yy + z + 13, { size: 8.5, bold: true, align: 'center', color: T.encre }); });
      if (paire) { lil(d, 'Une allergie ? Scannez.', x + m + 12, y + 33, 17, { color: T.sur }); } else { const wt = FW - 2 * m - z - 42; const t = lbloc(d, 'Une allergie ? Scannez.', x + m + 12, y + 24, wt, { max: 21, min: 14, lignes: 4, color: T.sur }); let yy = y + 24 + t.h + 11; yy += d.block(n > 1 ? nomPart(plan[k].carte) + '.' : 'Vous verrez les allergènes de chaque plat.', x + m + 12, yy, wt, { size: 8.8, bold: true, color: T.sur, lh: 1.25 }) + 5; d.block('Aussi sur papier, au comptoir.', x + m + 12, yy, wt, { size: 8.4, color: T.sur, lh: 1.25 }); d.str('In English too', x + m + 12, y + FH - 25, { size: 8.4, italic: true, color: T.sur }); }
      d.str(coupe(d, nomEnt(s), 7.4, 190), x + m + 2, y + FH - 6, { size: 7.4, color: T.gris }); });
  }

  /* ================= fiches internes ================= */
  function cuisine(d, s, T) {
    page(d, { land: true }); d.h1('Fiche cuisine'); d.text(`Document interne. Pour chaque ${unite(s, 1)} : ce qu’il y a dedans, ce qui a été déclaré, et ce qui peut passer de l’un à l’autre pendant le travail.`, { after: 9 });
    const rub = M.rubriques(s);
    /* un allergène tranché « oui » se rattache aux ingrédients qui pouvaient l'apporter */
    const code = (p, e) => (p.ing || []).map(n => { const k = e.map((x, i) => (x.s === 'c' && x.de.some(y => y.nom === n && (y.sur || !x.de.some(z => z.sur))) ? AL[i].court.toLowerCase() : null)).filter(Boolean); return n + (k.length ? ` (${k.join(', ')})` : ''); }).join(', ') || 'Ingrédients non détaillés';
    if (!rub.length) d.text(`Ajoutez vos ${unite(s)} pour remplir cette fiche.`, { color: T.gris });
    const cols = [{ w: 1.35, label: maj1(unite(s, 1)), bold: true }, { w: 2.75, label: 'Ingrédients et allergènes qu’ils apportent' }, { w: 1.4, label: 'Contient' }, { w: 1.1, label: 'Traces annoncées' }, { w: 1.7, label: 'Vigilance en cuisine' }, { w: .72, label: 'Vérifié' }], tw = cols.reduce((a, c) => a + c.w, 0), z = 8.4, lh = 1.32 * z, HL = lh + 10;
    const ht = r => Math.max(...r.map((c, i) => Math.round(d.measure(c.text === undefined ? c : c.text, cols[i].w / tw * d.W - 12, { size: z, bold: cols[i].bold || c.bold }) / (1.4 * z)))) * lh + 10;
    let lot = [], yy = d.y + HL; const vide = () => { if (lot.length) d.table({ size: z, py: 5, cols, rows: lot }); lot = []; }, titre = (r, suite) => [{ text: r.t + (suite ? ' (suite)' : ''), span: 6, bold: true, fill: T.doux }];
    rub.forEach(r => r.plats.forEach((p, k) => { const e = M.etats(p), v = M.partagesDe(p, s.partages), t = M.liste(p, 't'), c = M.liste(p, 'c'); const l = [p.n, code(p, e), { text: c.length ? maj1(c.join(', ')) : 'Rien de déclaré', bold: c.length > 0 }, t.length ? maj1(t.join(', ')) : 'Aucune', [...v.map(x => x.court + '.'), p.note].filter(Boolean).join(' ') || 'Matériel propre', p.ok ? (p.le ? p.le.split('-').reverse().slice(0, 2).join('/') + '/' + p.le.slice(2, 4) : 'Oui') : { text: 'À faire', color: '#c22f1c', bold: true }], h = ht(l);
      if (yy + h + (k ? 0 : HL) > d.bottom && lot.length) { vide(); page(d, { land: true }); yy = d.y + HL; if (k) { lot.push(titre(r, true)); yy += HL; } } if (!k) { lot.push(titre(r)); yy += HL; } lot.push(l); yy += h; })); vide();
    if (rub.length && d.bottom - d.y > 130) { d.h2('Notes de cuisine', { color: T.encre }); for (d.y += 16; d.y < d.bottom - 4; d.y += 23) d.line(d.m.l, d.y, d.m.l + d.W, d.y, { color: T.ligne, lw: .7 }); }
    /* étiquettes à contrôler */
    page(d); d.h1('Étiquettes à contrôler'); d.text('Un même ingrédient change d’allergènes d’une marque à l’autre. Contrôlez l’étiquette ou la fiche technique de chaque ligne, notez la marque, recommencez quand le fournisseur change.', { after: 9 });
    const tous = new Map(); (s.plats || []).forEach(p => (p.ing || []).forEach(n => (tous.get(n) || tous.set(n, []).get(n)).push(p.n))); const l = [...tous].map(([n, pl]) => ({ n, pl, f: M.fiche(n) })), quoi = o => Object.keys(o).map(i => (M.detail(+i, o[i]) ? M.detail(+i, o[i]).replace(/, /g, ' ou ') : AL[i].court.toLowerCase())).join(', '), av = l.filter(x => Object.keys(x.f.c).length || Object.keys(x.f.v).length).sort((a, b) => b.pl.length - a.pl.length || a.n.localeCompare(b.n, 'fr')), sa = l.filter(x => !av.includes(x));
    const fin = sa.map(x => x.n).sort((a, b) => a.localeCompare(b, 'fr')).join(', ') + '. Un coup d’œil à l’étiquette reste utile s’ils sont préparés, assaisonnés, en conserve ou surgelés.', lig = av.map(x => [x.n, x.pl.length, maj1(quoi(x.f.c)) || '', maj1(quoi(x.f.v)) || '', '', '']);
    if (sa.length) d.callout('Ingrédients sans allergène attendu', fin);
    /* lignes libres jusqu'au bas de la page, pour les produits du moment */
    const lc = [1.5, .78, 1.2, 1.5, 1.7, .7], hr = r => Math.max(...r.slice(0, 4).map((c, i) => Math.round(d.measure(c, lc[i] / 7.38 * d.W - 12, { size: 8.4, bold: !i }) / 11.76))) * 11.09 + 10; let ye = d.y + 33; lig.forEach(r => { const h = hr(r); if (ye + h > d.bottom) ye = d.m.t + 33; ye += h; }); const libres = Math.floor((d.bottom - ye) / 21.1); if (av.length && libres > 1) for (let k = 0; k < libres; k++) lig.push(['', '', '', '', '', '']);
    if (av.length) d.table({ size: 8.4, py: 5, minH: 21, zebra: true, cols: [{ w: 1.5, label: 'Ingrédient', bold: true }, { w: .78, label: maj1(unite(s)), align: 'center' }, { w: 1.2, label: 'Présent d’office' }, { w: 1.5, label: 'À chercher sur l’étiquette' }, { w: 1.7, label: 'Marque, fournisseur' }, { w: .7, label: 'Vu le' }], rows: lig });
  }
  function procedure(d, s, T) {
    const resp = s.resp || 'la personne référente', X = d.m.l; page(d); d.h1('Un client annonce une allergie');
    d.text(`À lire par toute l’équipe avant le service, extras compris. Référent : ${s.resp || 'à désigner'}${s.tel ? ', ' + s.tel : ''}.`, { after: 10 });
    const mc = s.metier, vente = !s.vente.includes('place'); const et = [
      [vente ? 'À la vente' : 'À la prise de commande', 'Écoutez', 'Faites préciser l’allergène, pas « est-ce grave ». Prenez toute allergie au sérieux. Notez-la sur un bon « allergie », jamais de tête.'],
      [vente ? 'À la vente' : 'En salle', 'Montrez l’écrit', 'Ouvrez le tableau des allergènes avec le client, sans attendre qu’il le demande. S’il hésite entre deux plats, écartez celui qui porte la mention « traces ».'],
      ['Avec la cuisine', 'Vérifiez', `Portez le bon à ${resp}. On relit l’étiquette des ingrédients du jour : la marque livrée a peut-être changé.`],
      ['En cuisine', 'Isolez', 'Mains lavées, plan de travail et planche nettoyés, ustensiles et récipients propres, cuisson à part. On prépare ce plat en premier, pas entre deux.'],
      [vente ? 'À la remise' : 'Au passe', 'Remettez en main propre', vente ? 'Emballez à part, écrivez le nom du client et l’allergie sur l’emballage, dites ce que vous remettez.' : 'Le plat part seul, avec son bon. Celui qui sert annonce à la bonne personne : « voici votre plat, préparé sans… », puis retire le bon.'],
      ['Si un doute reste', 'Dites non', '« Je ne peux pas vous le garantir, je vous propose autre chose. » Un client déçu vaut toujours mieux qu’un client en danger.']];
    et.forEach(([ou, t, tx], i) => { const w = d.W - 120, h = Math.max(66, d.measure(tx, w, { size: 11, lh: 1.34 }) + 40); d.ensure(h + 6); d.rect(X, d.y, d.W, h, { fill: i === 5 ? T.fond : T.doux, radius: 7 }); const c = i === 5 ? T.sur : T.encre; lil(d, String(i + 1), X + 22, d.y + h / 2 + 11, 32, { color: c, align: 'center' }); d.block(ou, X + 40, d.y + h / 2 - d.measure(ou, 62, { size: 8.4 }) / 2, 62, { size: 8.4, color: i === 5 ? T.sur : T.gris }); lil(d, t, X + 108, d.y + 25, 16, { color: c }); d.block(tx, X + 108, d.y + 31, w, { size: 11, lh: 1.34, color: c }); d.y += h + 7; });
    d.gap(6); const cw = (d.W - 14) / 2, dit = ['« Quel allergène exactement ? »', '« Je vérifie en cuisine et je reviens. »', '« Voici notre tableau, regardons ensemble. »'], pas = ['« Il n’y en a pas, je crois. »', '« Vous pouvez l’enlever sur le bord. »', '« Un petit peu, ça ne fait rien. »']; const hb = 92; d.ensure(hb + 8); [[dit, 'On dit', X], [pas, 'On ne dit jamais', X + cw + 14]].forEach(([l, t, x], k) => { d.rect(x, d.y, cw, hb, { stroke: k ? '#c22f1c' : T.encre, lw: 1.3, radius: 7 }); lil(d, t, x + 12, d.y + 23, 15, { color: k ? '#c22f1c' : T.encre }); l.forEach((q, i) => d.str(q, x + 12, d.y + 43 + i * 17, { size: 10.6, color: T.encre })); }); d.y += hb + 12;
    /* page 2 */
    page(d); d.h1('Réaction allergique : agir tout de suite');
    d.rect(X, d.y, d.W, 74, { fill: '#c22f1c', radius: 9 }); lil(d, 'Appelez le 15 ou le 112', X + 18, d.y + 33, 25, { color: '#ffffff' }); d.str('Dites « suspicion de réaction allergique grave », l’adresse, et ne raccrochez pas en premier.', X + 18, d.y + 55, { size: 10.4, bold: true, color: '#ffffff' }); d.y += 86;
    d.h3('Les signes qui doivent alerter', { size: 12.5 }); d.list(['Gêne pour respirer, sifflement, voix qui change, gorge serrée', 'Visage, lèvres ou langue qui gonflent, plaques rouges, démangeaisons', 'Vomissements, douleurs au ventre, malaise, vertige, perte de connaissance'], { size: 11 });
    d.h3('En attendant les secours', { size: 12.5 }); d.list(['Demandez à la personne si elle a un stylo d’adrénaline : elle doit l’utiliser sans attendre. Aidez-la à le sortir et suivez la notice écrite dessus.', 'Ne la laissez jamais seule. Suivez ce que dit le SAMU au téléphone.', 'Mettez de côté le plat, l’emballage et l’étiquette : les soignants demanderont ce qui a été mangé.'], { size: 11 });
    const adr = [nomEnt(s), s.ent && s.ent.adresse, [s.ent && s.ent.cp, s.ent && s.ent.ville].filter(Boolean).join(' ')].filter(Boolean), complet = s.ent && s.ent.adresse && s.ent.ville; const ha = 60; d.ensure(ha + 6); d.rect(X, d.y, d.W, ha, { stroke: T.encre, lw: 1.3, radius: 7 }); d.str('L’adresse à donner au téléphone', X + 12, d.y + 17, { size: 9, bold: true, color: T.gris }); if (complet) { d.block(adr.join(', '), X + 12, d.y + 23, d.W - 24, { size: 12.5, bold: true, lh: 1.25, color: T.encre }); } else { d.line(X + 12, d.y + 44, X + d.W - 12, d.y + 44, { color: T.encre, lw: .7 }); } d.y += ha + 12;
    const pa = D.PARTAGES.filter(p => (s.partages || []).includes(p.v)); d.h3('Nos points de vigilance', { size: 12.5 }); if (pa.length) d.table({ size: 10, py: 7, cols: [{ w: 1.1, label: 'Ce que nous partageons', bold: true }, { w: 1, label: 'Ce qui peut passer' }, { w: 1.9, label: 'Pour une commande « allergie »' }], rows: pa.map(p => [p.court, [...p.al].map(k => AL[D.ORDER.indexOf(k)].court.toLowerCase()).join(', '), p.conseil]) }); else d.text('Aucun matériel partagé déclaré. Gardez quand même le réflexe : mains, planche, couteau et poêle propres pour chaque commande « allergie ».', { size: 9.6 });
    d.text('Signes et conduite à tenir : fiche mémo « anaphylaxie » de la Haute Autorité de santé. Matériel passé d’un allergène à l’autre : nettoyé et contrôlé à l’œil avant de resservir (règlement (UE) 2021/382).', { size: 8.4, color: T.gris });
    /* bons à découper */
    page(d, { bare: true }); const bw = 595.28 / 2, bh = 841.89 / 2; d.line(bw, 0, bw, 841.89, { color: '#b5a9b4', lw: .5 }); d.line(0, bh, 595.28, bh, { color: '#b5a9b4', lw: .5 });
    const verif = ['Étiquettes du jour relues', 'Mains, plan et planche lavés', 'Ustensiles et poêle propres', ...pa.slice(0, 2).map(p => ({ friteuse: 'Pas de friteuse commune', farine: 'Préparé loin de la farine', grill: 'Plaque nettoyée ou poêle à part', eau: 'Eau de cuisson neuve', cuillere: 'Cuillère propre, bac neuf', toaster: 'Pain chauffé à part' }[p.v]))];
    for (let k = 0; k < 4; k++) { const x = (k % 2) * bw + 20, y = Math.floor(k / 2) * bh + 20, w = bw - 40; d.rect(x, y, w, 36, { fill: T.fond, radius: 7 }); lil(d, 'Commande allergie', x + 12, y + 25, 19, { color: T.sur }); [[vente ? 'Client' : 'Table', 0, .5], ['Heure', .52, .48]].forEach(([t, a, b]) => { d.str(t, x + a * w, y + 56, { size: 9, bold: true }); d.line(x + a * w + 36, y + 57, x + (a + b) * w - 4, y + 57, { color: T.gris, lw: .6 }); }); d.str('Le client évite', x, y + 76, { size: 9, bold: true });
      AL.forEach((a, i) => { const xx = x + (i % 2) * w / 2, yy = y + 83 + Math.floor(i / 2) * 17; d.check(xx, yy, 10, { color: T.encre }); pic(d, i, xx + 15, yy - 2.5, 14, T); d.str(a.court, xx + 33, yy + 8.4, { size: 9 }); }); let yy = y + 83 + 7 * 17 + 13; ['Plat choisi', 'À changer'].forEach((t, i) => { d.str(t, x, yy + i * 21, { size: 9, bold: true }); d.line(x + 56, yy + 1 + i * 21, x + w, yy + 1 + i * 21, { color: T.gris, lw: .6 }); }); yy += 42; d.str('La cuisine coche avant d’envoyer', x, yy, { size: 9, bold: true }); verif.forEach((t, i) => { d.check(x, yy + 7 + i * 15, 9.5, { color: T.encre }); d.str(t, x + 15, yy + 15 + i * 15, { size: 9 }); }); d.str('Signé', x, y + bh - 48, { size: 9, bold: true }); d.line(x + 36, y + bh - 47, x + w, y + bh - 47, { color: T.gris, lw: .6 }); }
  }
  function suivi(d, s, T) {
    page(d); d.h1('Suivi des changements'); d.text('Ce registre montre que votre information est tenue à jour. Gardez-le avec les fiches techniques de vos fournisseurs. Une ligne par changement de recette, de marque ou de carte.', { after: 9 }); const vide = n => Array.from({ length: n }, () => ['', '', '', '']);
    d.table({ size: 9, minH: 21, py: 6, grid: true, cols: [{ w: .8, label: 'Date' }, { w: 2.5, label: 'Ce qui a changé' }, { w: 1.2, label: 'Tableau refait par' }, { w: .9, label: 'Signature' }], rows: [[dateMaj(s), `Première version : ${M.bilan(s).total} ${unite(s, M.bilan(s).total)} passé${M.bilan(s).total > 1 ? 's' : ''} en revue`, s.resp || '', ''], ...vide(9)] });
    d.h2('Équipe informée', { color: T.encre }); d.text('Chaque personne qui sert ou cuisine signe après avoir lu la procédure « un client annonce une allergie ».', { after: 7 }); d.table({ size: 9, minH: 21, py: 6, grid: true, cols: [{ w: 1.6, label: 'Nom' }, { w: 1.3, label: 'Poste' }, { w: .9, label: 'Date' }, { w: 1.2, label: 'Signature' }], rows: [[s.resp || '', s.resp ? 'Référent allergènes' : '', '', ''], ...vide(8)] });
    if (s.metier === 'c') { page(d); d.h1('Déclaration d’un convive'); d.text('En restauration collective, un convive peut signaler à l’avance les ingrédients qu’il ne doit pas consommer. Gardez cette feuille trois ans après le dernier repas servi (code de la consommation, article R412-15).', { after: 12 }); ['Nom et prénom du convive', 'Service, classe ou entreprise', 'Personne à prévenir, téléphone'].forEach(t => { d.str(t, d.m.l, d.y + 10, { size: 10, bold: true }); d.line(d.m.l + 190, d.y + 11, d.m.l + d.W, d.y + 11, { color: T.gris, lw: .6 }); d.y += 27; }); d.gap(6); d.h3('Je ne dois pas consommer'); const y = d.y; AL.forEach((a, i) => { const x = d.m.l + (i % 2) * d.W / 2, yy = y + Math.floor(i / 2) * 25; d.check(x, yy + 4, 12, { color: T.encre }); pic(d, i, x + 20, yy, 20, T); d.str(a.court, x + 47, yy + 14, { size: 11 }); }); d.y = y + 7 * 25 + 14; d.str('Autre ingrédient', d.m.l, d.y + 8, { size: 10, bold: true }); d.line(d.m.l + 95, d.y + 9, d.m.l + d.W, d.y + 9, { color: T.gris, lw: .6 }); d.y += 32; d.text('Un projet d’accueil individualisé (enfant) ou un avis médical existe : joignez-le.', { after: 14 }); d.signatures([{ title: 'Le convive ou son représentant', sub: 'Date et signature' }, { title: 'L’établissement', sub: 'Date et signature' }], 90); }
  }

  /* ================= assemblage ================= */
  const LISTE = [
    { k: 'tableau', nom: 'Tableau des allergènes', desc: 'Plats en lignes, 14 allergènes en colonnes, format paysage.' },
    { k: 'carte', nom: 'Carte à pictogrammes', desc: 'À glisser dans la carte. Version anglaise en option.' },
    { k: 'chevalets', nom: 'Chevalets de plats', desc: 'Quatre par page, à couper et plier. Pour buffet et vitrine.' },
    { k: 'etiquettes', nom: 'Étiquettes de vitrine', desc: 'Huit ou quatorze par page, prix compris.' },
    { k: 'qr', nom: 'Affiche et chevalets QR code', desc: 'La carte sur le téléphone du client, en français et en anglais.' },
    { k: 'cuisine', nom: 'Fiche cuisine', desc: 'Recettes, vigilance et liste des étiquettes à contrôler.' },
    { k: 'procedure', nom: 'Procédure et bons « allergie »', desc: 'Du premier mot du client à l’appel au 15.' },
    { k: 'suivi', nom: 'Suivi des changements', desc: 'La trace de vos mises à jour, signée par l’équipe.' }];
  const TITRES = { tableau: 'Tableau des allergènes', carte: 'Carte à pictogrammes', chevalets: 'Chevalets de plats', etiquettes: 'Étiquettes de vitrine', qr: 'Affiche et chevalets QR code' };
  const fabrique = (s0, o = {}) => {
    const s = Object.assign({ ent: {}, vente: [], partages: [], plats: [] }, s0); s.vente = s.vente || []; const T = THEMES[s.theme] || THEMES.citron, docs = LISTE.map(x => x.k).filter(k => (o.docs || (s.docs && s.docs.length ? s.docs : LISTE.map(x => x.k))).includes(k));
    const d = new Doc({ title: (o.titre || 'Allergènes') + ' - ' + nomEnt(s), author: nomEnt(s), subject: 'Information sur les allergènes', watermark: o.mark, margin: { t: 50, r: 44, b: 56, l: 44 }, theme: { ink: T.encre, muted: T.gris, accent: T.encre, soft: T.doux, line: T.ligne, onAccent: '#ffffff' },
      h1: (doc, t) => { const z = lbloc(doc, t, doc.m.l, doc.y, doc.W, { max: 25, min: 16, lignes: 2, color: T.encre }); doc.y += z.h + 8; doc.rect(doc.m.l, doc.y, doc.W, 3, { fill: T.fond }); doc.y += 15; },
      footer: (doc, p, n, tot) => { doc.str(coupe(doc, nomEnt(s), 8, p.w * .5), doc.m.l, p.h - 26, { size: 8, color: T.gris }); doc.str(`Mise à jour du ${dateMaj(s)}, page ${n} / ${tot}`, p.w - doc.m.r, p.h - 26, { size: 8, align: 'right', color: T.gris }); } });
    d.reperes = {}; const pose = (k, f) => { const n = d._ouvert ? d.pages.length : 0; f(); if (TITRES[k] && d.pages.length > n) d.outline.push({ s: TITRES[k], lvl: 1, page: n, y: 20 }); d.reperes[k] = n; };
    if (o.couverture) { couverture(d, s, T); emploi(d, s, T, o.liste || docs); }
    const FN = { tableau: () => tableau(d, s, T), carte: () => { carte(d, s, T, false); if (s.en) carte(d, s, T, true); }, chevalets: () => chevalets(d, s, T), etiquettes: () => etiquettes(d, s, T), qr: () => qr(d, s, T, o.plan), cuisine: () => cuisine(d, s, T), procedure: () => procedure(d, s, T), suivi: () => suivi(d, s, T) };
    docs.forEach(k => pose(k, FN[k])); if (!d._ouvert) page(d);
    d.outline.sort((a, b) => a.page - b.page); return d;
  };
  /* une seule étiquette, ou une planche de la même (outil gratuit) */
  const etiquetteSeule = (s, p, n = 1, mark) => { const T = THEMES[s.theme] || THEMES.citron; const d = new Doc({ title: 'Étiquette ' + p.n, author: nomEnt(s), watermark: mark, theme: { ink: T.encre, muted: T.gris, accent: T.encre, soft: T.doux, line: T.ligne } }); etiquettes(d, s, T, { liste: Array.from({ length: n }, () => p) }); return d; };
  /* tableau vierge à remplir au stylo (guide gratuit) */
  const vierge = () => { const T = THEMES.citron, d = new Doc({ title: 'Tableau des allergènes à remplir', author: 'Carte Allergènes', theme: { ink: T.encre, muted: T.gris, accent: T.encre, soft: T.doux, line: T.ligne } }); page(d, { land: true, bare: true }); const X = 26, W = 789.89, CW = 39.6, NW = W - CW * 14; d.rect(0, 0, d.p.w, 62, { fill: T.fond }); lil(d, 'Tableau des allergènes', X, 39, 24, { color: T.sur }); d.str('Établissement', 420, 28, { size: 10, bold: true }); d.line(496, 29, 815, 29, { color: T.encre }); d.str('Mis à jour le', 420, 49, { size: 10, bold: true }); d.line(496, 50, 815, 50, { color: T.encre }); let y = 70; AL.forEach((a, i) => { const x = X + NW + i * CW; if (i % 2 === 0) d.rect(x, y, CW, 50 + 17 * 23.4, { fill: T.doux }); pic(d, i, x + (CW - 27) / 2, y + 3, 27, T); const m = i === 7 ? ['Fruits', 'à coque'] : [a.court]; m.forEach((t, k) => d.str(t, x + CW / 2, y + (m.length > 1 ? 37.5 + k * 7.6 : 42), { size: d.fit(t, CW - 1.5, 7.4, true, 6), bold: true, align: 'center' })); }); d.str('Nos plats', X + 4, y + 42, { size: 9.5, bold: true, color: T.gris }); y += 50; for (let i = 0; i <= 17; i++) d.line(X, y + i * 23.4, X + W, y + i * 23.4, { color: i ? T.ligne : T.encre, lw: i ? .7 : 1.2 }); for (let i = 0; i <= 14; i++) d.line(X + NW + i * CW, 70, X + NW + i * CW, y + 17 * 23.4, { color: T.ligne, lw: .5 }); d.str('X = contient      T = traces possibles      Précisez la céréale (blé, seigle…) et le fruit à coque (amande, noix…) à côté du nom du plat.', X, 546, { size: 9, bold: true }); d.str('Vous avez une allergie ? Dites-le nous avant de commander, même pour un plat habituel.', X, 562, { size: 9.5 }); return d; };
  root.DOCS = { fabrique, LISTE, THEMES, etiquetteSeule, vierge, lil, lw, pic, jeton, OU };
})(window);
