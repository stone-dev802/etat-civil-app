const router = require('express').Router();
const auth = require('../middleware/auth');
const { requirePermission } = require('../middleware/permissions');
const { read, write } = require('../db/db');
const { v4: uuidv4 } = require('uuid');
const { toCSV, toXLSX } = require('../utils/export');
const { generateMariagePDF } = require('../utils/printActe');

const EXPORT_COLUMNS = [
  { key: 'numero', label: 'N° Acte', width: 16 },
  { key: 'date_mariage', label: 'Date', width: 14 },
  { key: 'epoux_nom', label: 'Nom Époux', width: 18 },
  { key: 'epoux_prenom', label: 'Prénom Époux', width: 18 },
  { key: 'epouse_nom', label: 'Nom Épouse', width: 18 },
  { key: 'epouse_prenom', label: 'Prénom Épouse', width: 18 },
  { key: 'lieu', label: 'Lieu', width: 16 },
  { key: 'commune', label: 'Commune', width: 16 },
  { key: 'statut', label: 'Statut', width: 12 },
];

function filterData(db, query) {
  let data = db.mariages;
  if (query.statut) data = data.filter(m => m.statut === query.statut);
  if (query.search) {
    const s = query.search.toLowerCase();
    data = data.filter(m => m.epoux_nom.toLowerCase().includes(s) || m.epouse_nom.toLowerCase().includes(s) || m.numero.includes(s));
  }
  return data;
}

router.get('/', auth, requirePermission('mariages', 'voir'), (req, res) => {
  const db = read();
  const data = filterData(db, req.query);
  res.json({ data, total: data.length });
});

router.get('/export/:format', auth, requirePermission('mariages', 'exporter'), async (req, res) => {
  const db = read();
  const data = filterData(db, req.query);
  const format = req.params.format;

  if (format === 'csv') {
    const csv = toCSV(data, EXPORT_COLUMNS);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="mariages_${Date.now()}.csv"`);
    return res.send('\uFEFF' + csv);
  }
  if (format === 'xlsx') {
    const buffer = await toXLSX(data, EXPORT_COLUMNS, 'Mariages', 'Registre des actes de mariage');
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="mariages_${Date.now()}.xlsx"`);
    return res.send(buffer);
  }
  res.status(400).json({ message: 'Format invalide. Utilisez csv ou xlsx.' });
});

router.get('/:id/imprimer', auth, requirePermission('mariages', 'imprimer'), (req, res) => {
  const db = read();
  const acte = db.mariages.find(m => m.id === req.params.id);
  if (!acte) return res.status(404).json({ message: 'Acte non trouvé' });

  const pdfDoc = generateMariagePDF(acte);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="acte_mariage_${acte.numero}.pdf"`);
  pdfDoc.pipe(res);
  pdfDoc.end();
});

router.get('/:id', auth, requirePermission('mariages', 'voir'), (req, res) => {
  const db = read();
  const item = db.mariages.find(m => m.id === req.params.id);
  if (!item) return res.status(404).json({ message: 'Non trouvé' });
  res.json(item);
});

router.post('/', auth, requirePermission('mariages', 'creer'), (req, res) => {
  const db = read();
  const nouveau = { id: uuidv4(), ...req.body, statut: 'en_cours', created_at: new Date().toISOString() };
  db.mariages.unshift(nouveau);
  write(db);
  res.status(201).json(nouveau);
});

router.put('/:id', auth, requirePermission('mariages', 'modifier'), (req, res) => {
  const db = read();
  const idx = db.mariages.findIndex(m => m.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Non trouvé' });
  db.mariages[idx] = { ...db.mariages[idx], ...req.body };
  write(db);
  res.json(db.mariages[idx]);
});

router.delete('/:id', auth, requirePermission('mariages', 'supprimer'), (req, res) => {
  const db = read();
  db.mariages = db.mariages.filter(m => m.id !== req.params.id);
  write(db);
  res.json({ message: 'Supprimé' });
});

module.exports = router;
