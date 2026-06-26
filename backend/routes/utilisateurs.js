const router = require('express').Router();
const auth = require('../middleware/auth');
const { requirePermission } = require('../middleware/permissions');
const { read, write } = require('../db/db');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

router.get('/', auth, requirePermission('utilisateurs', 'voir'), (req, res) => {
  const db = read();
  const data = db.utilisateurs.map(({ password, ...u }) => u);
  res.json({ data, total: data.length });
});

router.post('/', auth, requirePermission('utilisateurs', 'creer'), (req, res) => {
  const db = read();
  const { nom, email, role, commune, password } = req.body;
  if (db.utilisateurs.find(u => u.email === email))
    return res.status(400).json({ message: 'Email déjà utilisé' });
  const nouveau = { id: uuidv4(), nom, email, role, commune, statut: 'actif', password: bcrypt.hashSync(password, 10), created_at: new Date().toISOString() };
  db.utilisateurs.push(nouveau);
  write(db);
  const { password: _, ...safe } = nouveau;
  res.status(201).json(safe);
});

router.put('/:id', auth, requirePermission('utilisateurs', 'modifier'), (req, res) => {
  const db = read();
  const idx = db.utilisateurs.findIndex(u => u.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Non trouvé' });
  const { password, ...rest } = req.body;
  db.utilisateurs[idx] = { ...db.utilisateurs[idx], ...rest };
  if (password) db.utilisateurs[idx].password = bcrypt.hashSync(password, 10);
  write(db);
  const { password: _, ...safe } = db.utilisateurs[idx];
  res.json(safe);
});

router.delete('/:id', auth, requirePermission('utilisateurs', 'supprimer'), (req, res) => {
  const db = read();
  db.utilisateurs = db.utilisateurs.filter(u => u.id !== req.params.id);
  write(db);
  res.json({ message: 'Supprimé' });
});

module.exports = router;
