import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, totalPages, total, perPage, onPageChange }) {
  const start = (page - 1) * perPage + 1;
  const end = Math.min(page * perPage, total);

  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) pages.push(i);
    else if (pages[pages.length - 1] !== '...') pages.push('...');
  }

  if (total === 0) return null;

  return (
    <div className="pagination">
      <div>Affichage {start}–{end} sur {total} résultats</div>
      <div className="pagination-btns">
        <div className="page-btn" onClick={() => page > 1 && onPageChange(page - 1)} style={{ opacity: page === 1 ? 0.4 : 1 }}>
          <ChevronLeft size={14} />
        </div>
        {pages.map((p, i) => p === '...' ? (
          <div key={i} className="page-btn" style={{ border: 'none', cursor: 'default' }}>…</div>
        ) : (
          <div key={i} className={`page-btn ${p === page ? 'active' : ''}`} onClick={() => onPageChange(p)}>{p}</div>
        ))}
        <div className="page-btn" onClick={() => page < totalPages && onPageChange(page + 1)} style={{ opacity: page === totalPages ? 0.4 : 1 }}>
          <ChevronRight size={14} />
        </div>
      </div>
    </div>
  );
}
