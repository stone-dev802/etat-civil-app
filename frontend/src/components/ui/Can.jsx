import { usePermissions } from '../../context/PermissionsContext';

// <Can module="naissances" action="creer"><button>...</button></Can>
export default function Can({ module, action, children, fallback = null }) {
  const { can, loading } = usePermissions();
  if (loading) return null;
  return can(module, action) ? children : fallback;
}
