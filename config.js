/* Réglages du site. Remplir editeur avant l'ouverture, puis : node tools/lancer.mjs https://domaine.fr */
window.CONFIG = {
  id: 'carte-allergenes', marque: 'Carte Allergènes', url: '',
  lancement: false,
  editeur: { nom: '', statut: '', siret: '', adresse: '', email: '', telephone: '', directeur: '' },
  hebergeur: { nom: 'GitHub, Inc.', adresse: '88 Colin P Kelly Jr St, San Francisco, CA 94107, États-Unis' },
  offres: [{ id: 'complet', nom: 'Dossier allergènes complet', prix: 29, description: 'Tous vos documents en PDF et votre page QR code, modifiables 12 mois. Satisfait ou remboursé 30 jours.' }]
};
