const router = require('express').Router();
const auth = require('../middleware/auth');
const { requirePermission } = require('../middleware/permissions');
const { read, write } = require('../db/db');
const { v4: uuidv4 } = require('uuid');
const { toCSV, toXLSX } = require('../utils/export');
const { generateDecesPDF } = require('../utils/printActe');

const EXPORT_COLUMNS = [
  { key: 'numero', label: 'N° Acte', width: 16 },
  { key: 'date_deces', label: 'Date', width: 14 },
  { key: 'nom', label: 'Nom', width: 18 },
  { key: 'prenom', label: 'Prénom', width: 18 },
  { key: 'age', label: 'Âge', width: 8 },
  { key: 'lieu', label: 'Lieu', width: 16 },
  { key: 'commune', label: 'Commune', width: 16 },
  { key: 'cause', label: 'Cause', width: 16 },
  { key: 'statut', label: 'Statut', width: 12 },
];

function filterData(db, query) {
  let data = db.deces;
  if (query.statut) data = data.filter(d => d.statut === query.statut);
  if (query.search) {
    const s = query.search.toLowerCase();
    data = data.filter(d => d.nom.toLowerCase().includes(s) || d.prenom.toLowerCase().includes(s) || d.numero.includes(s));
  }
  return data;
}

router.get('/', auth, requirePermission('deces', 'voir'), (req, res) => {
  const db = read();
  const data = filterData(db, req.query);
  res.json({ data, total: data.length });
});

router.get('/export/:format', auth, requirePermission('deces', 'exporter'), async (req, res) => {
  const db = read();
  const data = filterData(db, req.query);
  const format = req.params.format;

  if (format === 'csv') {
    const csv = toCSV(data, EXPORT_COLUMNS);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="deces_${Date.now()}.csv"`);
    return res.send('\uFEFF' + csv);
  }
  if (format === 'xlsx') {
    const buffer = await toXLSX(data, EXPORT_COLUMNS, 'Décès', 'Registre des actes de décès');
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="deces_${Date.now()}.xlsx"`);
    return res.send(buffer);
  }
  res.status(400).json({ message: 'Format invalide. Utilisez csv ou xlsx.' });
});

router.get('/:id/imprimer', auth, requirePermission('deces', 'imprimer'), (req, res) => {
  const db = read();
  const acte = db.deces.find(d => d.id === req.params.id);
  if (!acte) return res.status(404).json({ message: 'Acte non trouvé' });

  const pdfDoc = generateDecesPDF(acte);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="acte_deces_${acte.numero}.pdf"`);
  pdfDoc.pipe(res);
  pdfDoc.end();
});

router.get('/:id', auth, requirePermission('deces', 'voir'), (req, res) => {
  const db = read();
  const item = db.deces.find(d => d.id === req.params.id);
  if (!item) return res.status(404).json({ message: 'Non trouvé' });
  res.json(item);
});

router.post('/', auth, requirePermission('deces', 'creer'), (req, res) => {
  const db = read();
  const nouveau = { id: uuidv4(), ...req.body, statut: 'en_cours', created_at: new Date().toISOString() };
  db.deces.unshift(nouveau);
  write(db);
  res.status(201).json(nouveau);
});

router.put('/:id', auth, requirePermission('deces', 'modifier'), (req, res) => {
  const db = read();
  const idx = db.deces.findIndex(d => d.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Non trouvé' });
  db.deces[idx] = { ...db.deces[idx], ...req.body };
  write(db);
  res.json(db.deces[idx]);
});

router.delete('/:id', auth, requirePermission('deces', 'supprimer'), (req, res) => {
  const db = read();
  db.deces = db.deces.filter(d => d.id !== req.params.id);
  write(db);
  res.json({ message: 'Supprimé' });
});

module.exports = router;
