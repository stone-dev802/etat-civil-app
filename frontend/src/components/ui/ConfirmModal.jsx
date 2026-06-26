import { AlertTriangle } from 'lucide-react';

export default function ConfirmModal({ title, message, onConfirm, onCancel, danger }) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-body" style={{ paddingTop: 24, textAlign: 'center' }}>
          <div style={{
            width: 50, height: 50, borderRadius: '50%', background: danger ? '#fee2e2' : '#fef3c7',
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px'
          }}>
            <AlertTriangle size={24} color={danger ? '#dc2626' : '#d97706'} />
          </div>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>{title}</h3>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{message}</p>
        </div>
        <div className="modal-footer" style={{ justifyContent: 'center' }}>
          <button className="btn btn-outline" onClick={onCancel}>Annuler</button>
          <button className={danger ? 'btn btn-danger' : 'btn btn-gold'} onClick={onConfirm}>Confirmer</button>
        </div>
      </div>
    </div>
  );
}
