import { FiTool } from 'react-icons/fi';

import Breadcrumbs from '../../components/Breadcrumbs';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import routePaths from '../../routes/routePaths';

/** Placeholder for admin sections not built yet. Shows no data. */
function ComingSoonPage({ title }) {
    return (
        <>
            <Breadcrumbs items={[{ label: 'Dashboard', to: routePaths.admin.dashboard }, { label: title }]} />
            <PageHeader title={title} />
            <div className="cbt-card">
                <EmptyState
                    icon={FiTool}
                    title="Not available yet"
                    message={`The ${title} section has not been built yet.`}
                />
            </div>
        </>
    );
}

export default ComingSoonPage;
