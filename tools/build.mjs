// node tools/build.mjs : assemble tools/pages/*.html (en-tête JSON en commentaire) dans les pages de la racine, et dessine les vues de documents (assets/img/*.svg).
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), rd = f => fs.readFileSync(path.join(R, f), 'utf8'), wr = (f, s) => fs.writeFileSync(path.join(R, f), s);
/* ---------- moteur de documents, hors navigateur ---------- */
const w = { console, setTimeout, Intl, K: { date: d => new Date(d + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }), today: () => JOUR } }; w.window = w; vm.createContext(w);
const JOUR = '2026-12-24';
for (const f of ['config.js', 'kit/pdf.js', 'kit/qr.js', 'assets/js/pictos.js', 'assets/js/glyphes.js', 'assets/js/data.js', 'assets/js/moteur.js', 'assets/js/format.js', 'assets/js/docs.js', 'assets/js/exemple.js', 'assets/js/illus.js']) vm.runInContext(rd(f), w, { filename: f });
const { DATA: D, PICTOS: P, ILLUS: I, DOCS, FORMAT, MOTEUR: M, EXEMPLE, CONFIG: C } = w, base = (C.url || 'https://tuputro.github.io/carte-allergenes') + '/carte.html', prix = C.offres[0].prix;
const vue = (nom, d, n, crop) => { d.finish(); if (crop) { const [x, y, L, H] = crop.split(' ').map(Number), p = d.pages[n]; p.ops = p.ops.filter(o => { const [a, b, c = 0, e = 0] = o[0] === 'p' ? [o[1][0][1], o[1][0][2]] : o[0] === 'r' ? o.slice(1, 5) : [o[1], o[2]]; return a + c >= x - 2 && a <= x + L + 2 && b + e >= y - 2 && b <= y + H + 2; }); } let s = d.svg(n).replace(/<svg /, '<svg '); if (crop) s = s.replace(/viewBox="[^"]*"/, `viewBox="${crop}"`).replace('<rect width="100%" height="100%" fill="#fff"/>', '<rect width="842" height="842" fill="#fff"/>'); s = s.replace(/ xml:space="preserve"/g, '').replace(/(\d+\.\d)\d\b/g, '$1').replace(/ stroke-linecap="round" stroke-linejoin="round"/g, '').replace('<svg ', '<svg stroke-linecap="round" stroke-linejoin="round" '); s = s.replace(/(?:<rect [^>]*fill="#000000"\/>){2,}/g, m => { let d = ''; for (const r of m.matchAll(/x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)) d += `M${r[1]} ${r[2]}h${r[3]}v${r[4]}h-${r[3]}z`; return `<path d="${d}"/>`; }); wr('assets/img/' + nom + '.svg', s); };
if (!process.argv.includes('--pages')) {
  const r = EXEMPLE.etat('r'), b = EXEMPLE.etat('b'), plan = FORMAT.plan(M.carte(r), base), un = k => DOCS.fabrique(r, { docs: [k], plan });
  vue('doc-tableau', un('tableau'), 0); vue('doc-carte', un('carte'), 0); vue('doc-qr', un('qr'), 0); vue('doc-chevalet-qr', un('qr'), 1, '0 210.5 297.6 210.5'); vue('doc-chevalet', un('chevalets'), 0, '297.6 210.5 297.6 210.5'); vue('doc-procedure', un('procedure'), 0); vue('doc-etiquettes', DOCS.fabrique(Object.assign(b, { etiq: 'g' }), { docs: ['etiquettes'] }), 0, '4 31 587 391');
  const h = EXEMPLE.etat('r'); h.plats = h.plats.slice(0, 5); vue('doc-heros', DOCS.fabrique(h, { docs: ['tableau'] }), 0);
  vue('doc-vierge', DOCS.vierge(), 0);
  wr('assets/img/exemple-lien.txt', FORMAT.encode(M.carte(r)));
}
const lienEx = 'carte.html#' + rd('assets/img/exemple-lien.txt').trim();
/* ---------- gabarit ---------- */
const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const logo = `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="30" fill="#3a1136"/><circle cx="32" cy="32" r="23.500" fill="#fff"/><g transform="translate(14.500 14) scale(.55)" color="#3a1136">${P.svg(0).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g></svg>`;
const NAV = [['exemple.html', 'Exemple'], ['outils.html', 'Outils gratuits'], ['guides.html', 'Guides'], ['aide.html', 'Aide']];
const files = fs.readdirSync(path.join(R, 'tools/pages')).filter(f => f.endsWith('.html'));
const pages = files.map(f => { const s = rd('tools/pages/' + f), m = s.match(/^<!--(\{[\s\S]*?\})-->\s*/); if (!m) throw new Error('en-tête manquant : ' + f); return Object.assign({ f }, JSON.parse(m[1]), { corps: s.slice(m[0].length) }); });
const guides = pages.filter(p => p.guide).sort((a, b) => a.guide - b.guide);
const src = JSON.parse(rd('tools/sources.json'));
const macro = s => s.replace(/\{\{([\w-]+)(?::([^}]*))?\}\}/g, (_, k, v) => {
  switch (k) {
    case 'pic': return P.svg(+v); case 'plat': return I.plat(v); case 'metier': return I.metier(v); case 'scene': return I.scene(v); case 'assiette': return I.assiette(); case 'cloche': return I.cloche();
    case 'prix': return `<span data-prix="complet">${prix} €</span>`; case 'nb': return String(v === 'ing' ? D.ingredients.length : D.plats.length); case 'lienExemple': return lienEx;
    case 'src': { const [id, t] = v.split('|'); if (!src[id]) throw new Error('source inconnue ' + id); return `<a href="${esc(src[id].u)}" rel="noopener">${t || src[id].t}</a>`; }
    case 'sources': return `<div class="sources"><h2>Sources, consultées le 24 décembre 2026</h2><ul>${v.split(',').map(i => { const x = src[i.trim()]; if (!x) throw new Error('source inconnue ' + i); return `<li><a href="${esc(x.u)}" rel="noopener">${x.t}</a></li>`; }).join('')}</ul></div>`;
    case 'guides': return `<ul class="liste-guides" data-stagger="60" data-kind="left">${guides.filter(g => !v || v.split(',').includes(g.f.replace('.html', ''))).map(g => `<li><a href="${g.f}">${P.svg(g.pic)}<div><h${v ? 3 : 2}>${g.court}</h${v ? 3 : 2}><p>${g.resume}</p></div></a></li>`).join('')}</ul>`;
    case 'quatorze': return `<ul class="quatorze">${D.ALLERGENS.map((a, i) => `<li id="${a.id}">${P.svg(i)}<div><h3>${a.legal}</h3><p>${a.quoi} <b>Où il se cache :</b> ${a.cache.join(', ')}.</p></div></li>`).join('')}</ul>`;
    case 'assiettes': return `<ul class="assiettes" id="assiettes">${D.ALLERGENS.map((a, i) => `<li data-i="${i}"><span class="rond">${P.svg(i)}</span>${a.court}</li>`).join('')}</ul>`;
    case 'ronde': return `<div class="ronde" aria-hidden="true">${D.ALLERGENS.map((a, i) => P.svg(i).replace('<svg ', `<svg style="--i:${i}" `)).join('')}</div>`;
    case 'bibliotheque': { const g = {}; D.ingredients.forEach(x => { (g[x.groupe] = g[x.groupe] || []).push(x); }); const n = o => Object.keys(o).map(i => (M.detail(+i, o[i]) || D.ALLERGENS[i].court.toLowerCase())).join(', '); return Object.keys(g).map(k => `<h3>${k}</h3><div class="scroll"><table class="tableau"><thead><tr><th scope="col">Ingrédient</th><th scope="col">Contient</th><th scope="col">À vérifier sur l’étiquette</th></tr></thead><tbody>${g[k].filter(x => Object.keys(x.c).length || Object.keys(x.v).length).map(x => `<tr><td>${x.nom}</td><td>${n(x.c)}</td><td>${n(x.v)}</td></tr>`).join('')}</tbody></table></div>`).join(''); }
    default: throw new Error('macro inconnue ' + k);
  }
});
/* espaces insécables devant la ponctuation double, dans le texte seulement */
const typo = s => s.replace(/(<(script|style|svg|textarea)[\s\S]*?<\/\2>|<[^>]+>)|([^<]+)/g, (m, tag, _, t) => (t ? t.replace(/« /g, '«\u00a0').replace(/ ([»:;?!€%])/g, '\u00a0$1').replace(/(\d) (?=\d{3}\b)/g, '$1\u00a0').replace(/(\d) (?=(jours|mois|minutes|heures|mm|g|centimètres|milligrammes|plats|ans)\b)/g, '$1\u00a0') .replace(/\b(R\d{3}-\d+)/g, '<span class="nb">$1</span>').replace(/\be-mail/g, '<span class="nb">e-mail</span>') : m));
/* titre animé mot à mot : la ponctuation reste collée à son mot, le lecteur d'écran lit la phrase entière */
const mots = s => s.replace(/<h1 data-split>([^<]+)<\/h1>/g, (_, t) => `<h1 class="pose" aria-label="${esc(t)}">${t.split(' ').map((m, i) => `<span class="m" aria-hidden="true" style="--d:${i * 45}ms"><span>${m}</span></span>`).join(' ')}</h1>`);
const faqLd = s => { const q = [...s.matchAll(/<details[^>]*>\s*<summary>([\s\S]*?)<\/summary>\s*<div class="rep">([\s\S]*?)<\/div>\s*<\/details>/g)].map(m => ({ '@type': 'Question', name: m[1].replace(/<[^>]+>/g, '').trim(), acceptedAnswer: { '@type': 'Answer', text: m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() } })); return q.length > 1 ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: q } : null; };
const scripts = l => ['config.js', ...(l.includes('tableau') ? ['kit/pdf.js'] : []), ...(l.includes('docs') ? ['kit/pdf.js', 'kit/qr.js'] : l.includes('qr') ? ['kit/qr.js'] : []), 'kit/kit.js', ...(l.includes('tableau') ? ['assets/js/pictos.js', 'assets/js/glyphes.js', 'assets/js/data.js', 'assets/js/moteur.js', 'assets/js/docs.js', 'assets/js/exemple.js'] : []), ...(l.includes('docs') ? ['assets/js/pictos.js', 'assets/js/glyphes.js', 'assets/js/data.js', 'assets/js/moteur.js', 'assets/js/format.js', 'assets/js/docs.js', 'assets/js/exemple.js'] : l.includes('data') ? ['assets/js/pictos.js', 'assets/js/data.js', 'assets/js/moteur.js'] : []), ...(l.includes('illus') ? ['assets/js/illus.js'] : []), 'assets/js/site.js', ...l.filter(x => x.endsWith('.js')).map(x => 'assets/js/' + x)].map(s => `<script src="${s}" defer></script>`).join('\n');
const coteGuide = p => `<aside class="cote"><div class="carton"><h2>Votre tableau, prêt à afficher</h2><p>Collez votre carte, vérifiez plat par plat, imprimez. Aperçu gratuit, {{prix}} une seule fois.</p><a class="k-btn" href="creer.html">Créer ma carte</a></div><div><h2 class="petit">À lire aussi</h2><ul>${guides.filter(g => g.f !== p.f).sort((a, b) => ((a.guide - p.guide + 20) % 20) - ((b.guide - p.guide + 20) % 20)).slice(0, 5).map(g => `<li><a href="${g.f}">${g.court}</a></li>`).join('')}</ul></div></aside>`;
for (const p of pages) {
  let corps = p.corps; const ld = [];
  if (p.guide) { corps = `<header class="entete"><div class="cadre"><p class="fil"><a href="guides.html">Guides</a></p><h1 data-split>${p.h1}</h1><p class="chapo">${p.chapo}</p></div></header>\n<div class="cadre lecture"><article>${corps}</article>${coteGuide(p)}</div>`; ld.push({ '@context': 'https://schema.org', '@type': 'Article', headline: p.h1, description: p.desc, inLanguage: 'fr', datePublished: JOUR, dateModified: JOUR, author: { '@type': 'Organization', name: C.marque }, publisher: { '@type': 'Organization', name: C.marque } }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Guides' }, { '@type': 'ListItem', position: 2, name: p.court }] }); }
  corps = mots(typo(macro(corps))); const q = faqLd(corps); if (q) ld.push(q); if (p.ld) ld.push(...[].concat(p.ld));
  const nue = p.nue;
  const html = `<!doctype html>
<html lang="fr"${p.prive ? ' data-prive' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
${C.lancement && !p.prive && p.f !== '404.html' ? '' : '<meta name="robots" content="noindex">'}${C.url && !p.prive ? `<link rel="canonical" href="${C.url}/${p.f === 'index.html' ? '' : p.f}">` : ''}
<meta name="theme-color" content="#ffe02e">
<meta property="og:type" content="${p.guide ? 'article' : 'website'}"><meta property="og:locale" content="fr_FR"><meta property="og:site_name" content="${C.marque}"><meta property="og:title" content="${esc(p.og || p.title)}"><meta property="og:description" content="${esc(p.desc)}"><meta property="og:image" content="${C.url ? C.url + '/' : ''}og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preload" href="assets/fonts/lilita-one-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/fonts/fonts.css"><link rel="stylesheet" href="kit/kit.css"><link rel="stylesheet" href="assets/css/site.css">${(p.css || []).map(c => `<link rel="stylesheet" href="assets/css/${c}">`).join('')}
${ld.map(o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>
<body${p.classe ? ` class="${p.classe}"` : ''}>
${nue ? '' : `<a class="saut" href="#contenu">Aller au contenu</a>
<header class="tete" data-header><div class="cadre"><a class="logo" href="index.html">${logo}Carte Allergènes</a><button class="burger" type="button" data-menu aria-expanded="false" aria-controls="menu" aria-label="Menu"><i></i><i></i></button><nav id="menu" data-nav aria-label="Navigation principale">${NAV.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}${p.f === 'creer.html' ? '' : '<a class="k-btn" href="creer.html"><span class="rond" aria-hidden="true"></span>Créer ma carte</a>'}</nav></div></header>`}
<main id="contenu"${nue ? '' : ' tabindex="-1"'}>
${corps}
</main>
${nue ? '' : `<footer class="pied"><div class="cadre"><div class="marque"><p class="logo">${logo}Carte Allergènes</p><p>Service privé d’aide à la rédaction, sans lien avec l’administration. Vous vérifiez sur vos étiquettes et vous restez responsable de l’information affichée.</p></div>
<div><h2>Le service</h2><ul><li><a href="creer.html">Créer ma carte</a></li><li><a href="exemple.html">Voir un exemple</a></li><li><a href="retrouver.html">Retrouver ma carte</a></li><li><a href="aide.html">Aide</a></li></ul></div>
<div><h2>Gratuit</h2><ul><li><a href="test-affichage-allergenes.html">Ma carte est-elle en règle ?</a></li><li><a href="recherche-allergenes.html">Quels allergènes dans… ?</a></li><li><a href="etiquette-allergenes.html">Une étiquette</a></li><li><a href="guides.html">Tous les guides</a></li></ul></div>
<div><h2>Informations</h2><ul><li><a href="mentions-legales.html">Mentions légales</a></li><li><a href="cgv.html">Conditions de vente</a></li><li><a href="confidentialite.html">Confidentialité</a></li></ul></div>
<div class="bas"><p>Édité par <span data-cfg="editeur.nom"></span>. Vos réponses restent dans votre navigateur.</p></div></div></footer>`}
${scripts(p.js || [])}
</body>
</html>
`;
  wr(p.f, html.replace(/\n{2,}/g, '\n'));
}
wr('favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#ffe02e"/>${logo.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '').replace(/var\(--p\d,([^)]*)\)/g, '$1')}</svg>`);
console.log(pages.length + ' pages assemblées');
