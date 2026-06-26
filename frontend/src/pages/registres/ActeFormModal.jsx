import { useState } from 'react';
import { X } from 'lucide-react';

const FIELDS = {
  naissance: [
    { name: 'nom', label: 'Nom', required: true },
    { name: 'prenom', label: 'Prénom', required: true },
    { name: 'date_naissance', label: 'Date de naissance', type: 'date', required: true },
    { name: 'sexe', label: 'Sexe', type: 'select', options: ['M', 'F'], required: true },
    { name: 'lieu', label: 'Lieu de naissance', required: true },
    { name: 'commune', label: 'Commune', required: true },
    { name: 'pere', label: 'Nom du père' },
    { name: 'mere', label: 'Nom de la mère' },
  ],
  mariage: [
    { name: 'epoux_nom', label: 'Nom de l\'époux', required: true },
    { name: 'epoux_prenom', label: 'Prénom de l\'époux', required: true },
    { name: 'epouse_nom', label: 'Nom de l\'épouse', required: true },
    { name: 'epouse_prenom', label: 'Prénom de l\'épouse', required: true },
    { name: 'date_mariage', label: 'Date du mariage', type: 'date', required: true },
    { name: 'lieu', label: 'Lieu du mariage', required: true },
    { name: 'commune', label: 'Commune', required: true },
  ],
  deces: [
    { name: 'nom', label: 'Nom', required: true },
    { name: 'prenom', label: 'Prénom', required: true },
    { name: 'date_deces', label: 'Date de décès', type: 'date', required: true },
    { name: 'age', label: 'Âge', type: 'number' },
    { name: 'lieu', label: 'Lieu de décès', required: true },
    { name: 'commune', label: 'Commune', required: true },
    { name: 'cause', label: 'Cause' },
  ],
};

const TITLES_CREATE = { naissance: 'Nouvel acte de naissance', mariage: 'Nouvel acte de mariage', deces: 'Nouvel acte de décès' };
const TITLES_EDIT = { naissance: 'Modifier l\'acte de naissance', mariage: 'Modifier l\'acte de mariage', deces: 'Modifier l\'acte de décès' };

export default function ActeFormModal({ type, onClose, onSubmit, initialData }) {
  const isEdit = !!initialData;
  const [form, setForm] = useState(() => initialData ? { ...initialData } : {});
  const fields = FIELDS[type];

  const handleChange = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{isEdit ? TITLES_EDIT[type] : TITLES_CREATE[type]}</h2>
          <X size={18} style={{ cursor: 'pointer', color: 'var(--text-secondary)' }} onClick={onClose} />
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-grid">
              {fields.map((f) => (
                <div className="form-group" key={f.name}>
                  <label className="form-label">{f.label}{f.required && ' *'}</label>
                  {f.type === 'select' ? (
                    <select className="form-control" required={f.required} value={form[f.name] ?? ''} onChange={(e) => handleChange(f.name, e.target.value)}>
                      <option value="">Sélectionner</option>
                      {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input
                      type={f.type || 'text'}
                      className="form-control"
                      required={f.required}
                      value={form[f.name] ?? ''}
                      onChange={(e) => handleChange(f.name, e.target.value)}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>Annuler</button>
            <button type="submit" className="btn btn-primary">{isEdit ? 'Enregistrer les modifications' : 'Enregistrer l\'acte'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}