import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { PermissionsProvider } from './context/PermissionsContext';
import ProtectedRoute from './components/ProtectedRoute';
import RequirePermission from './components/RequirePermission';

import Login from './pages/auth/Login';
import Dashboard from './pages/dashboard/Dashboard';
import Naissances from './pages/registres/Naissances';
import Mariages from './pages/registres/Mariages';
import Deces from './pages/registres/Deces';
import Demandes from './pages/demandes/Demandes';
import Delivrances from './pages/delivrances/Delivrances';
import Archives from './pages/archives/Archives';
import Statistiques from './pages/statistiques/Statistiques';
import Utilisateurs from './pages/admin/Utilisateurs';
import Parametres from './pages/admin/Parametres';

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <PermissionsProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/" element={<ProtectedRoute><RequirePermission module="dashboard"><Dashboard /></RequirePermission></ProtectedRoute>} />
              <Route path="/registres/naissances" element={<ProtectedRoute><RequirePermission module="naissances"><Naissances /></RequirePermission></ProtectedRoute>} />
              <Route path="/registres/mariages" element={<ProtectedRoute><RequirePermission module="mariages"><Mariages /></RequirePermission></ProtectedRoute>} />
              <Route path="/registres/deces" element={<ProtectedRoute><RequirePermission module="deces"><Deces /></RequirePermission></ProtectedRoute>} />
              <Route path="/demandes" element={<ProtectedRoute><RequirePermission module="demandes"><Demandes /></RequirePermission></ProtectedRoute>} />
              <Route path="/delivrances" element={<ProtectedRoute><RequirePermission module="delivrances"><Delivrances /></RequirePermission></ProtectedRoute>} />
              <Route path="/archives" element={<ProtectedRoute><RequirePermission module="archives"><Archives /></RequirePermission></ProtectedRoute>} />
              <Route path="/statistiques" element={<ProtectedRoute><RequirePermission module="statistiques"><Statistiques /></RequirePermission></ProtectedRoute>} />
              <Route path="/utilisateurs" element={<ProtectedRoute><RequirePermission module="utilisateurs"><Utilisateurs /></RequirePermission></ProtectedRoute>} />
              <Route path="/parametres" element={<ProtectedRoute><RequirePermission module="parametres"><Parametres /></RequirePermission></ProtectedRoute>} />
            </Routes>
          </BrowserRouter>
        </PermissionsProvider>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
