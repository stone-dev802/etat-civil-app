const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// DB init
const dbPath = path.join(__dirname, 'db', 'data.json');
if (!fs.existsSync(path.join(__dirname, 'db'))) fs.mkdirSync(path.join(__dirname, 'db'));
if (!fs.existsSync(dbPath)) {
  const { seedData } = require('./db/seed');
  fs.writeFileSync(dbPath, JSON.stringify(seedData(), null, 2));
}

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/naissances', require('./routes/naissances'));
app.use('/api/mariages', require('./routes/mariages'));
app.use('/api/deces', require('./routes/deces'));
app.use('/api/demandes', require('./routes/demandes'));
app.use('/api/delivrances', require('./routes/delivrances'));
app.use('/api/utilisateurs', require('./routes/utilisateurs'));
app.use('/api/feedback', require('./routes/feedback'));
app.use('/api/permissions', require('./routes/permissions'));

app.get('/api/health', (req, res) => res.json({ status: 'OK', timestamp: new Date() }));

app.listen(PORT, () => console.log(`🚀 Serveur démarré sur le port ${PORT}`));
