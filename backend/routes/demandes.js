const router = require('express').Router();
const auth = require('../middleware/auth');
const { requirePermission } = require('../middleware/permissions');
const { read, write } = require('../db/db');
const { v4: uuidv4 } = require('uuid');
const { toCSV, toXLSX } = require('../utils/export');

const EXPORT_COLUMNS = [
  { key: 'numero', label: 'N° Demande', width: 16 },
  { key: 'type_document', label: 'Type document', width: 16 },
  { key: 'type_acte', label: 'Type acte', width: 14 },
  { key: 'requerant_nom', label: 'Requérant', width: 22 },
  { key: 'requerant_telephone', label: 'Téléphone', width: 16 },
  { key: 'date_reception', label: 'Date réception', width: 14 },
  { key: 'statut', label: 'Statut', width: 12 },
];

function filterData(db, query) {
  let data = db.demandes;
  if (query.statut) data = data.filter(d => d.statut === query.statut);
  if (query.type_acte) data = data.filter(d => d.type_acte === query.type_acte);
  if (query.search) {
    const s = query.search.toLowerCase();
    data = data.filter(d => d.requerant_nom.toLowerCase().includes(s) || d.numero.includes(s));
  }
  return data;
}

router.get('/', auth, requirePermission('demandes', 'voir'), (req, res) => {
  const db = read();
  const data = filterData(db, req.query);
  const total = db.demandes.length;
  const en_cours = db.demandes.filter(d => d.statut === 'en_cours').length;
  const en_attente = db.demandes.filter(d => d.statut === 'en_attente').length;
  const rejete = db.demandes.filter(d => d.statut === 'rejete').length;
  res.json({ data, total, en_cours, en_attente, rejete });
});

router.get('/export/:format', auth, requirePermission('demandes', 'exporter'), async (req, res) => {
  const db = read();
  const data = filterData(db, req.query);
  const format = req.params.format;

  if (format === 'csv') {
    const csv = toCSV(data, EXPORT_COLUMNS);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="demandes_${Date.now()}.csv"`);
    return res.send('\uFEFF' + csv);
  }
  if (format === 'xlsx') {
    const buffer = await toXLSX(data, EXPORT_COLUMNS, 'Demandes', 'Suivi des demandes');
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="demandes_${Date.now()}.xlsx"`);
    return res.send(buffer);
  }
  res.status(400).json({ message: 'Format invalide. Utilisez csv ou xlsx.' });
});

router.get('/:id', auth, requirePermission('demandes', 'voir'), (req, res) => {
  const db = read();
  const item = db.demandes.find(d => d.id === req.params.id);
  if (!item) return res.status(404).json({ message: 'Non trouvé' });
  res.json(item);
});

router.post('/', auth, requirePermission('demandes', 'creer'), (req, res) => {
  const db = read();
  const num = `DEM-${new Date().getFullYear()}-${String(db.demandes.length + 1).padStart(4, '0')}`;
  const nouveau = { id: uuidv4(), numero: num, ...req.body, statut: 'en_cours', date_reception: new Date().toISOString().split('T')[0], heure_reception: new Date().toTimeString().slice(0,5), created_at: new Date().toISOString() };
  db.demandes.unshift(nouveau);
  write(db);
  res.status(201).json(nouveau);
});

// Changement de statut générique (modifier) — mais valider/rejeter une demande nécessite la permission "valider"
router.put('/:id', auth, (req, res, next) => {
  if (req.body.statut === 'valide' || req.body.statut === 'rejete') {
    return requirePermission('demandes', 'valider')(req, res, next);
  }
  return requirePermission('demandes', 'modifier')(req, res, next);
}, (req, res) => {
  const db = read();
  const idx = db.demandes.findIndex(d => d.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Non trouvé' });
  db.demandes[idx] = { ...db.demandes[idx], ...req.body };
  write(db);
  res.json(db.demandes[idx]);
});

router.delete('/:id', auth, requirePermission('demandes', 'supprimer'), (req, res) => {
  const db = read();
  db.demandes = db.demandes.filter(d => d.id !== req.params.id);
  write(db);
  res.json({ message: 'Supprimé' });
});

module.exports = router;
