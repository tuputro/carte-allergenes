/* site.js — ce qui sert sur toutes les pages : menu sous le bandeau, états des boutons. */
(function () {
  'use strict';
  const K = window.K, $ = K.$, $$ = K.$$, root = document.documentElement;
  const cale = () => { const t = $('.tete'); if (t) root.style.setProperty('--haut-menu', Math.max(0, t.getBoundingClientRect().bottom) + 'px'); };
  /* double clic sur un téléchargement : un seul fichier (le kit ne protège pas les boutons de ses fenêtres) */
  const telecharge = K.download; let dernier = ''; K.download = async (blob, nom) => { if (nom === dernier) return false; dernier = nom; setTimeout(() => { dernier = ''; }, 1500); return telecharge(blob, nom); };
  /* bouton : attente puis succès, sans changer sa largeur */
  K.occupe = async (b, f) => { if (b.dataset.occupe) return; b.dataset.occupe = 1; b.classList.add('attend'); b.setAttribute('aria-busy', 'true'); try { await new Promise(r => setTimeout(r, 60)); const r = await f(); b.classList.remove('attend'); if (r !== false) { b.classList.add('fait'); setTimeout(() => b.classList.remove('fait'), 1600); } return r; } catch (e) { b.classList.remove('attend'); console.error(e); K.toast('Quelque chose a bloqué. Rechargez la page : vos réponses sont gardées.', 'bad'); } finally { b.removeAttribute('aria-busy'); delete b.dataset.occupe; } };
  const go = () => { cale(); addEventListener('resize', cale); const m = $('[data-menu]'); if (m) m.addEventListener('click', cale, true);
    /* un seul volet ouvert à la fois dans une même liste de questions */
    $$('.faq').forEach(q => q.addEventListener('toggle', e => { if (e.target.open) $$('details[open]', q).forEach(d => d !== e.target && (d.open = false)); }, true));
    /* un lien d'ancre ouvre le volet visé */
    const h = decodeURIComponent(location.hash.slice(1)); if (h && /^[\w-]+$/.test(h)) { const d = document.getElementById(h); if (d && d.tagName === 'DETAILS') { d.open = true; d.scrollIntoView(); } } };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', go) : go();
})();
