const { read } = require('../db/db');

// Usage: requirePermission('naissances', 'creer')
function requirePermission(module, action) {
  return (req, res, next) => {
    const db = read();
    const perms = db.permissions || {};
    const rolePerms = perms[req.user.role];

    // Si aucune matrice définie pour ce rôle, on bloque par sécurité (sauf Administrateur)
    if (!rolePerms) {
      if (req.user.role === 'Administrateur') return next();
      return res.status(403).json({ message: 'Aucune permission définie pour ce rôle' });
    }

    const modulePerms = rolePerms[module];
    if (!modulePerms || !modulePerms[action]) {
      return res.status(403).json({
        message: `Action non autorisée : votre rôle (${req.user.role}) n'a pas la permission "${action}" sur le module "${module}"`
      });
    }
    next();
  };
}

module.exports = { requirePermission };
