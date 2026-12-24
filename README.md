# Carte Allergènes

Site qui aide les restaurants, boulangeries, snacks, food-trucks, traiteurs, glaciers et hôtels à afficher les 14 allergènes : tableau, carte à pictogrammes, chevalets, étiquettes de vitrine, QR code, fiches de cuisine et procédure. Tout se passe dans le navigateur, rien n'est envoyé. Prix : 29 € une seule fois.

## Lancer en local

Le site est statique : `python3 -m http.server 8000` dans ce dossier, puis http://localhost:8000.

## Modifier

- Les pages se modifient dans `tools/pages/*.html` (en-tête JSON puis contenu). Ensuite : `node tools/build.mjs`, qui régénère les pages de la racine, `favicon.svg` et les vues de documents de `assets/img/`. Ajouter `--pages` pour ne refaire que les pages.
- Après un changement de l’exemple ou des pictogrammes : `python3 tools/captures.py` refait la capture du téléphone et l’image de partage (demande Playwright et Pillow).
- Sources officielles citées : `tools/sources.json`.
- Ingrédients et plats : `assets/js/data.js` (format expliqué en tête de fichier).
- Documents PDF : `assets/js/docs.js`. Pictogrammes : `assets/js/pictos.js`. Illustrations : `assets/js/illus.js`.
- `assets/js/format.js` est **gelé** dès la première vente : les QR codes imprimés contiennent la carte, codée avec ce fichier. Pour évoluer, ajouter une version 2 et garder la lecture de la version 1.

## Ouvrir le site

1. Remplir `editeur` dans `config.js` (nom, statut, SIRET, adresse, e-mail, téléphone, directeur).
2. `node tools/lancer.mjs https://votre-domaine.fr` : active le paiement, le plan du site et l'indexation.
3. `node tools/build.mjs` : à relancer juste après, pour que les QR codes et les pages d'exemple pointent vers le bon domaine.
4. Publier sur Cloudflare Pages et ajouter le secret `STRIPE_SECRET_KEY`.
5. Faire un achat réel, le télécharger, scanner le QR code avec deux téléphones, puis se rembourser.

Le prix figure à deux endroits, à garder identiques : `config.js` et `functions/_lib/offres.js`.

Ne pas changer de domaine après les premières ventes : les QR codes imprimés contiennent l'adresse de `carte.html`. En cas de changement, garder l'ancien domaine et le rediriger.

## Structure

`index`, `creer` (l'atelier), `exemple`, `carte` (la page lue par le client, jamais indexée), `outils` et trois outils gratuits, `guides` et dix guides, `aide`, `retrouver`, pages légales, `404`. Le dossier `kit/` est commun à plusieurs sites : ne pas le modifier ici.

Polices Lilita One et Gabarito (licence SIL OFL), hébergées avec le site.
