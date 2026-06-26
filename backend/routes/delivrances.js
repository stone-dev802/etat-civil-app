const router = require('express').Router();
const auth = require('../middleware/auth');
const { requirePermission } = require('../middleware/permissions');
const { read, write } = require('../db/db');
const { v4: uuidv4 } = require('uuid');
const { toCSV, toXLSX } = require('../utils/export');

const EXPORT_COLUMNS = [
  { key: 'numero', label: 'N° Délivrance', width: 16 },
  { key: 'demande_numero', label: 'Demande liée', width: 16 },
  { key: 'type_document', label: 'Document', width: 22 },
  { key: 'requerant', label: 'Requérant', width: 22 },
  { key: 'date_delivrance', label: 'Date', width: 14 },
  { key: 'mode', label: 'Mode', width: 12 },
  { key: 'statut', label: 'Statut', width: 12 },
];

function filterData(db, query) {
  let data = db.delivrances;
  if (query.statut) data = data.filter(d => d.statut === query.statut);
  if (query.search) {
    const s = query.search.toLowerCase();
    data = data.filter(d => d.requerant.toLowerCase().includes(s) || d.numero.includes(s));
  }
  return data;
}

router.get('/', auth, requirePermission('delivrances', 'voir'), (req, res) => {
  const db = read();
  const data = filterData(db, req.query);
  res.json({ data, total: data.length });
});

router.get('/export/:format', auth, requirePermission('delivrances', 'exporter'), async (req, res) => {
  const db = read();
  const data = filterData(db, req.query);
  const format = req.params.format;

  if (format === 'csv') {
    const csv = toCSV(data, EXPORT_COLUMNS);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="delivrances_${Date.now()}.csv"`);
    return res.send('\uFEFF' + csv);
  }
  if (format === 'xlsx') {
    const buffer = await toXLSX(data, EXPORT_COLUMNS, 'Délivrances', 'Suivi des délivrances');
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="delivrances_${Date.now()}.xlsx"`);
    return res.send(buffer);
  }
  res.status(400).json({ message: 'Format invalide. Utilisez csv ou xlsx.' });
});

router.post('/', auth, requirePermission('delivrances', 'creer'), (req, res) => {
  const db = read();
  const num = `DEL-${new Date().getFullYear()}-${String(db.delivrances.length + 1).padStart(4, '0')}`;
  const nouveau = { id: uuidv4(), numero: num, ...req.body, statut: 'en_attente', created_at: new Date().toISOString() };
  db.delivrances.unshift(nouveau);
  write(db);
  res.status(201).json(nouveau);
});

router.put('/:id', auth, requirePermission('delivrances', 'modifier'), (req, res) => {
  const db = read();
  const idx = db.delivrances.findIndex(d => d.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Non trouvé' });
  db.delivrances[idx] = { ...db.delivrances[idx], ...req.body };
  write(db);
  res.json(db.delivrances[idx]);
});

module.exports = router;
