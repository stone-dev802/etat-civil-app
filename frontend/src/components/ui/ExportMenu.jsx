import { useState, useRef, useEffect } from 'react';
import { Download, FileSpreadsheet, FileText, ChevronDown } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';

// resource: ex "naissances" ; params: query params actuels (search, statut...)
export default function ExportMenu({ resource, params = {}, label = 'Exporter' }) {
  const [open, setOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const ref = useRef(null);
  const { showToast } = useToast();

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleExport = async (format) => {
    setDownloading(true);
    setOpen(false);
    try {
      const res = await api.get(`/${resource}/export/${format}`, { params, responseType: 'blob' });
      const blob = new Blob([res.data]);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${resource}_${Date.now()}.${format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      showToast(`Export ${format.toUpperCase()} téléchargé avec succès`, 'success');
    } catch (err) {
      if (err.response?.status === 403) {
        showToast('Vous n\'avez pas la permission d\'exporter ces données', 'error');
      } else {
        showToast('Erreur lors de l\'export', 'error');
      }
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button className="btn btn-outline" onClick={() => setOpen(!open)} disabled={downloading}>
        <Download size={15} /> {downloading ? 'Export...' : label} <ChevronDown size={13} />
      </button>
      {open && (
        <div style={{
          position: 'absolute', top: '110%', right: 0, background: '#fff',
          border: '1px solid var(--border)', borderRadius: 10, boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
          minWidth: 180, zIndex: 50, overflow: 'hidden'
        }}>
          <div
            onClick={() => handleExport('xlsx')}
            style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', cursor: 'pointer', fontSize: 13 }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#f4f6fb'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
          >
            <FileSpreadsheet size={16} color="#16a34a" /> Excel (.xlsx)
          </div>
          <div
            onClick={() => handleExport('csv')}
            style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', cursor: 'pointer', fontSize: 13, borderTop: '1px solid #f1f5f9' }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#f4f6fb'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
          >
            <FileText size={16} color="#2563eb" /> CSV (.csv)
          </div>
        </div>
      )}
    </div>
  );
}
