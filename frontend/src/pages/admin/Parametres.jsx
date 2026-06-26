import { useState, useEffect } from 'react';
import { Bug, Lightbulb, Heart, MessageCircle, Star, User } from 'lucide-react';
import MainLayout from '../../components/layout/MainLayout';
import PermissionsMatrix from '../../components/admin/PermissionsMatrix';
import Can from '../../components/ui/Can';
import api from '../../api/axios';

const TYPE_META = {
  bug: { label: 'Bug', icon: <Bug size={15} />, color: '#dc2626', bg: '#fee2e2' },
  suggestion: { label: 'Suggestion', icon: <Lightbulb size={15} />, color: '#d97706', bg: '#fef3c7' },
  eloge: { label: 'Compliment', icon: <Heart size={15} />, color: '#16a34a', bg: '#dcfce7' },
  autre: { label: 'Autre', icon: <MessageCircle size={15} />, color: '#2563eb', bg: '#dbeafe' },
};

export default function Parametres() {
  const [tab, setTab] = useState('general');
  const [feedbacks, setFeedbacks] = useState([]);

  useEffect(() => {
    if (tab === 'feedback') {
      api.get('/feedback').then((res) => setFeedbacks(res.data.data));
    }
  }, [tab]);

  return (
    <MainLayout title="Paramètres" breadcrumb="Administration">
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Paramètres du système</h1>
            <p className="page-subtitle">Configuration générale, rôles et retours des utilisateurs</p>
          </div>
        </div>

        <div className="tabs">
          <div className={`tab ${tab === 'general' ? 'active' : ''}`} onClick={() => setTab('general')}>Général</div>
          <Can module="parametres" action="modifier">
            <div className={`tab ${tab === 'permissions' ? 'active' : ''}`} onClick={() => setTab('permissions')}>Rôles & Permissions</div>
          </Can>
          <div className={`tab ${tab === 'feedback' ? 'active' : ''}`} onClick={() => setTab('feedback')}>
            Retours utilisateurs <span className="tab-count">{feedbacks.length || ''}</span>
          </div>
          <div className={`tab ${tab === 'securite' ? 'active' : ''}`} onClick={() => setTab('securite')}>Sécurité</div>
        </div>

        {tab === 'general' && (
          <div className="card">
            <div className="card-header"><h3>Informations générales</h3></div>
            <div className="card-body">
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Nom de l'institution</label>
                  <input className="form-control" defaultValue="Direction Générale de l'État Civil" />
                </div>
                <div className="form-group">
                  <label className="form-label">Pays</label>
                  <input className="form-control" defaultValue="CAMEROUN" />
                </div>
              </div>
              <button className="btn btn-primary">Enregistrer les modifications</button>
            </div>
          </div>
        )}

        {tab === 'permissions' && (
          <Can module="parametres" action="modifier" fallback={
            <div className="empty-state"><p>Vous n'avez pas la permission de gérer les rôles</p></div>
          }>
            <PermissionsMatrix />
          </Can>
        )}

        {tab === 'feedback' && (
          <div className="card">
            <div className="card-header"><h3>Retours et suggestions des utilisateurs</h3></div>
            {feedbacks.length === 0 ? (
              <div className="empty-state"><p>Aucun retour utilisateur pour le moment</p></div>
            ) : (
              <div>
                {feedbacks.map((f) => {
                  const meta = TYPE_META[f.type] || TYPE_META.autre;
                  return (
                    <div key={f.id} style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span style={{
                            display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px',
                            borderRadius: 20, background: meta.bg, color: meta.color, fontSize: 12, fontWeight: 500
                          }}>
                            {meta.icon} {meta.label}
                          </span>
                          {f.note && (
                            <span style={{ display: 'flex', gap: 1 }}>
                              {[1,2,3,4,5].map(n => <Star key={n} size={13} fill={n <= f.note ? '#c9a84c' : 'none'} color={n <= f.note ? '#c9a84c' : '#cbd5e1'} />)}
                            </span>
                          )}
                        </div>
                        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{formatDate(f.created_at)}</span>
                      </div>
                      <p style={{ fontSize: 13, color: 'var(--text-primary)', marginBottom: 6 }}>{f.message}</p>
                      <div style={{ display: 'flex', gap: 12, fontSize: 11, color: 'var(--text-muted)' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><User size={11} /> {f.user_nom}</span>
                        <span>Page : {f.page}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === 'securite' && (
          <div className="card">
            <div className="card-header"><h3>Sécurité</h3></div>
            <div className="card-body">
              <div className="form-group">
                <label className="form-label">Mot de passe actuel</label>
                <input type="password" className="form-control" />
              </div>
              <div className="form-group">
                <label className="form-label">Nouveau mot de passe</label>
                <input type="password" className="form-control" />
              </div>
              <button className="btn btn-primary">Mettre à jour le mot de passe</button>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}

function formatDate(d) {
  if (!d) return '-';
  return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}
