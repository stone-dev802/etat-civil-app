const router = require('express').Router();
const auth = require('../middleware/auth');
const { read, write } = require('../db/db');
const { v4: uuidv4 } = require('uuid');

router.get('/', auth, (req, res) => {
  const db = read();
  res.json({ data: db.feedback, total: db.feedback.length });
});

router.post('/', auth, (req, res) => {
  const db = read();
  const nouveau = {
    id: uuidv4(),
    user_id: req.user.id,
    user_nom: req.user.nom,
    type: req.body.type, // 'bug' | 'suggestion' | 'eloge' | 'autre'
    message: req.body.message,
    page: req.body.page || '',
    note: req.body.note || null,
    statut: 'nouveau',
    created_at: new Date().toISOString()
  };
  db.feedback.unshift(nouveau);
  write(db);
  res.status(201).json(nouveau);
});

router.put('/:id', auth, (req, res) => {
  const db = read();
  const idx = db.feedback.findIndex(f => f.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Non trouvé' });
  db.feedback[idx] = { ...db.feedback[idx], ...req.body };
  write(db);
  res.json(db.feedback[idx]);
});

module.exports = router;
