import useSelectedInstitution from '../hooks/useSelectedInstitution';
import InstitutionGate from './InstitutionGate';

/**
 * Wrap an admin page so it receives the selected institution as props:
 * <Page slug institution /> — rendered only once an institution is resolved,
 * and remounted when the user switches institution.
 */
export default function withInstitution(Page, loadingLabel = 'Loading…') {
    function InstitutionPage(props) {
        const selection = useSelectedInstitution();
        return (
            <InstitutionGate selection={selection} loadingLabel={loadingLabel}>
                {(slug, institution) => <Page key={slug} {...props} slug={slug} institution={institution} />}
            </InstitutionGate>
        );
    }
    InstitutionPage.displayName = `withInstitution(${Page.displayName || Page.name || 'Page'})`;
    return InstitutionPage;
}
