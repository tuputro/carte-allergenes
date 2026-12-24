/* modele.js — tableau vierge gratuit */
(function () { 'use strict'; const K = window.K, b = document.getElementById('vierge'); b.addEventListener('click', () => K.occupe(b, async () => { if (await K.download(await window.DOCS.vierge().blob(), 'tableau-allergenes-vierge.pdf')) K.toast('Tableau vierge téléchargé'); })); })();
