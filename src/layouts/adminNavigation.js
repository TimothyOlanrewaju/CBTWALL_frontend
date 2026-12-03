import { FiActivity, FiBarChart2, FiBell, FiCalendar, FiHelpCircle, FiShield, FiUsers } from 'react-icons/fi';

import routePaths from '../routes/routePaths';

// Default grouping from CLAUDE.md. Each item names the backend permission that
// opens it; the sidebar shows only the items the signed-in user holds in the
// selected institution. The backend still checks every request.
const adminNavigation = [
    {
        heading: 'Examination Management',
        items: [
            {
                label: 'Examinations',
                to: routePaths.admin.examinations,
                icon: FiCalendar,
                permission: 'examinations.view_examination',
            },
            {
                label: 'Question Bank',
                to: routePaths.admin.questions,
                icon: FiHelpCircle,
                permission: 'questions.view_question',
            },
            {
                label: 'Candidates',
                to: routePaths.admin.candidates,
                icon: FiUsers,
                permission: 'candidates.view_candidate',
            },
            {
                label: 'Notices',
                to: routePaths.admin.notices,
                icon: FiBell,
                permission: 'examinations.view_notice',
            },
        ],
    },
    {
        heading: 'Examination Operations',
        items: [
            {
                label: 'Attempts',
                to: routePaths.admin.attempts,
                icon: FiActivity,
                permission: 'attempts.view_examattempt',
            },
        ],
    },
    {
        heading: 'Reports',
        items: [
            {
                label: 'Results',
                to: routePaths.admin.results,
                icon: FiBarChart2,
                permission: 'results.view_result',
            },
        ],
    },
    {
        heading: 'Administration',
        items: [
            {
                label: 'Suspended roles',
                to: routePaths.admin.roleSuspensions,
                icon: FiShield,
                permission: 'accounts.view_rolesuspension',
            },
        ],
    },
];

/** The groups and items this user may open in the institution with this slug. */
export function navigationFor(can) {
    return adminNavigation
        .map((group) => ({ ...group, items: group.items.filter((item) => can(item.permission)) }))
        .filter((group) => group.items.length > 0);
}

/** The first page this user may open, for the admin area's landing page. */
export function firstAdminPath(can) {
    const groups = navigationFor(can);
    return groups[0]?.items[0]?.to ?? null;
}

export default adminNavigation;
