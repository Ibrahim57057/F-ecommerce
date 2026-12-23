import { IconArrowRight, IconChevronRight } from './ui/icons';

/**
 * Pagination control: numbered buttons + Next.
 * Used by Shop page.
 */
export default function Pagination({ page, totalPages, onChange }) {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        className="pagination__btn"
        aria-label="Previous"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        style={{ opacity: page === 1 ? 0.4 : 1 }}
      >
        <IconChevronRight size={20} style={{ transform: 'rotate(180deg)' }} />
      </button>

      {pages.map((p) => (
        <button
          key={p}
          className={`pagination__btn ${p === page ? 'pagination__btn--active' : ''}`}
          onClick={() => onChange(p)}
        >
          {p}
        </button>
      ))}

      <button
        className="pagination__btn pagination__btn--wide"
        disabled={page === totalPages}
        onClick={() => onChange(page + 1)}
        style={{ opacity: page === totalPages ? 0.4 : 1 }}
      >
        Next <IconArrowRight size={16} />
      </button>
    </nav>
  );
}
