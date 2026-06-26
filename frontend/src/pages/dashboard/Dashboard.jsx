import { useState, useEffect } from 'react';
import { FileText, Clock, Star, AlertCircle, ArrowRight, Plus, UserPlus, FileSignature, XCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import MainLayout from '../../components/layout/MainLayout';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/dashboard/stats').then((res) => setStats(res.data)).finally(() => setLoading(false));
  }, []);

  const iconFor = (type) => {
    switch (type) {
      case 'naissance': return <FileText size={16} color="#2563eb" />;
      case 'demande': return <Star size={16} color="#16a34a" />;
      case 'mariage': return <FileSignature size={16} color="#d97706" />;
      case 'rejet': return <XCircle size={16} color="#dc2626" />;
      default: return <UserPlus size={16} color="#64748b" />;
    }
  };
  const bgFor = (type) => {
    switch (type) {
      case 'naissance': return '#dbeafe';
      case 'demande': return '#dcfce7';
      case 'mariage': return '#fef3c7';
      case 'rejet': return '#fee2e2';
      default: return '#f1f5f9';
    }
  };

  return (
    <MainLayout title="Tableau de bord">
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Bienvenue, {user?.nom || 'Admin Demo'} !</h1>
            <p className="page-subtitle">Voici un aperçu de votre activité d'état civil</p>
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/registres/naissances')}>
            <Plus size={16} /> Nouvel acte
          </button>
        </div>

        {loading || !stats ? (
          <div className="spinner" />
        ) : (
          <>
            <div className="stats-grid">
              <StatCard icon={<FileText size={20} color="#2563eb" />} bg="#dbeafe" value={stats.totalActes.toLocaleString('fr-FR')} label="Actes enregistrés" trend="+12.5%" up />
              <StatCard icon={<Clock size={20} color="#d97706" />} bg="#fef3c7" value={stats.demandesEnCours} label="Demandes en cours" trend="+8.3%" up />
              <StatCard icon={<Star size={20} color="#16a34a" />} bg="#dcfce7" value={stats.piecesDelivrees} label="Pièces délivrées" trend="+15.2%" up />
              <StatCard icon={<AlertCircle size={20} color="#dc2626" />} bg="#fee2e2" value={stats.rejetsAnomalies} label="Rejets / Anomalies" trend="-3.7%" up={false} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 16 }}>
              <div className="card">
                <div className="card-header">
                  <h3>Évolution des enregistrements</h3>
                  <a href="#" style={{ fontSize: 12, color: 'var(--gold)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4 }}>
                    Voir rapport <ArrowRight size={13} />
                  </a>
                </div>
                <div className="card-body" style={{ height: 280 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.evolution}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="mois" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Bar dataKey="naissances" name="Naissances" fill="#0f1f3d" radius={[3,3,0,0]} />
                      <Bar dataKey="mariages" name="Mariages" fill="#c9a84c" radius={[3,3,0,0]} />
                      <Bar dataKey="deces" name="Décès" fill="#cbd5e1" radius={[3,3,0,0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <h3>Activités récentes</h3>
                  <a href="#" style={{ fontSize: 12, color: 'var(--gold)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4 }}>
                    Voir tout <ArrowRight size={13} />
                  </a>
                </div>
                <div style={{ padding: '4px 0' }}>
                  {stats.activitesRecentes.map((a) => (
                    <div key={a.id} style={{
                      display: 'flex', alignItems: 'center', gap: 12, padding: '12px 20px',
                      borderBottom: '1px solid #f1f5f9'
                    }}>
                      <div style={{
                        width: 34, height: 34, borderRadius: 8, background: bgFor(a.type),
                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                      }}>
                        {iconFor(a.type)}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>{a.titre}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{a.detail}</div>
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{a.heure}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </MainLayout>
  );
}

function StatCard({ icon, bg, value, label, trend, up }) {
  return (
    <div className="stat-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div className="stat-icon" style={{ background: bg }}>{icon}</div>
        <span style={{
          fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 20,
          background: up ? '#dcfce7' : '#fee2e2', color: up ? '#16a34a' : '#dc2626'
        }}>
          {trend}
        </span>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}
