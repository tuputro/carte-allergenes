/* pictos.js — les 14 pictogrammes d'allergènes, dessinés pour Carte Allergènes sur une grille de 64.
   Chaque dessin = des aplats décalés (f) puis un trait d'encre (l) et des pleins d'encre (s).
   Le même tracé sert à l'écran (SVG) et dans les PDF (courbes vectorielles). Ordre = annexe II du règlement (UE) 1169/2011. */
(function (root) {
  'use strict';
  const n = v => Math.round(v * 100) / 100;
  /* grain ou pétale : base (x,y), longueur, demi-largeur, angle en degrés (0 = vers le haut) */
  const petal = (x, y, L, W, a = 0) => { const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), p = (u, v) => `${n(x + u * c - v * s)} ${n(y + u * s + v * c)}`; return `M${p(0, 0)}C${p(W, -L * .3)} ${p(W, -L * .75)} ${p(0, -L)}C${p(-W, -L * .75)} ${p(-W, -L * .3)} ${p(0, 0)}Z`; };
  const oval = (x, y, a, b = a, rot = 0) => { const k = .5523, r = rot * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), p = (u, v) => `${n(x + u * c - v * s)} ${n(y + u * s + v * c)}`; return `M${p(a, 0)}C${p(a, b * k)} ${p(a * k, b)} ${p(0, b)}C${p(-a * k, b)} ${p(-a, b * k)} ${p(-a, 0)}C${p(-a, -b * k)} ${p(-a * k, -b)} ${p(0, -b)}C${p(a * k, -b)} ${p(a, -b * k)} ${p(a, 0)}Z`; };
  /* coquille : éventail de n côtes autour de (32,54) */
  const fan = (() => { const cx = 32, cy = 53, R = 40, a0 = -158, a1 = -22, N = 5, st = (a1 - a0) / N, pt = (a, r) => [n(cx + r * Math.cos(a * Math.PI / 180)), n(cy + r * Math.sin(a * Math.PI / 180))]; let d = `M27 53L${pt(a0, R * .74)}`; const ribs = [], fills = []; for (let i = 0; i < N; i++) { const A = a0 + i * st, B = A + st, rr = i === 0 || i === N - 1 ? .74 : .92, e = i === N - 1 ? .74 : i === N - 2 ? .9 : .92, m = pt(A + st / 2, R * (i === 2 ? 1.28 : i === 1 || i === 3 ? 1.22 : 1.02)); d += `Q${m} ${pt(B, R * e)}`; if (i < N - 1) ribs.push(`M${pt(B, R * e)}L${pt(B, R * .2)}`); if (i % 2) fills.push(`M${pt(A, 7)}L${pt(A, R * .9)}Q${m} ${pt(B, R * .9)}L${pt(B, 7)}Z`); } return { d: d + 'L37 53Z', ribs, fills }; })();
  const G = [32, 32];
  const L = [
    { // gluten : épi de blé
      f: [[4, petal(32, 22, 17, 8)], ...[[28, 17], [38, 17], [48, 16]].flatMap(([y, l]) => [[4, petal(32, y + 5, l, 7.5, 46)], [4, petal(32, y + 5, l, 7.5, -46)]])],
      l: ['M32 60V24', petal(32, 22, 17, 8), ...[[28, 17], [38, 17], [48, 16]].flatMap(([y, l]) => [petal(32, y + 5, l, 7.5, 46), petal(32, y + 5, l, 7.5, -46)])] },
    { // crustacés : crabe
      f: [[3, 'M13 40C13 29 51 29 51 40C51 49 43 54 32 54C21 54 13 49 13 40Z'], [3, 'M17 21C17 27 12 30 8 28C2 25 2 14 9 10L11 18L17 14C18 16 17.500 18 17 21Z'], [3, 'M47 21C47 27 52 30 56 28C62 25 62 14 55 10L53 18L47 14C46 16 46.500 18 47 21Z']],
      l: ['M13 40C13 29 51 29 51 40C51 49 43 54 32 54C21 54 13 49 13 40Z', 'M17 21C17 27 12 30 8 28C2 25 2 14 9 10L11 18L17 14C18 16 17.500 18 17 21Z', 'M47 21C47 27 52 30 56 28C62 25 62 14 55 10L53 18L47 14C46 16 46.500 18 47 21Z', 'M10 29C10 32 12 34 15 35', 'M54 29C54 32 52 34 49 35', 'M27 31V25', 'M37 31V25', 'M14 45L6 48', 'M18 50L11 56', 'M50 45L58 48', 'M46 50L53 56', 'M27 45C30 47 34 47 37 45'],
      s: [oval(27, 23, 3), oval(37, 23, 3)] },
    { // œufs : œuf à la coque dans son coquetier
      f: [[4, 'M22 25C24 15 28 9 32 9C36 9 40 15 42 25L37 21L32 26L27 21Z'], [3, 'M15 38H49C49 47 43 52 36 52H28C21 52 15 47 15 38Z']],
      l: ['M19.500 38C19.500 33 20.500 29 22 25L27 20L32 26L37 20L42 25C43.500 29 44.500 33 44.500 38', 'M23.500 21C25 13 28.500 9 32 9C35.500 9 39 13 40.500 21', 'M15 38H49C49 47 43 52 36 52H28C21 52 15 47 15 38Z', 'M32 52V58', 'M22 59H42'] },
    { // poissons
      f: [[4, 'M6 33C13 19 34 15 46 31C35 48 15 48 6 33Z'], [3, 'M45 32L58 19C55 28 55 36 58 45Z'], [3, 'M22 20C26 11 34 11 39 13C37 17 36 20 37 23Z']],
      l: ['M6 33C13 19 34 15 46 32C35 49 15 47 6 33Z', 'M46 32L58 19C55 28 55 36 58 45Z', 'M21 20.500C25 11 34 10 39 13C37 17 36 20 37 23', 'M25 25C28.500 30 28.500 36 25 41', 'M33 29C35 31 35 34 33 36', 'M39 30C40 31.500 40 33 39 34.500'],
      s: [oval(16, 30, 2.6)] },
    { // arachides : cacahuète et sa graine
      f: [[4, 'M40 4C51 3 58 12 55 22C53 29 46 31 44 37C42 43 41 52 32 56C20 61 8 53 8 41C8 31 17 29 21 25C26 20 26 5 40 4Z'], [3, oval(51, 50, 6, 8.500, -38)]],
      l: ['M40 4C51 3 58 12 55 22C53 29 45 30 43 36C41 42 41 51 32 55C20 60 8 52 8 41C8 31 18 30 22 25C27 19 26 5 40 4Z', oval(51, 50, 6, 8.500, -38), 'M37 11L40 14', 'M46 10L48 13', 'M34 19L37 22', 'M43 20L46 23', 'M24 33L27 36', 'M34 32L37 35', 'M16 40L19 43', 'M27 43L30 46', 'M19 49L21 51'] },
    { // soja : gousse ouverte
      f: [[4, 'M9 53C22 60 54 44 56 12C48 14 45 20 38 23C31 26 29 33 22 36C14 39 9 45 9 53Z'], [3, oval(21, 45, 6)], [3, oval(34, 37, 6.500)], [3, oval(45, 26, 5.500)]],
      l: ['M9 53C22 60 54 44 56 12C48 14 45 20 38 23C31 26 29 33 22 36C14 39 9 45 9 53Z', oval(20.500, 45, 6), oval(33.500, 36.500, 6.500), oval(45, 25.500, 5.500), 'M56 12C56 9 57 7 59 5', 'M9 53L5 57', 'M21 28L18 24', 'M31 20L28 16', 'M42 12L40 8'] },
    { // lait : bouteille aux taches de vache
      f: [[3, 'M25 6H39V14H25Z'], [4, 'M37 14C38 22 46 25 46 33V55C46 57 45 58 43 58H36C40 50 40 36 37 14Z']],
      l: ['M25 6H39V14C39 21 46 24 46 32V54C46 57 45 59 42 59H22C19 59 18 57 18 54V32C18 24 25 21 25 14Z', 'M25 14H39'],
      s: ['M18 34C23 32 27 35 25 39C24 42 21 43 18 42Z', 'M46 46C41 44 36 46 37 51C38 55 42 54 46 55Z', 'M30 27C33 25 37 27 36 30C35 33 29 32 30 27Z'] },
    { // fruits à coque : cerneau de noix et amande
      f: [[4, oval(25, 34, 20, 22)], [3, 'M22 20C16 18 11 23 13 28C8 31 9 38 13 40C12 47 18 51 22 48Z'], [3, 'M28 20C34 18 39 23 37 28C42 31 41 38 37 40C38 47 32 51 28 48Z'], [4, petal(51, 59, 26, 10, -6)]],
      l: ['M38 51C34 54.500 30 56 25 56C14 56 5 46 5 34C5 22 14 12 25 12C36 12 45 21 45 33', 'M22 20C16 18 11 23 13 28C8 31 9 38 13 40C12 47 18 51 22 48Z', 'M28 20C34 18 39 23 37 28C42 31 41 38 37 40', 'M28 20V48C30 49.500 33 49.500 35 48', 'M17 29C19 31 19 34 17 37', 'M33 27C31 29 31 32 33 34', petal(51, 60, 27, 10, -6), 'M48.500 43C48 47 48.500 51 49.500 53'] },
    { // céleri : botte de branches, feuilles en pointes et lien
      f: [[4, petal(16, 27, 17, 7, -8)], [4, petal(16, 27, 13, 6, -62)], [4, petal(32, 21, 17, 7.500, 0)], [4, petal(32, 21, 13, 6, 55)], [4, petal(32, 21, 13, 6, -55)], [4, petal(48, 27, 17, 7, 8)], [4, petal(48, 27, 13, 6, 62)], [3, 'M20 42H44L43 49H21Z']],
      l: ['M20 60C21 48 18 37 16 27', 'M27 60C27 48 25 38 22 31', 'M37 60C37 48 39 38 42 31', 'M44 60C43 48 46 37 48 27', 'M32 21V41', 'M20 60H44', 'M20.500 42H43.500', 'M21 49H43', petal(16, 27, 17, 7, -8), petal(16, 27, 13, 6, -62), petal(32, 21, 17, 7.500, 0), petal(32, 21, 13, 6, 55), petal(32, 21, 13, 6, -55), petal(48, 27, 17, 7, 8), petal(48, 27, 13, 6, 62)] },
    { // moutarde : pot en grès, coulure et spatule
      f: [[3, 'M15 27H49V51C49 56 46 59 41 59H23C18 59 15 56 15 51Z'], [4, 'M12 18H52V27H44V36C44 41 37 41 37 36V32C37 29 31 29 31 32V42C31 47 23 47 23 42V27H12Z']],
      l: ['M15 27V51C15 56 18 59 23 59H41C46 59 49 56 49 51V27', 'M12 18H52V27H44V36C44 41 37 41 37 36V32C37 29 31 29 31 32V42C31 47 23 47 23 42V27H12Z', 'M36 18L42 9C41 6 44 2 48 4C52 6 51 11 48 12L45 18'],
      s: [oval(36, 50, 2.200), oval(42.500, 48, 2.200), oval(41, 53.500, 2.200)] },
    { // sésame : pain à burger et ses graines
      f: [[4, 'M7 47C7 31 18 23 32 23C46 23 57 31 57 47C57 49 56 50 54 50H10C8 50 7 49 7 47Z'], [3, 'M9 50H55V54C55 57 53 58 51 58H13C11 58 9 57 9 54Z']],
      l: ['M7 46C7 31 18 23 32 23C46 23 57 31 57 46C57 49 56 50 54 50H10C8 50 7 49 7 46Z', 'M9 50V54C9 57 11 59 13 59H51C53 59 55 57 55 54V50'],
      s: [petal(20, 41, 9, 4, 25), petal(31, 34, 9, 4, -15), petal(33, 45, 9, 4, 80), petal(47, 41, 9, 4, -28), petal(16, 18, 10, 4.500, 40), petal(33, 15, 11, 4.500, 0), petal(50, 19, 10, 4.500, -40)] },
    { // sulfites : verre de vin et molécule SO2
      f: [[3, 'M16 20C23 24 27 16 34 19C40 22 43 21 46 19C46 30 41 37 31 37C21 37 16 29 16 20Z'], [4, oval(49, 47, 7)]],
      l: ['M17 6H45C49 25 43 37 31 37C19 37 13 25 17 6Z', 'M15.500 19C23 24 27 15 34 18C40 21 43 20 46 18', 'M31 37V57', 'M20 59H36', oval(49, 46, 6.500), oval(40, 52, 3), oval(58, 53, 3)],
      s: [oval(26, 28, 2), oval(35, 26, 2)] },
    { // lupin : grappe de fleurs et feuille en étoile
      f: [[3, oval(32, 8, 4, 4.500)], [3, oval(27, 16, 5)], [3, oval(37, 16, 5)], [3, oval(24, 26, 6)], [3, oval(40, 26, 6)], [3, oval(32, 25, 5.500)], [3, oval(22, 37, 6.500)], [3, oval(42, 37, 6.500)], [3, oval(32, 36, 6)], [4, petal(32, 57, 23, 5.500, -96)], [4, petal(32, 57, 21, 5.500, -62)], [4, petal(32, 57, 21, 5.500, 62)], [4, petal(32, 57, 23, 5.500, 96)]],
      l: ['M32 61V43', oval(32, 8, 4, 4.500), oval(27, 16, 5), oval(37, 16, 5), oval(23.500, 26, 6), oval(40.500, 26, 6), 'M27 22C29 19 35 19 37 22', oval(21.500, 37, 6.500), oval(42.500, 37, 6.500), 'M26 32C28 28 36 28 38 32', 'M27 40C29 44 35 44 37 40', petal(32, 57, 24, 5.500, -96), petal(32, 57, 21, 5.500, -62), petal(32, 57, 21, 5.500, 62), petal(32, 57, 24, 5.500, 96)] },
    { // mollusques : coquille Saint-Jacques
      f: [[4, fan.d], ...fan.fills.map(d => [3, d])],
      l: [fan.d, ...fan.ribs, 'M21 53H43L40 60H24Z'] }
  ];
  const ROLE = { 1: '#3a1136', 2: '#ffffff', 3: '#ff6b57', 4: '#ffe02e' };
  /* svg(i, {size, label, cls}) : le trait prend currentColor, les aplats var(--p3) et var(--p4) */
  const svg = (i, o = {}) => { const p = L[i]; return `<svg class="pic ${o.cls || ''}" viewBox="0 0 64 64"${o.size ? ` width="${o.size}" height="${o.size}"` : ''} ${o.label ? `role="img" aria-label="${o.label}"` : 'aria-hidden="true"'} focusable="false"><g class="pf" transform="translate(1.700 1.700)">${p.f.map(([r, d]) => `<path fill="var(--p${r},${ROLE[r]})" d="${d}"/>`).join('')}</g><g class="pl" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${p.l.map(d => `<path d="${d}"/>`).join('')}</g>${p.s ? `<g fill="currentColor">${p.s.map(d => `<path d="${d}"/>`).join('')}</g>` : ''}</svg>`; };
  /* transforme un tracé SVG absolu (M L H V C Q Z) en commandes du moteur PDF, placé en (x,y) à l'échelle k */
  const cmds = (d, x, y, k) => { const out = []; let cx = 0, cy = 0, sx = 0, sy = 0; const T = (a, b) => [x + a * k, y + b * k]; for (const m of d.matchAll(/([MLHVCQZ])([^MLHVCQZ]*)/g)) { const v = (m[2].match(/-?\d*\.?\d+/g) || []).map(Number); switch (m[1]) { case 'M': case 'L': for (let i = 0; i < v.length; i += 2) { out.push([m[1] === 'M' && !i ? 'M' : 'L', ...T(cx = v[i], cy = v[i + 1])]); if (m[1] === 'M' && !i) { sx = cx; sy = cy; } } break; case 'H': cx = v[0]; out.push(['L', ...T(cx, cy)]); break; case 'V': cy = v[0]; out.push(['L', ...T(cx, cy)]); break; case 'C': for (let i = 0; i < v.length; i += 6) { out.push(['C', ...T(v[i], v[i + 1]), ...T(v[i + 2], v[i + 3]), ...T(v[i + 4], v[i + 5])]); cx = v[i + 4]; cy = v[i + 5]; } break; case 'Q': for (let i = 0; i < v.length; i += 4) { const [a, b, e, f] = v.slice(i, i + 4); out.push(['C', ...T(cx + 2 / 3 * (a - cx), cy + 2 / 3 * (b - cy)), ...T(e + 2 / 3 * (a - e), f + 2 / 3 * (b - f)), ...T(e, f)]); cx = e; cy = f; } break; case 'Z': out.push(['Z']); cx = sx; cy = sy; } } return out; };
  const cache = {};
  /* draw(doc, i, x, y, taille, {ink, c3, c4, flat}) : dessine dans un PDF ; flat = trait seul */
  const draw = (doc, i, x, y, size, o = {}) => { const p = L[i], k = size / 64, ink = o.ink || ROLE[1]; if (!o.flat) p.f.forEach(([r, d]) => doc.path(cmds(d, x + 1.7 * k, y + 1.7 * k, k), { fill: r === 3 ? o.c3 || ROLE[3] : o.c4 || ROLE[4] })); p.l.forEach(d => doc.path(cmds(d, x, y, k), { stroke: ink, lw: n((o.lw || 3) * k) })); (p.s || []).forEach(d => doc.path(cmds(d, x, y, k), { fill: ink })); return doc; };
  root.PICTOS = { svg, draw, count: L.length, raw: L, cmds, petal, oval };
  if (typeof module !== 'undefined') module.exports = root.PICTOS;
})(typeof window !== 'undefined' ? window : globalThis);
