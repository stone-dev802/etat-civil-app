import { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LineChart, Line } from 'recharts';
import MainLayout from '../../components/layout/MainLayout';
import api from '../../api/axios';

const COLORS = ['#0f1f3d', '#c9a84c', '#2563eb', '#16a34a', '#dc2626'];

export default function Statistiques() {
  const [naissances, setNaissances] = useState([]);
  const [mariages, setMariages] = useState([]);
  const [deces, setDeces] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/naissances'), api.get('/mariages'), api.get('/deces')])
      .then(([n, m, d]) => { setNaissances(n.data.data); setMariages(m.data.data); setDeces(d.data.data); })
      .finally(() => setLoading(false));
  }, []);

  const repartitionType = [
    { name: 'Naissances', value: naissances.length },
    { name: 'Mariages', value: mariages.length },
    { name: 'Décès', value: deces.length },
  ];

  const repartitionCommune = Object.entries(
    [...naissances, ...mariages, ...deces].reduce((acc, item) => {
      const c = item.commune || 'Inconnue';
      acc[c] = (acc[c] || 0) + 1;
      return acc;
    }, {})
  ).map(([commune, total]) => ({ commune, total }));

  const repartitionStatut = ['valide', 'en_cours', 'en_attente', 'rejete'].map((s) => ({
    statut: { valide: 'Validé', en_cours: 'En cours', en_attente: 'En attente', rejete: 'Rejeté' }[s],
    total: [...naissances, ...mariages, ...deces].filter((i) => i.statut === s).length,
  }));

  return (
    <MainLayout title="Statistiques">
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Statistiques générales</h1>
            <p className="page-subtitle">Analyse globale des actes d'état civil enregistrés</p>
          </div>
        </div>

        {loading ? <div className="spinner" /> : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="card">
              <div className="card-header"><h3>Répartition par type d'acte</h3></div>
              <div className="card-body" style={{ height: 280 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={repartitionType} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                      {repartitionType.map((entry, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <div className="card-header"><h3>Répartition par statut</h3></div>
              <div className="card-body" style={{ height: 280 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={repartitionStatut}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="statut" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Bar dataKey="total" fill="#c9a84c" radius={[4,4,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card" style={{ gridColumn: 'span 2' }}>
              <div className="card-header"><h3>Répartition par commune</h3></div>
              <div className="card-body" style={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={repartitionCommune}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="commune" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Bar dataKey="total" fill="#0f1f3d" radius={[4,4,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
