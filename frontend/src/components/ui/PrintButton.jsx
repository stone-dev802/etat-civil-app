import { useState } from 'react';
import { Printer } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';

// resource: "naissances" | "mariages" | "deces", id: id de l'acte
export default function PrintButton({ resource, id, iconOnly = false }) {
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const handlePrint = async (e) => {
    e?.stopPropagation();
    setLoading(true);
    try {
      const res = await api.get(`/${resource}/${id}/imprimer`, { responseType: 'blob' });
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const printWindow = window.open(url, '_blank');
      if (!printWindow) {
        // popup bloqué : on télécharge à la place
        const a = document.createElement('a');
        a.href = url;
        a.download = `acte_${id}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        showToast('Le document a été téléchargé (autorisez les pop-ups pour l\'aperçu direct)', 'info');
      } else {
        printWindow.addEventListener('load', () => {
          setTimeout(() => { try { printWindow.print(); } catch {} }, 400);
        });
      }
    } catch (err) {
      if (err.response?.status === 403) {
        showToast('Vous n\'avez pas la permission d\'imprimer ce document', 'error');
      } else {
        showToast('Erreur lors de la génération du document', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  if (iconOnly) {
    return (
      <button className="btn-icon" onClick={handlePrint} disabled={loading} title="Imprimer l'acte officiel">
        <Printer size={14} />
      </button>
    );
  }

  return (
    <button className="btn btn-outline btn-sm" onClick={handlePrint} disabled={loading}>
      <Printer size={14} /> {loading ? 'Génération...' : 'Imprimer l\'acte'}
    </button>
  );
}
