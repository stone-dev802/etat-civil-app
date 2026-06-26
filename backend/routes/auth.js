const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { read } = require('../db/db');
const SECRET = process.env.JWT_SECRET || 'etatcivil_secret_2024';

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  const db = read();
  const user = db.utilisateurs.find(u => u.email === email);
  if (!user || !bcrypt.compareSync(password, user.password))
    return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
  if (user.statut === 'inactif')
    return res.status(403).json({ message: 'Compte désactivé' });
  const token = jwt.sign({ id: user.id, email: user.email, nom: user.nom, role: user.role }, SECRET, { expiresIn: '8h' });
  res.json({ token, user: { id: user.id, nom: user.nom, email: user.email, role: user.role, commune: user.commune } });
});

module.exports = router;
