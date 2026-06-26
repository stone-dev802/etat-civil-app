import { useState, useEffect } from 'react';
import { Check, X, RotateCcw, Save, ShieldCheck } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import { usePermissions } from '../../context/PermissionsContext';

const MODULE_LABELS = {
  dashboard: 'Dashboard', naissances: 'Naissances', mariages: 'Mariages', deces: 'Décès',
  demandes: 'Demandes', delivrances: 'Délivrances', archives: 'Archives',
  statistiques: 'Statistiques', utilisateurs: 'Utilisateurs', parametres: 'Paramètres'
};
const ACTION_LABELS = {
  voir: 'Voir', creer: 'Créer', modifier: 'Modifier', supprimer: 'Supprimer',
  exporter: 'Exporter', imprimer: 'Imprimer', valider: 'Valider'
};

export default function PermissionsMatrix() {
  const [data, setData] = useState(null);
  const [activeRole, setActiveRole] = useState('Administrateur');
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const { showToast } = useToast();
  const { refresh } = usePermissions();

  const fetchData = () => {
    api.get('/permissions').then((res) => setData(res.data));
  };

  useEffect(() => { fetchData(); }, []);

  if (!data) return <div className="spinner" />;

  const { permissions, modules, actions } = data;
  const roles = Object.keys(permissions);

  const toggle = (module, action) => {
    setData((prev) => {
      const copy = JSON.parse(JSON.stringify(prev));
      copy.permissions[activeRole][module][action] = !copy.permissions[activeRole][module][action];
      return copy;
    });
    setDirty(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/permissions', { permissions: data.permissions });
      showToast('Permissions mises à jour avec succès', 'success');
      setDirty(false);
      refresh();
    } catch (err) {
      showToast(err.response?.data?.message || 'Erreur lors de la mise à jour', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    try {
      const res = await api.post('/permissions/reset');
      setData({ permissions: res.data.permissions, modules, actions });
      setDirty(false);
      showToast('Permissions réinitialisées aux valeurs par défaut', 'success');
      refresh();
    } catch (err) {
      showToast(err.response?.data?.message || 'Erreur lors de la réinitialisation', 'error');
    }
  };

  const isAdminRole = activeRole === 'Administrateur';

  return (
    <div className="card">
      <div className="card-header">
        <h3><ShieldCheck size={16} style={{ verticalAlign: -3, marginRight: 6, color: 'var(--gold)' }} />Permissions par rôle</h3>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-outline btn-sm" onClick={handleReset}><RotateCcw size={13} /> Réinitialiser</button>
          <button className="btn btn-gold btn-sm" onClick={handleSave} disabled={!dirty || saving}>
            <Save size={13} /> {saving ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        </div>
      </div>

      <div style={{ padding: '14px 20px 0', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {roles.map((role) => (
          <div
            key={role}
            onClick={() => setActiveRole(role)}
            style={{
              padding: '8px 16px', borderRadius: 20, fontSize: 13, fontWeight: 500, cursor: 'pointer',
              background: activeRole === role ? 'var(--navy)' : '#f4f6fb',
              color: activeRole === role ? '#fff' : 'var(--text-secondary)',
              border: activeRole === role ? '1px solid var(--navy)' : '1px solid var(--border)'
            }}
          >
            {role}
          </div>
        ))}
      </div>

      {isAdminRole && (
        <div style={{ margin: '14px 20px 0', padding: 12, background: '#fdf8ec', border: '1px solid var(--gold)', borderRadius: 8, fontSize: 12, color: '#a8872a' }}>
          Le rôle Administrateur dispose toujours de l'accès complet à toutes les fonctionnalités. Ses permissions ne peuvent pas être restreintes, pour éviter un blocage total du système.
        </div>
      )}

      <div className="table-wrapper" style={{ padding: '14px 20px 20px' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Module</th>
              {actions.map((a) => <th key={a} style={{ textAlign: 'center' }}>{ACTION_LABELS[a] || a}</th>)}
            </tr>
          </thead>
          <tbody>
            {modules.map((mod) => (
              <tr key={mod}>
                <td style={{ fontWeight: 600 }}>{MODULE_LABELS[mod] || mod}</td>
                {actions.map((action) => {
                  const checked = !!permissions[activeRole]?.[mod]?.[action];
                  return (
                    <td key={action} style={{ textAlign: 'center' }}>
                      <div
                        onClick={() => !isAdminRole && toggle(mod, action)}
                        style={{
                          width: 26, height: 26, borderRadius: 6, display: 'inline-flex',
                          alignItems: 'center', justifyContent: 'center', cursor: isAdminRole ? 'default' : 'pointer',
                          background: checked ? '#dcfce7' : '#fee2e2',
                          border: `1px solid ${checked ? '#bbf7d0' : '#fecaca'}`,
                          opacity: isAdminRole ? 0.6 : 1
                        }}
                      >
                        {checked ? <Check size={14} color="#16a34a" /> : <X size={14} color="#dc2626" />}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
