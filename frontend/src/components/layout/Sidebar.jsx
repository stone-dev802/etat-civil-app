import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
import {
  LayoutGrid, FileStack, Baby, Heart, Cross, Clock, FileCheck2,
  Archive, BarChart3, Users, Settings, ChevronDown, Landmark, LogOut, ChevronDown as Chev
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePermissions } from '../../context/PermissionsContext';

export default function Sidebar() {
  const [registresOpen, setRegistresOpen] = useState(true);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const { can } = usePermissions();
  const location = useLocation();
  const navigate = useNavigate();
  const userMenuRef = useRef(null);

  const isRegistreActive = location.pathname.startsWith('/registres');
  const showRegistres = can('naissances', 'voir') || can('mariages', 'voir') || can('deces', 'voir');

  useEffect(() => {
    const handler = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside style={{
      width: 260, minWidth: 260, height: '100vh', background: 'var(--navy-dark)',
      display: 'flex', flexDirection: 'column', position: 'sticky', top: 0
    }}>
      {/* Logo */}
      <div style={{ padding: '22px 20px 18px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 38, height: 38, border: '2px solid var(--gold)', borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <Landmark size={20} color="var(--gold)" />
          </div>
          <div>
            <div style={{ color: 'var(--gold)', fontSize: 14, fontWeight: 600, letterSpacing: '0.03em' }}>ÉTAT CIVIL</div>
            <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: 10, letterSpacing: '0.05em' }}>GESTION DES PIÈCES</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '14px 0', overflowY: 'auto' }}>
        <div style={navSectionStyle}>TABLEAU DE BORD</div>
        {can('dashboard', 'voir') && <NavItem to="/" icon={<LayoutGrid size={17} />} label="Dashboard" exact />}

        {showRegistres && (
          <div style={{ position: 'relative' }}>
            <div
              onClick={() => setRegistresOpen(!registresOpen)}
              style={{ ...navItemStyle(isRegistreActive), justifyContent: 'space-between', cursor: 'pointer' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <FileStack size={17} />
                <span>Registres</span>
              </div>
              <ChevronDown size={14} style={{ transform: registresOpen ? 'rotate(180deg)' : 'none', transition: '0.2s' }} />
            </div>
            {registresOpen && (
              <div>
                {can('naissances', 'voir') && <SubNavItem to="/registres/naissances" icon={<Baby size={15} />} label="Naissances" />}
                {can('mariages', 'voir') && <SubNavItem to="/registres/mariages" icon={<Heart size={15} />} label="Mariages" />}
                {can('deces', 'voir') && <SubNavItem to="/registres/deces" icon={<Cross size={15} />} label="Décès" />}
              </div>
            )}
          </div>
        )}

        {can('demandes', 'voir') && <NavItem to="/demandes" icon={<Clock size={17} />} label="Demandes" />}
        {can('delivrances', 'voir') && <NavItem to="/delivrances" icon={<FileCheck2 size={17} />} label="Délivrances" />}
        {can('archives', 'voir') && <NavItem to="/archives" icon={<Archive size={17} />} label="Archives" />}
        {can('statistiques', 'voir') && <NavItem to="/statistiques" icon={<BarChart3 size={17} />} label="Statistiques" />}

        {(can('utilisateurs', 'voir') || can('parametres', 'voir')) && (
          <div style={navSectionStyle}>ADMINISTRATION</div>
        )}
        {can('utilisateurs', 'voir') && <NavItem to="/utilisateurs" icon={<Users size={17} />} label="Utilisateurs" />}
        {can('parametres', 'voir') && <NavItem to="/parametres" icon={<Settings size={17} />} label="Paramètres" />}
      </nav>

      {/* User footer */}
      <div ref={userMenuRef} style={{ position: 'relative', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <div
          onClick={() => setUserMenuOpen(!userMenuOpen)}
          style={{
            padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 10,
            cursor: 'pointer'
          }}
        >
          <div style={{
            width: 34, height: 34, borderRadius: '50%', background: 'var(--gold)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 13, fontWeight: 600, color: 'var(--navy-dark)', flexShrink: 0
          }}>
            {user?.nom ? user.nom.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase() : 'AD'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ color: 'rgba(255,255,255,0.9)', fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.nom || 'Admin Demo'}
            </div>
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11 }}>{user?.role || 'Administrateur'}</div>
          </div>
          <Chev size={14} color="rgba(255,255,255,0.4)" style={{ transform: userMenuOpen ? 'rotate(180deg)' : 'none', transition: '0.15s' }} />
        </div>

        {userMenuOpen && (
          <div style={{
            position: 'absolute', bottom: '100%', left: 12, right: 12, marginBottom: 6,
            background: '#1a2d52', border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 10, overflow: 'hidden', boxShadow: '0 -8px 24px rgba(0,0,0,0.3)'
          }}>
            <div
              onClick={handleLogout}
              style={{
                display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px',
                fontSize: 13, fontWeight: 500, color: '#fca5a5', cursor: 'pointer'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(220,38,38,0.12)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              <LogOut size={15} />
              Se déconnecter
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

const navSectionStyle = {
  padding: '14px 20px 6px', fontSize: 10, fontWeight: 600, letterSpacing: '0.08em',
  color: 'var(--gold)', opacity: 0.6
};

function navItemStyle(active) {
  return {
    display: 'flex', alignItems: 'center', gap: 10, padding: '10px 20px',
    fontSize: 13, fontWeight: 500,
    color: active ? '#fff' : 'rgba(255,255,255,0.6)',
    background: active ? 'rgba(201,168,76,0.12)' : 'transparent',
    borderLeft: active ? '3px solid var(--gold)' : '3px solid transparent',
    transition: 'all 0.15s',
  };
}

function NavItem({ to, icon, label, exact }) {
  return (
    <NavLink to={to} end={exact} style={({ isActive }) => navItemStyle(isActive)}>
      {icon}
      <span>{label}</span>
    </NavLink>
  );
}

function SubNavItem({ to, icon, label }) {
  return (
    <NavLink
      to={to}
      style={({ isActive }) => ({
        display: 'flex', alignItems: 'center', gap: 10, padding: '8px 20px 8px 38px',
        fontSize: 12.5, fontWeight: 500,
        color: isActive ? 'var(--gold)' : 'rgba(255,255,255,0.5)',
        background: isActive ? 'rgba(201,168,76,0.08)' : 'transparent',
      })}
    >
      {icon}
      <span>{label}</span>
    </NavLink>
  );
}