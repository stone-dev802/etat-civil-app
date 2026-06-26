import { useState, useEffect } from 'react';
import { Search, Archive as ArchiveIcon, Baby, Heart, Cross } from 'lucide-react';
import MainLayout from '../../components/layout/MainLayout';
import api from '../../api/axios';

export default function Archives() {
  const [naissances, setNaissances] = useState([]);
  const [mariages, setMariages] = useState([]);
  const [deces, setDeces] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/naissances'), api.get('/mariages'), api.get('/deces')
    ]).then(([n, m, d]) => {
      setNaissances(n.data.data);
      setMariages(m.data.data);
      setDeces(d.data.data);
    }).finally(() => setLoading(false));
  }, []);

  const allArchives = [
    ...naissances.map(n => ({ ...n, _type: 'Naissance', _icon: <Baby size={15} color="#2563eb" />, _bg: '#dbeafe', _label: `${n.nom} ${n.prenom}`, _date: n.date_naissance })),
    ...mariages.map(m => ({ ...m, _type: 'Mariage', _icon: <Heart size={15} color="#d97706" />, _bg: '#fef3c7', _label: `${m.epoux_nom} & ${m.epouse_nom}`, _date: m.date_mariage })),
    ...deces.map(d => ({ ...d, _type: 'Décès', _icon: <Cross size={15} color="#dc2626" />, _bg: '#fee2e2', _label: `${d.nom} ${d.prenom}`, _date: d.date_deces })),
  ].sort((a, b) => new Date(b._date) - new Date(a._date));

  const filtered = search ? allArchives.filter(a => a._label.toLowerCase().includes(search.toLowerCase()) || a.numero.includes(search)) : allArchives;

  return (
    <MainLayout title="Archives">
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Archives des actes</h1>
            <p className="page-subtitle">{allArchives.length} documents archivés au total, toutes catégories confondues</p>
          </div>
        </div>

        <div className="toolbar">
          <div className="search-input-wrap">
            <Search size={16} />
            <input className="form-control search-input" placeholder="Rechercher dans toutes les archives..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>

        <div className="card">
          <div className="card-header"><h3>Tous les documents</h3></div>
          {loading ? <div className="spinner" /> : filtered.length === 0 ? (
            <div className="empty-state"><ArchiveIcon size={32} /><p>Aucun document archivé trouvé</p></div>
          ) : (
            <div className="table-wrapper">
              <table className="table">
                <thead><tr><th>Type</th><th>N° Acte</th><th>Désignation</th><th>Date</th><th>Lieu / Commune</th></tr></thead>
                <tbody>
                  {filtered.slice(0, 30).map((a, i) => (
                    <tr key={i}>
                      <td>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 20, background: a._bg, fontSize: 12, fontWeight: 500 }}>
                          {a._icon} {a._type}
                        </span>
                      </td>
                      <td style={{ fontFamily: 'monospace', color: 'var(--text-secondary)' }}>{a.numero}</td>
                      <td style={{ fontWeight: 600 }}>{a._label}</td>
                      <td>{formatDate(a._date)}</td>
                      <td>{a.commune || a.lieu}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}

function formatDate(d) {
  if (!d) return '-';
  return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}
