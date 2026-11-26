import { Link } from 'react-router-dom';

/** items: [{ label, to? }] — the last item is the current page. */
function Breadcrumbs({ items }) {
    return (
        <nav aria-label="Breadcrumb">
            <ol className="breadcrumb cbt-breadcrumb">
                {items.map((item, index) => {
                    const isLast = index === items.length - 1;
                    return (
                        <li
                            key={`${item.label}-${index}`}
                            className={`breadcrumb-item${isLast ? ' active' : ''}`}
                            aria-current={isLast ? 'page' : undefined}
                        >
                            {item.to && !isLast ? <Link to={item.to}>{item.label}</Link> : item.label}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}

export default Breadcrumbs;
