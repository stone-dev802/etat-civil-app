import { useState, useEffect } from 'react';
import { Download, Plus, FileText, Star, AlertCircle, User, Check } from 'lucide-react';
import MainLayout from '../../components/layout/MainLayout';
import ExportMenu from '../../components/ui/ExportMenu';
import Can from '../../components/ui/Can';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';

const TABS = [
  { key: '', label: 'Toutes' },
  { key: 'en_cours', label: 'En cours' },
  { key: 'en_attente', label: 'En attente' },
  { key: 'rejete', label: 'Rejetées' },
];

export default function Demandes() {
  const [all, setAll] = useState([]);
  const [meta, setMeta] = useState({ total: 0, en_cours: 0, en_attente: 0, rejete: 0 });
  const [tab, setTab] = useState('');
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const fetchData = () => {
    setLoading(true);
    api.get('/demandes').then((res) => {
      setAll(res.data.data);
      setMeta(res.data);
      if (res.data.data.length && !selected) setSelected(res.data.data[0]);
    }).catch((err) => { if (err.response?.status !== 403) showToast('Erreur lors du chargement', 'error'); }).finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const filtered = tab ? all.filter((d) => d.statut === tab) : all;

  const updateStatut = async (id, statut) => {
    try {
      const res = await api.put(`/demandes/${id}`, { statut });
      showToast(statut === 'valide' ? 'Demande validée avec succès' : 'Statut mis à jour', 'success');
      setSelected(res.data);
      fetchData();
    } catch {
      showToast('Erreur lors de la mise à jour', 'error');
    }
  };

  const iconForType = (type) => {
    if (type === 'Naissance') return <FileText size={16} color="#2563eb" />;
    if (type === 'Mariage') return <Star size={16} color="#d97706" />;
    return <AlertCircle size={16} color="#dc2626" />;
  };

  return (
    <MainLayout title="Gestion des demandes" breadcrumb="Demandes">
      <div style={{ display: 'flex', height: 'calc(100vh - 64px)' }}>
        {/* Left list */}
        <div style={{ flex: 1, maxWidth: 640, padding: 24, overflowY: 'auto', borderRight: '1px solid var(--border)' }}>
          <div className="page-header" style={{ marginBottom: 20 }}>
            <div>
              <h1 className="page-title" style={{ fontSize: 19 }}>Demandes en cours</h1>
              <p className="page-subtitle">{meta.total} demandes actives · {meta.en_attente} en attente d'action</p>
            </div>
            <div className="page-actions">
              <ExportMenu resource="demandes" label="Exporter" />
              <Can module="demandes" action="creer">
                <button className="btn btn-primary btn-sm"><Plus size={14} /> Nouvelle demande</button>
              </Can>
            </div>
          </div>

          <div className="tabs">
            {TABS.map((t) => (
              <div key={t.key} className={`tab ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>
                {t.label} <span className="tab-count">{t.key === '' ? meta.total : t.key === 'en_cours' ? meta.en_cours : t.key === 'en_attente' ? meta.en_attente : meta.rejete}</span>
              </div>
            ))}
          </div>

          {loading ? <div className="spinner" /> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {filtered.map((d) => (
                <div
                  key={d.id}
                  onClick={() => setSelected(d)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 12, padding: 14,
                    border: `1.5px solid ${selected?.id === d.id ? 'var(--gold)' : 'var(--border)'}`,
                    borderRadius: 10, cursor: 'pointer',
                    background: selected?.id === d.id ? '#fdf8ec' : '#fff',
                  }}
                >
                  <div style={{
                    width: 38, height: 38, borderRadius: 8,
                    background: d.type_acte === 'Naissance' ? '#dbeafe' : d.type_acte === 'Mariage' ? '#fef3c7' : '#fee2e2',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                  }}>
                    {iconForType(d.type_acte)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 600 }}>{d.type_document} – {d.type_acte}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>N° {d.numero}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{d.requerant_nom}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className={`badge badge-${d.statut}`}>
                      {{ valide: 'Validée', en_cours: 'En cours', en_attente: 'En attente', rejete: 'Rejetée' }[d.statut]}
                    </span>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>{formatDate(d.date_reception)}</div>
                  </div>
                </div>
              ))}
              {filtered.length === 0 && <div className="empty-state"><p>Aucune demande dans cette catégorie</p></div>}
            </div>
          )}
        </div>

        {/* Right detail panel */}
        <div style={{ flex: 1, background: 'var(--navy-dark)', color: '#fff', padding: 28, overflowY: 'auto' }}>
          {selected ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                <div>
                  <div style={{ fontSize: 11, letterSpacing: '0.08em', color: 'var(--gold)', fontWeight: 600, marginBottom: 8 }}>
                    DEMANDE · {selected.type_acte?.toUpperCase()} · {selected.type_document?.toUpperCase()}
                  </div>
                  <h2 style={{ fontSize: 19, fontWeight: 600, lineHeight: 1.3 }}>
                    Demande de {selected.type_document?.toLowerCase()} d'acte de {selected.type_acte?.toLowerCase()}
                  </h2>
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 8 }}>
                    N° {selected.numero} · Reçue le {formatDate(selected.date_reception)} à {selected.heure_reception}
                  </div>
                </div>
                <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <User size={20} color="rgba(255,255,255,0.6)" />
                </div>
              </div>

              <div className="detail-section">
                <div className="detail-section-title">INFORMATIONS DU REQUÉRANT</div>
                <DetailRow k="Nom complet" v={selected.requerant_nom} />
                <DetailRow k="Téléphone" v={selected.requerant_telephone} />
                <DetailRow k="Email" v={selected.requerant_email} />
                <DetailRow k="Lien avec l'acte" v={selected.lien_acte} />
                <DetailRow k="Pièce d'identité" v={selected.piece_identite} />
              </div>

              <div className="detail-section">
                <div className="detail-section-title">ACTE DEMANDÉ</div>
                <DetailRow k="Type de document" v={selected.type_document} />
                <DetailRow k="Type d'acte" v={`Acte de ${selected.type_acte?.toLowerCase()}`} />
                <DetailRow k="Titulaire de l'acte" v={selected.titulaire} />
                <DetailRow k="Date de naissance" v={selected.date_naissance_titulaire} />
                <DetailRow k="Commune" v={selected.commune_acte} />
                <DetailRow k="N° acte de référence" v={selected.numero_acte_ref} />
              </div>

              <div className="detail-section">
                <div className="detail-section-title">SUIVI DU TRAITEMENT</div>
                <div className="timeline">
                  <TimelineItem status="done" title="Demande reçue" sub="Enregistrée dans le système" time={`${formatDate(selected.date_reception)} · ${selected.heure_reception}`} hasLine />
                  <TimelineItem status="done" title="Vérification des pièces" sub="Documents conformes" time="—" hasLine />
                  <TimelineItem
                    status={selected.statut === 'valide' ? 'done' : selected.statut === 'rejete' ? 'pending' : 'current'}
                    title="Traitement en cours"
                    sub={selected.statut === 'valide' ? 'Validé par l\'officier' : selected.statut === 'rejete' ? 'Rejeté' : 'En attente de validation officier'}
                    time={selected.statut === 'en_cours' ? 'En cours' : '—'}
                  />
                </div>
              </div>

              {(selected.statut === 'en_cours' || selected.statut === 'en_attente') && (
                <Can module="demandes" action="valider" fallback={
                  <div style={{ marginTop: 24, padding: 12, background: 'rgba(255,255,255,0.05)', borderRadius: 8, fontSize: 12, color: 'rgba(255,255,255,0.5)', textAlign: 'center' }}>
                    Votre rôle ne permet pas de valider ou rejeter une demande
                  </div>
                }>
                  <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
                    <button className="btn btn-gold" style={{ flex: 1, justifyContent: 'center' }} onClick={() => updateStatut(selected.id, 'valide')}>
                      <Check size={15} /> Valider la demande
                    </button>
                    <button className="btn btn-outline" style={{ flex: 1, justifyContent: 'center', color: '#fff', borderColor: 'rgba(255,255,255,0.2)', background: 'transparent' }} onClick={() => updateStatut(selected.id, 'rejete')}>
                      Rejeter
                    </button>
                  </div>
                </Can>
              )}
            </>
          ) : (
            <div className="empty-state" style={{ color: 'rgba(255,255,255,0.5)' }}><p>Sélectionnez une demande pour voir le détail</p></div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}

function DetailRow({ k, v }) {
  return (
    <div className="detail-row">
      <span className="detail-key" style={{ color: 'rgba(255,255,255,0.5)' }}>{k}</span>
      <span className="detail-val" style={{ color: '#fff' }}>{v || '-'}</span>
    </div>
  );
}

function TimelineItem({ status, title, sub, time, hasLine }) {
  return (
    <div className="timeline-item">
      {hasLine && <div className="timeline-line" style={{ background: 'rgba(255,255,255,0.15)' }} />}
      <div className={`timeline-icon ${status}`}>
        {status === 'done' ? <Check size={15} /> : status === 'current' ? <span style={{ width: 8, height: 8, background: '#fff', borderRadius: '50%' }} /> : null}
      </div>
      <div className="timeline-content">
        <div className="timeline-title" style={{ color: '#fff' }}>{title}</div>
        <div className="timeline-sub" style={{ color: 'rgba(255,255,255,0.5)' }}>{sub}</div>
        <div className="timeline-time">{time}</div>
      </div>
    </div>
  );
}

function formatDate(d) {
  if (!d) return '-';
  return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}
