import { useState, useEffect } from 'react';
import { Search, FileText, Eye, Pencil, MoreVertical, Users, UserCheck, UserCheck2, Plus, Trash2 } from 'lucide-react';
import MainLayout from '../../components/layout/MainLayout';
import Badge from '../../components/ui/Badge';
import Pagination from '../../components/ui/Pagination';
import ExportMenu from '../../components/ui/ExportMenu';
import PrintButton from '../../components/ui/PrintButton';
import Can from '../../components/ui/Can';
import ConfirmModal from '../../components/ui/ConfirmModal';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import ActeFormModal from './ActeFormModal';

const PER_PAGE = 7;

export default function Naissances() {
  const [meta, setMeta] = useState({ total: 0, hommes: 0, femmes: 0, ce_mois: 0, all: [] });
  const [search, setSearch] = useState('');
  const [statut, setStatut] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [toEdit, setToEdit] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const { showToast } = useToast();

  const fetchData = () => {
    setLoading(true);
    api.get('/naissances', { params: { search, statut } })
      .then((res) => setMeta({ total: res.data.total, hommes: res.data.hommes, femmes: res.data.femmes, ce_mois: res.data.ce_mois, all: res.data.data }))
      .catch((err) => { if (err.response?.status !== 403) showToast('Erreur lors du chargement des données', 'error'); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [search, statut]);

  const all = meta.all || [];
  const totalPages = Math.max(1, Math.ceil(all.length / PER_PAGE));
  const paginated = all.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const handleCreate = async (formData) => {
    try {
      await api.post('/naissances', formData);
      showToast('Acte de naissance créé avec succès', 'success');
      setShowForm(false);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Erreur lors de la création de l\'acte', 'error');
    }
  };

  const handleUpdate = async (formData) => {
    try {
      await api.put(`/naissances/${toEdit.id}`, formData);
      showToast('Acte modifié avec succès', 'success');
      setToEdit(null);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Erreur lors de la modification de l\'acte', 'error');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/naissances/${toDelete.id}`);
      showToast('Acte supprimé', 'success');
      setToDelete(null);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Erreur lors de la suppression', 'error');
    }
  };

  return (
    <MainLayout title="Naissances" breadcrumb="Registres">
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Registre des actes de naissance</h1>
            <p className="page-subtitle">{meta.total} actes · Commune : Toutes · Année : 2026</p>
          </div>
          <div className="page-actions">
            <ExportMenu resource="naissances" params={{ search, statut }} />
            <Can module="naissances" action="creer">
              <button className="btn btn-primary" onClick={() => setShowForm(true)}><Plus size={15} /> Nouvel acte</button>
            </Can>
          </div>
        </div>

        <div className="toolbar">
          <div className="search-input-wrap">
            <Search size={16} />
            <input
              className="form-control search-input"
              placeholder="Rechercher (nom, prénom, n° acte...)"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <select className="filter-select"><option>Année : 2024</option><option>2023</option><option>2025</option></select>
          <select className="filter-select"><option>Commune : Toutes</option><option>Abidjan</option><option>Bouaké</option><option>Yamoussoukro</option></select>
          <select className="filter-select" value={statut} onChange={(e) => { setStatut(e.target.value); setPage(1); }}>
            <option value="">Tous statuts</option>
            <option value="valide">Validé</option>
            <option value="en_attente">En attente</option>
            <option value="en_cours">En cours</option>
            <option value="rejete">Rejeté</option>
          </select>
        </div>

        <div className="stats-grid">
          <MiniStat icon={<FileText size={18} color="#2563eb" />} bg="#dbeafe" value={meta.total} label="Total actes" />
          <MiniStat icon={<Users size={18} color="#2563eb" />} bg="#dbeafe" value={meta.hommes} label="Hommes" sub={meta.total ? `${((meta.hommes/meta.total)*100).toFixed(1)}%` : ''} />
          <MiniStat icon={<UserCheck size={18} color="#dc2626" />} bg="#fee2e2" value={meta.femmes} label="Femmes" sub={meta.total ? `${((meta.femmes/meta.total)*100).toFixed(1)}%` : ''} />
          <MiniStat icon={<UserCheck2 size={18} color="#16a34a" />} bg="#dcfce7" value={meta.ce_mois} label="Ce mois" sub="↑ +12%" green />
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Liste des actes de naissance</h3>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Affichage {paginated.length ? (page-1)*PER_PAGE+1 : 0} à {Math.min(page*PER_PAGE, all.length)} sur {all.length} résultats</span>
          </div>
          {loading ? <div className="spinner" /> : all.length === 0 ? (
            <div className="empty-state"><p>Aucun acte trouvé</p></div>
          ) : (
            <>
              <div className="table-wrapper">
                <table className="table">
                  <thead>
                    <tr>
                      <th>N° Acte</th><th>Date de naissance</th><th>Nom & Prénoms</th>
                      <th>Lieu de naissance</th><th>Parents</th><th>Statut</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.map((n) => (
                      <tr key={n.id}>
                        <td style={{ fontFamily: 'monospace', color: 'var(--text-secondary)' }}>{n.numero}</td>
                        <td>{formatDate(n.date_naissance)}</td>
                        <td style={{ fontWeight: 600 }}>{n.nom} {n.prenom}</td>
                        <td>{n.lieu}</td>
                        <td style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{n.pere} / {n.mere}</td>
                        <td><Badge statut={n.statut} /></td>
                        <td onClick={(e) => e.stopPropagation()}>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button className="btn-icon"><Eye size={14} /></button>
                            <Can module="naissances" action="modifier">
                              <button className="btn-icon" onClick={() => setToEdit(n)}><Pencil size={14} /></button>
                            </Can>
                            <Can module="naissances" action="imprimer">
                              <PrintButton resource="naissances" id={n.id} iconOnly />
                            </Can>
                            <Can module="naissances" action="supprimer">
                              <button className="btn-icon" onClick={() => setToDelete(n)}><Trash2 size={14} color="#dc2626" /></button>
                            </Can>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={page} totalPages={totalPages} total={all.length} perPage={PER_PAGE} onPageChange={setPage} />
            </>
          )}
        </div>
      </div>
      {showForm && <ActeFormModal type="naissance" onClose={() => setShowForm(false)} onSubmit={handleCreate} />}
      {toEdit && <ActeFormModal type="naissance" initialData={toEdit} onClose={() => setToEdit(null)} onSubmit={handleUpdate} />}
      {toDelete && (
        <ConfirmModal
          title="Supprimer cet acte ?"
          message={`L'acte de naissance N° ${toDelete.numero} (${toDelete.nom} ${toDelete.prenom}) sera définitivement supprimé.`}
          danger
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </MainLayout>
  );
}

function MiniStat({ icon, bg, value, label, sub, green }) {
  return (
    <div className="stat-card" style={{ padding: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
        <div style={{ width: 32, height: 32, borderRadius: 8, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{icon}</div>
      </div>
      <div style={{ fontSize: 24, fontWeight: 700 }}>{value}</div>
      <div style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'flex', justifyContent: 'space-between' }}>
        <span>{label}</span>
        {sub && <span style={{ color: green ? 'var(--green)' : 'var(--text-muted)' }}>{sub}</span>}
      </div>
    </div>
  );
}

function formatDate(d) {
  if (!d) return '-';
  const date = new Date(d);
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}