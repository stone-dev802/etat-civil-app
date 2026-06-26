import { useState, useEffect } from 'react';
import { Search, FileCheck2, Mail, MapPin } from 'lucide-react';
import MainLayout from '../../components/layout/MainLayout';
import Badge from '../../components/ui/Badge';
import ExportMenu from '../../components/ui/ExportMenu';
import Can from '../../components/ui/Can';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';

export default function Delivrances() {
  const [all, setAll] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    setLoading(true);
    api.get('/delivrances', { params: { search } })
      .then((res) => setAll(res.data.data))
      .catch((err) => { if (err.response?.status !== 403) showToast('Erreur lors du chargement', 'error'); })
      .finally(() => setLoading(false));
  }, [search]);

  const markDelivered = async (id) => {
    try {
      const res = await api.put(`/delivrances/${id}`, { statut: 'livre' });
      setAll((prev) => prev.map((d) => d.id === id ? res.data : d));
      showToast('Pièce marquée comme livrée', 'success');
    } catch {
      showToast('Erreur lors de la mise à jour', 'error');
    }
  };

  return (
    <MainLayout title="Délivrances">
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Délivrances de documents</h1>
            <p className="page-subtitle">{all.length} délivrances enregistrées</p>
          </div>
          <ExportMenu resource="delivrances" params={{ search }} />
        </div>

        <div className="toolbar">
          <div className="search-input-wrap">
            <Search size={16} />
            <input className="form-control search-input" placeholder="Rechercher par requérant, n° délivrance..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>

        <div className="card">
          <div className="card-header"><h3>Liste des délivrances</h3></div>
          {loading ? <div className="spinner" /> : all.length === 0 ? (
            <div className="empty-state"><p>Aucune délivrance trouvée</p></div>
          ) : (
            <div className="table-wrapper">
              <table className="table">
                <thead><tr><th>N° Délivrance</th><th>Demande liée</th><th>Document</th><th>Requérant</th><th>Date</th><th>Mode</th><th>Statut</th><th>Actions</th></tr></thead>
                <tbody>
                  {all.map((d) => (
                    <tr key={d.id}>
                      <td style={{ fontFamily: 'monospace', color: 'var(--text-secondary)' }}>{d.numero}</td>
                      <td>{d.demande_numero}</td>
                      <td>{d.type_document}</td>
                      <td style={{ fontWeight: 600 }}>{d.requerant}</td>
                      <td>{formatDate(d.date_delivrance)}</td>
                      <td>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12 }}>
                          {d.mode === 'Email' ? <Mail size={13} /> : <MapPin size={13} />} {d.mode}
                        </span>
                      </td>
                      <td><Badge statut={d.statut} /></td>
                      <td>
                        {d.statut !== 'livre' && (
                          <Can module="delivrances" action="modifier">
                            <button className="btn btn-sm btn-gold" onClick={() => markDelivered(d.id)}>
                              <FileCheck2 size={13} /> Marquer livré
                            </button>
                          </Can>
                        )}
                      </td>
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
