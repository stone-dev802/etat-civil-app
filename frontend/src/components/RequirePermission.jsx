import { ShieldX } from 'lucide-react';
import { usePermissions } from '../context/PermissionsContext';
import MainLayout from './layout/MainLayout';

// Bloque l'accès à une page si le rôle de l'utilisateur n'a pas la permission "voir" sur ce module.
export default function RequirePermission({ module, children }) {
  const { can, loading } = usePermissions();

  if (loading) return null;

  if (!can(module, 'voir')) {
    return (
      <MainLayout title="Accès refusé">
        <div className="page-container">
          <div className="empty-state" style={{ padding: '100px 20px' }}>
            <ShieldX size={40} color="#dc2626" style={{ marginBottom: 16 }} />
            <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>Accès refusé</p>
            <p>Votre rôle ne dispose pas de la permission nécessaire pour consulter cette page.</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  return children;
}
