import { FiArrowDown, FiArrowUp, FiChevronDown } from 'react-icons/fi';

/**
 * Controlled table. Sorting state lives with the caller so it can paginate the
 * sorted rows. Below the md breakpoint rows render as stacked cards (via
 * data-label attributes) instead of overflowing the viewport.
 *
 * columns: [{ key, header, render?(row, index), sortable?, className?, hideLabel? }]
 * sort: { key, direction: 'asc' | 'desc' } | null
 */
function DataTable({ caption, columns, rows, rowKey, sort, onSortChange }) {
    const toggleSort = (key) => {
        if (!onSortChange) return;
        if (sort?.key === key) {
            onSortChange({ key, direction: sort.direction === 'asc' ? 'desc' : 'asc' });
        } else {
            onSortChange({ key, direction: 'asc' });
        }
    };

    return (
        <div className="data-table">
            <table className="table align-middle mb-0">
                {caption && <caption className="visually-hidden">{caption}</caption>}
                <thead>
                    <tr>
                        {columns.map((column) => {
                            const active = sort?.key === column.key;
                            const ariaSort = active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : undefined;
                            return (
                                <th key={column.key} scope="col" className={column.className} aria-sort={ariaSort}>
                                    {column.sortable ? (
                                        <button
                                            type="button"
                                            className="data-table__sort"
                                            onClick={() => toggleSort(column.key)}
                                        >
                                            {column.header}
                                            {active ? (
                                                sort.direction === 'asc' ? (
                                                    <FiArrowUp aria-hidden="true" />
                                                ) : (
                                                    <FiArrowDown aria-hidden="true" />
                                                )
                                            ) : (
                                                <FiChevronDown aria-hidden="true" className="data-table__sort-idle" />
                                            )}
                                        </button>
                                    ) : (
                                        column.header
                                    )}
                                </th>
                            );
                        })}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row, index) => (
                        <tr key={rowKey(row)}>
                            {columns.map((column) => (
                                <td
                                    key={column.key}
                                    className={column.className}
                                    data-label={column.hideLabel ? undefined : column.header}
                                >
                                    {column.render ? column.render(row, index) : row[column.key]}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default DataTable;
