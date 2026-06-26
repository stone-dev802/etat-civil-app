const router = require('express').Router();
const auth = require('../middleware/auth');
const { requirePermission } = require('../middleware/permissions');
const { read, write } = require('../db/db');
const { v4: uuidv4 } = require('uuid');
const { toCSV, toXLSX } = require('../utils/export');
const { generateNaissancePDF } = require('../utils/printActe');

const EXPORT_COLUMNS = [
  { key: 'numero', label: 'N° Acte', width: 16 },
  { key: 'date_naissance', label: 'Date de naissance', width: 16 },
  { key: 'nom', label: 'Nom', width: 18 },
  { key: 'prenom', label: 'Prénom', width: 18 },
  { key: 'sexe', label: 'Sexe', width: 8 },
  { key: 'lieu', label: 'Lieu', width: 16 },
  { key: 'commune', label: 'Commune', width: 16 },
  { key: 'pere', label: 'Père', width: 20 },
  { key: 'mere', label: 'Mère', width: 20 },
  { key: 'statut', label: 'Statut', width: 12 },
];

function filterData(db, query) {
  let data = db.naissances;
  if (query.statut) data = data.filter(n => n.statut === query.statut);
  if (query.commune) data = data.filter(n => n.commune === query.commune);
  if (query.search) {
    const s = query.search.toLowerCase();
    data = data.filter(n => n.nom.toLowerCase().includes(s) || n.prenom.toLowerCase().includes(s) || n.numero.includes(s));
  }
  return data;
}

router.get('/', auth, requirePermission('naissances', 'voir'), (req, res) => {
  const db = read();
  const data = filterData(db, req.query);
  const total = data.length;
  const hommes = data.filter(n => n.sexe === 'M').length;
  const femmes = data.filter(n => n.sexe === 'F').length;
  res.json({ data, total, hommes, femmes, ce_mois: 42 });
});

router.get('/export/:format', auth, requirePermission('naissances', 'exporter'), async (req, res) => {
  const db = read();
  const data = filterData(db, req.query);
  const format = req.params.format;

  if (format === 'csv') {
    const csv = toCSV(data, EXPORT_COLUMNS);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="naissances_${Date.now()}.csv"`);
    return res.send('\uFEFF' + csv); // BOM pour compatibilité Excel/accents
  }
  if (format === 'xlsx') {
    const buffer = await toXLSX(data, EXPORT_COLUMNS, 'Naissances', 'Registre des actes de naissance');
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="naissances_${Date.now()}.xlsx"`);
    return res.send(buffer);
  }
  res.status(400).json({ message: 'Format invalide. Utilisez csv ou xlsx.' });
});

router.get('/:id/imprimer', auth, requirePermission('naissances', 'imprimer'), (req, res) => {
  const db = read();
  const acte = db.naissances.find(n => n.id === req.params.id);
  if (!acte) return res.status(404).json({ message: 'Acte non trouvé' });

  const pdfDoc = generateNaissancePDF(acte);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="acte_naissance_${acte.numero}.pdf"`);
  pdfDoc.pipe(res);
  pdfDoc.end();
});

router.get('/:id', auth, requirePermission('naissances', 'voir'), (req, res) => {
  const db = read();
  const item = db.naissances.find(n => n.id === req.params.id);
  if (!item) return res.status(404).json({ message: 'Non trouvé' });
  res.json(item);
});

router.post('/', auth, requirePermission('naissances', 'creer'), (req, res) => {
  const db = read();
  const nouveau = { id: uuidv4(), ...req.body, statut: 'en_cours', created_at: new Date().toISOString() };
  db.naissances.unshift(nouveau);
  write(db);
  res.status(201).json(nouveau);
});

router.put('/:id', auth, requirePermission('naissances', 'modifier'), (req, res) => {
  const db = read();
  const idx = db.naissances.findIndex(n => n.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Non trouvé' });
  db.naissances[idx] = { ...db.naissances[idx], ...req.body };
  write(db);
  res.json(db.naissances[idx]);
});

router.delete('/:id', auth, requirePermission('naissances', 'supprimer'), (req, res) => {
  const db = read();
  db.naissances = db.naissances.filter(n => n.id !== req.params.id);
  write(db);
  res.json({ message: 'Supprimé' });
});

module.exports = router;
