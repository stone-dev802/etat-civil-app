import { useState, useEffect } from 'react';
import { Search, Plus, Eye, Pencil, Trash2 } from 'lucide-react';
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

export default function Mariages() {
  const [all, setAll] = useState([]);
  const [search, setSearch] = useState('');
  const [statut, setStatut] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [toEdit, setToEdit] = useState(null);
  const { showToast } = useToast();

  const fetchData = () => {
    setLoading(true);
    api.get('/mariages', { params: { search, statut } })
      .then((res) => setAll(res.data.data))
      .catch((err) => { if (err.response?.status !== 403) showToast('Erreur lors du chargement des données', 'error'); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [search, statut]);

  const totalPages = Math.max(1, Math.ceil(all.length / PER_PAGE));
  const paginated = all.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const handleCreate = async (formData) => {
    try {
      await api.post('/mariages', formData);
      showToast('Acte de mariage créé avec succès', 'success');
      setShowForm(false);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Erreur lors de la création de l\'acte', 'error');
    }
  };

  const handleUpdate = async (formData) => {
    try {
      await api.put(`/mariages/${toEdit.id}`, formData);
      showToast('Acte modifié avec succès', 'success');
      setToEdit(null);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Erreur lors de la modification de l\'acte', 'error');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/mariages/${toDelete.id}`);
      showToast('Acte supprimé', 'success');
      setToDelete(null);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Erreur lors de la suppression', 'error');
    }
  };

  return (
    <MainLayout title="Mariages" breadcrumb="Registres">
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Registre des actes de mariage</h1>
            <p className="page-subtitle">{all.length} actes enregistrés</p>
          </div>
          <div className="page-actions">
            <ExportMenu resource="mariages" params={{ search, statut }} />
            <Can module="mariages" action="creer">
              <button className="btn btn-primary" onClick={() => setShowForm(true)}><Plus size={15} /> Nouvel acte</button>
            </Can>
          </div>
        </div>

        <div className="toolbar">
          <div className="search-input-wrap">
            <Search size={16} />
            <input className="form-control search-input" placeholder="Rechercher (époux, épouse, n° acte...)" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <select className="filter-select" value={statut} onChange={(e) => { setStatut(e.target.value); setPage(1); }}>
            <option value="">Tous statuts</option>
            <option value="valide">Validé</option>
            <option value="en_attente">En attente</option>
            <option value="en_cours">En cours</option>
          </select>
        </div>

        <div className="card">
          <div className="card-header"><h3>Liste des actes de mariage</h3></div>
          {loading ? <div className="spinner" /> : all.length === 0 ? (
            <div className="empty-state"><p>Aucun acte trouvé</p></div>
          ) : (
            <>
              <div className="table-wrapper">
                <table className="table">
                  <thead><tr><th>N° Acte</th><th>Date</th><th>Époux</th><th>Épouse</th><th>Lieu</th><th>Statut</th><th>Actions</th></tr></thead>
                  <tbody>
                    {paginated.map((m) => (
                      <tr key={m.id}>
                        <td style={{ fontFamily: 'monospace', color: 'var(--text-secondary)' }}>{m.numero}</td>
                        <td>{formatDate(m.date_mariage)}</td>
                        <td style={{ fontWeight: 600 }}>{m.epoux_nom} {m.epoux_prenom}</td>
                        <td style={{ fontWeight: 600 }}>{m.epouse_nom} {m.epouse_prenom}</td>
                        <td>{m.lieu}</td>
                        <td><Badge statut={m.statut} /></td>
                        <td onClick={(e) => e.stopPropagation()}>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button className="btn-icon"><Eye size={14} /></button>
                            <Can module="mariages" action="modifier">
                              <button className="btn-icon" onClick={() => setToEdit(m)}><Pencil size={14} /></button>
                            </Can>
                            <Can module="mariages" action="imprimer">
                              <PrintButton resource="mariages" id={m.id} iconOnly />
                            </Can>
                            <Can module="mariages" action="supprimer">
                              <button className="btn-icon" onClick={() => setToDelete(m)}><Trash2 size={14} color="#dc2626" /></button>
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
      {showForm && <ActeFormModal type="mariage" onClose={() => setShowForm(false)} onSubmit={handleCreate} />}
      {toEdit && <ActeFormModal type="mariage" initialData={toEdit} onClose={() => setToEdit(null)} onSubmit={handleUpdate} />}
      {toDelete && (
        <ConfirmModal
          title="Supprimer cet acte ?"
          message={`L'acte de mariage N° ${toDelete.numero} sera définitivement supprimé.`}
          danger
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </MainLayout>
  );
}

function formatDate(d) {
  if (!d) return '-';
  return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}