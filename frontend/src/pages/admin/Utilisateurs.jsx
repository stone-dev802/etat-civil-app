import { useState, useEffect } from 'react';
import { Search, Plus, Pencil, Trash2, X } from 'lucide-react';
import MainLayout from '../../components/layout/MainLayout';
import Badge from '../../components/ui/Badge';
import ConfirmModal from '../../components/ui/ConfirmModal';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';

export default function Utilisateurs() {
  const [all, setAll] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [form, setForm] = useState({ nom: '', email: '', role: 'Agent', commune: '', password: '' });
  const { showToast } = useToast();

  const fetchData = () => {
    setLoading(true);
    api.get('/utilisateurs').then((res) => setAll(res.data.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const filtered = search ? all.filter((u) => u.nom.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())) : all;

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/utilisateurs', form);
      showToast('Utilisateur créé avec succès', 'success');
      setShowForm(false);
      setForm({ nom: '', email: '', role: 'Agent', commune: '', password: '' });
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Erreur lors de la création', 'error');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/utilisateurs/${toDelete.id}`);
      showToast('Utilisateur supprimé', 'success');
      setToDelete(null);
      fetchData();
    } catch {
      showToast('Erreur lors de la suppression', 'error');
    }
  };

  const toggleStatut = async (u) => {
    try {
      const newStatut = u.statut === 'actif' ? 'inactif' : 'actif';
      await api.put(`/utilisateurs/${u.id}`, { statut: newStatut });
      showToast(`Compte ${newStatut === 'actif' ? 'activé' : 'désactivé'}`, 'success');
      fetchData();
    } catch {
      showToast('Erreur lors de la mise à jour', 'error');
    }
  };

  return (
    <MainLayout title="Utilisateurs" breadcrumb="Administration">
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Gestion des utilisateurs</h1>
            <p className="page-subtitle">{all.length} comptes enregistrés</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}><Plus size={15} /> Nouvel utilisateur</button>
        </div>

        <div className="toolbar">
          <div className="search-input-wrap">
            <Search size={16} />
            <input className="form-control search-input" placeholder="Rechercher par nom, email..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>

        <div className="card">
          <div className="card-header"><h3>Liste des utilisateurs</h3></div>
          {loading ? <div className="spinner" /> : (
            <div className="table-wrapper">
              <table className="table">
                <thead><tr><th>Nom</th><th>Email</th><th>Rôle</th><th>Commune</th><th>Statut</th><th>Actions</th></tr></thead>
                <tbody>
                  {filtered.map((u) => (
                    <tr key={u.id}>
                      <td style={{ fontWeight: 600 }}>{u.nom}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{u.email}</td>
                      <td>{u.role}</td>
                      <td>{u.commune}</td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <span onClick={() => toggleStatut(u)} style={{ cursor: 'pointer' }}>
                          <Badge statut={u.statut} />
                        </span>
                      </td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn-icon"><Pencil size={14} /></button>
                          <button className="btn-icon" onClick={() => setToDelete(u)}><Trash2 size={14} color="#dc2626" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Nouvel utilisateur</h2>
              <X size={18} style={{ cursor: 'pointer' }} onClick={() => setShowForm(false)} />
            </div>
            <form onSubmit={handleCreate}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Nom complet</label>
                  <input className="form-control" required value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input type="email" className="form-control" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Rôle</label>
                    <select className="form-control" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                      <option>Agent</option><option>Officier</option><option>Superviseur</option><option>Administrateur</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Commune</label>
                    <input className="form-control" required value={form.commune} onChange={(e) => setForm({ ...form, commune: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Mot de passe temporaire</label>
                  <input type="password" className="form-control" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary">Créer le compte</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toDelete && (
        <ConfirmModal
          title="Supprimer cet utilisateur ?"
          message={`Le compte de ${toDelete.nom} sera définitivement supprimé.`}
          danger
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </MainLayout>
  );
}
