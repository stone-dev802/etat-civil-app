import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from './AuthContext';

const PermissionsContext = createContext();

export function PermissionsProvider({ children }) {
  const { user } = useAuth();
  const [permissions, setPermissions] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchPermissions = useCallback(() => {
    if (!user) { setPermissions(null); setLoading(false); return; }
    setLoading(true);
    api.get('/permissions/me')
      .then((res) => setPermissions(res.data.permissions))
      .catch(() => setPermissions({}))
      .finally(() => setLoading(false));
  }, [user]);

  useEffect(() => { fetchPermissions(); }, [fetchPermissions]);

  // can('naissances', 'creer') -> true/false
  const can = (module, action) => {
    if (!permissions) return false;
    const mod = permissions[module];
    if (!mod) return false;
    return !!mod[action];
  };

  return (
    <PermissionsContext.Provider value={{ permissions, can, loading, refresh: fetchPermissions }}>
      {children}
    </PermissionsContext.Provider>
  );
}

export const usePermissions = () => useContext(PermissionsContext);
