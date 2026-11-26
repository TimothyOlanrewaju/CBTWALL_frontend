import { NavLink } from 'react-router-dom';

import routePaths from '../../routes/routePaths';

function CandidatesTabs() {
    return (
        <nav className="section-tabs" aria-label="Candidates sections">
            <NavLink to={routePaths.admin.candidates} end>
                Candidates
            </NavLink>
            <NavLink to={routePaths.admin.registrations}>Examination registrations</NavLink>
            <NavLink to={routePaths.admin.staffLookup}>Staff eligibility lookup</NavLink>
        </nav>
    );
}

export default CandidatesTabs;
