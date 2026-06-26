import { useState } from 'react';
import { X, Bug, Lightbulb, Heart, MessageCircle, Star } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';

const TYPES = [
  { key: 'bug', label: 'Signaler un bug', icon: <Bug size={18} />, color: '#dc2626' },
  { key: 'suggestion', label: 'Suggestion', icon: <Lightbulb size={18} />, color: '#d97706' },
  { key: 'eloge', label: 'Compliment', icon: <Heart size={18} />, color: '#16a34a' },
  { key: 'autre', label: 'Autre', icon: <MessageCircle size={18} />, color: '#2563eb' },
];

export default function FeedbackModal({ onClose }) {
  const [type, setType] = useState('suggestion');
  const [message, setMessage] = useState('');
  const [note, setNote] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();
  const location = useLocation();

  const handleSubmit = async () => {
    if (!message.trim()) {
      showToast('Merci de décrire votre retour avant d\'envoyer.', 'warning');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/feedback', { type, message, note: note || null, page: location.pathname });
      showToast('Merci pour votre retour ! Il a bien été enregistré.', 'success');
      onClose();
    } catch (err) {
      showToast('Erreur lors de l\'envoi du feedback.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Votre avis compte pour nous</h2>
          <X size={18} style={{ cursor: 'pointer', color: 'var(--text-secondary)' }} onClick={onClose} />
        </div>
        <div className="modal-body">
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
            Aidez-nous à améliorer le système de gestion des actes d'état civil en partageant votre expérience.
          </p>

          <div className="form-group">
            <label className="form-label">Type de retour</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {TYPES.map((t) => (
                <div
                  key={t.key}
                  onClick={() => setType(t.key)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px',
                    border: `1.5px solid ${type === t.key ? t.color : 'var(--border)'}`,
                    borderRadius: 8, cursor: 'pointer',
                    background: type === t.key ? `${t.color}10` : '#fff',
                    transition: 'all 0.15s'
                  }}
                >
                  <span style={{ color: t.color }}>{t.icon}</span>
                  <span style={{ fontSize: 13, fontWeight: 500, color: type === t.key ? t.color : 'var(--text-primary)' }}>{t.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Comment évaluez-vous votre expérience ?</label>
            <div style={{ display: 'flex', gap: 6 }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  size={26}
                  fill={n <= note ? '#c9a84c' : 'none'}
                  color={n <= note ? '#c9a84c' : '#cbd5e1'}
                  style={{ cursor: 'pointer' }}
                  onClick={() => setNote(n)}
                />
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Votre message</label>
            <textarea
              className="form-control"
              rows={4}
              placeholder="Décrivez votre retour, un problème rencontré, ou une idée d'amélioration..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              style={{ resize: 'vertical' }}
            />
          </div>

          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            Page actuelle : <code>{location.pathname}</code>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline" onClick={onClose}>Annuler</button>
          <button className="btn btn-gold" onClick={handleSubmit} disabled={submitting}>
            {submitting ? 'Envoi...' : 'Envoyer mon retour'}
          </button>
        </div>
      </div>
    </div>
  );
}
