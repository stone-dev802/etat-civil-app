import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function MainLayout({ children, title, breadcrumb }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <Topbar title={title} breadcrumb={breadcrumb} />
        <main style={{ flex: 1 }}>{children}</main>
      </div>
    </div>
  );
}
