const router = require('express').Router();
const auth = require('../middleware/auth');
const { read } = require('../db/db');

router.get('/stats', auth, (req, res) => {
  const db = read();
  const totalActes = db.naissances.length + db.mariages.length + db.deces.length;
  const demandesEnCours = db.demandes.filter(d => d.statut === 'en_cours').length;
  const piecesDelivrees = db.delivrances.filter(d => d.statut === 'livre').length;
  const rejetsAnomalies = db.demandes.filter(d => d.statut === 'rejete').length;

  const mois = ['Déc', 'Jan', 'Fév', 'Mar', 'Avr', 'Mai'];
  const evolution = mois.map((m, i) => ({
    mois: m,
    naissances: Math.floor(Math.random() * 300) + 100,
    mariages: Math.floor(Math.random() * 150) + 50,
    deces: Math.floor(Math.random() * 80) + 20,
  }));

  const activitesRecentes = [
    { id: 1, icon: 'file', titre: 'Acte de naissance enregistré', detail: 'LEROY Emma — Abidjan', heure: '10:30', type: 'naissance' },
    { id: 2, icon: 'star', titre: 'Demande validée', detail: 'Copie intégrale — Jean Paul Martin', heure: '09:15', type: 'demande' },
    { id: 3, icon: 'file-text', titre: 'Contrat de mariage signé', detail: 'KONAN Brice / ANOH Élise', heure: 'Hier', type: 'mariage' },
    { id: 4, icon: 'alert', titre: 'Demande rejetée', detail: 'Extrait de décès — N°DEM-2024-0153', heure: 'Hier', type: 'rejet' },
    { id: 5, icon: 'user', titre: 'Nouvel agent créé', detail: 'Marie Martin — Yamoussoukro', heure: '18 mai', type: 'admin' },
  ];

  res.json({ totalActes, demandesEnCours, piecesDelivrees, rejetsAnomalies, evolution, activitesRecentes });
});

module.exports = router;
