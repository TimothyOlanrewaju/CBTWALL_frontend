import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

function pageWindow(page, pageCount) {
    const start = Math.max(1, Math.min(page - 2, pageCount - 4));
    const end = Math.min(pageCount, start + 4);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}

function Pagination({ page, pageSize, total, onPageChange, itemLabel = 'items' }) {
    const pageCount = Math.max(1, Math.ceil(total / pageSize));
    const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
    const to = Math.min(total, page * pageSize);

    return (
        <div className="cbt-pagination">
            <p className="cbt-pagination__summary" aria-live="polite">
                Showing {from}–{to} of {total} {itemLabel}
            </p>
            {pageCount > 1 && (
                <nav aria-label="Pagination">
                    <ul className="pagination pagination-sm mb-0">
                        <li className={`page-item${page === 1 ? ' disabled' : ''}`}>
                            <button
                                type="button"
                                className="page-link"
                                onClick={() => onPageChange(page - 1)}
                                disabled={page === 1}
                                aria-label="Previous page"
                            >
                                <FiChevronLeft aria-hidden="true" />
                            </button>
                        </li>
                        {pageWindow(page, pageCount).map((n) => (
                            <li key={n} className={`page-item${n === page ? ' active' : ''}`}>
                                <button
                                    type="button"
                                    className="page-link"
                                    onClick={() => onPageChange(n)}
                                    aria-current={n === page ? 'page' : undefined}
                                    aria-label={`Page ${n}`}
                                >
                                    {n}
                                </button>
                            </li>
                        ))}
                        <li className={`page-item${page === pageCount ? ' disabled' : ''}`}>
                            <button
                                type="button"
                                className="page-link"
                                onClick={() => onPageChange(page + 1)}
                                disabled={page === pageCount}
                                aria-label="Next page"
                            >
                                <FiChevronRight aria-hidden="true" />
                            </button>
                        </li>
                    </ul>
                </nav>
            )}
        </div>
    );
}

export default Pagination;
