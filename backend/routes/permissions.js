const router = require('express').Router();
const auth = require('../middleware/auth');
const { requirePermission } = require('../middleware/permissions');
const { read, write } = require('../db/db');
const { MODULES, ACTIONS, defaultPermissions } = require('../db/permissions');

// GET la matrice complète + métadonnées (modules/actions disponibles)
router.get('/', auth, (req, res) => {
  const db = read();
  res.json({ permissions: db.permissions || {}, modules: MODULES, actions: ACTIONS });
});

// GET les permissions de l'utilisateur connecté uniquement (pour adapter l'UI côté front)
router.get('/me', auth, (req, res) => {
  const db = read();
  const rolePerms = (db.permissions || {})[req.user.role] || {};
  res.json({ role: req.user.role, permissions: rolePerms });
});

// PUT met à jour la matrice complète (réservé Administrateur)
router.put('/', auth, requirePermission('parametres', 'modifier'), (req, res) => {
  const db = read();
  db.permissions = req.body.permissions;
  write(db);
  res.json({ message: 'Permissions mises à jour', permissions: db.permissions });
});

// POST réinitialise aux valeurs par défaut (réservé Administrateur)
router.post('/reset', auth, requirePermission('parametres', 'modifier'), (req, res) => {
  const db = read();
  db.permissions = defaultPermissions();
  write(db);
  res.json({ message: 'Permissions réinitialisées', permissions: db.permissions });
});

module.exports = router;
