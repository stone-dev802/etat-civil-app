import { Calendar, Bell, MessageSquarePlus } from 'lucide-react';
import { useState } from 'react';
import FeedbackModal from '../feedback/FeedbackModal';

export default function Topbar({ title, breadcrumb }) {
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const today = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <>
      <header style={{
        height: 64, background: '#fff', borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 24px', position: 'sticky', top: 0, zIndex: 10
      }}>
        <div>
          {breadcrumb && (
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 2 }}>
              {breadcrumb} <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}> / {title}</span>
            </div>
          )}
          {!breadcrumb && <div style={{ fontSize: 17, fontWeight: 600 }}>{title}</div>}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            onClick={() => setFeedbackOpen(true)}
            className="btn btn-outline btn-sm"
            title="Donner mon avis"
          >
            <MessageSquarePlus size={15} /> Feedback
          </button>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6, fontSize: 12,
            background: 'var(--bg)', padding: '7px 12px', borderRadius: 20, border: '1px solid var(--border)'
          }}>
            <Calendar size={13} color="var(--text-secondary)" />
            {today}
          </div>
          <div style={{
            width: 34, height: 34, borderRadius: '50%', background: 'var(--bg)',
            border: '1px solid var(--border)', display: 'flex', alignItems: 'center',
            justifyContent: 'center', cursor: 'pointer', position: 'relative'
          }}>
            <Bell size={16} color="var(--text-secondary)" />
            <div style={{
              width: 7, height: 7, background: 'var(--gold)', borderRadius: '50%',
              position: 'absolute', top: 6, right: 7, border: '1.5px solid #fff'
            }} />
          </div>
        </div>
      </header>
      {feedbackOpen && <FeedbackModal onClose={() => setFeedbackOpen(false)} />}
    </>
  );
}
