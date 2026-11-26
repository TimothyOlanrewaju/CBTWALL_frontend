import {
    FiActivity,
    FiBarChart2,
    FiCalendar,
    FiFileText,
    FiHelpCircle,
    FiHome,
    FiLogOut,
    FiMonitor,
    FiSettings,
    FiUser,
    FiUsers,
} from 'react-icons/fi';

import routePaths from '../routes/routePaths';

// Default grouping from CLAUDE.md. The backend has no permission/menu endpoint
// yet; every endpoint is restricted to staff (IsAdminUser), so all items are shown.
const adminNavigation = [
    {
        heading: 'Overview',
        items: [{ label: 'Dashboard', to: routePaths.admin.dashboard, icon: FiHome }],
    },
    {
        heading: 'Examination Management',
        items: [
            { label: 'Examinations', to: routePaths.admin.examinations, icon: FiCalendar },
            { label: 'Question Bank', to: routePaths.admin.questions, icon: FiHelpCircle },
            { label: 'Candidates', to: routePaths.admin.candidates, icon: FiUsers },
        ],
    },
    {
        heading: 'Examination Operations',
        items: [
            { label: 'Attempts', to: routePaths.admin.attempts, icon: FiActivity },
            { label: 'Monitoring', to: routePaths.admin.monitoring, icon: FiMonitor },
        ],
    },
    {
        heading: 'Reports',
        items: [
            { label: 'Results', to: routePaths.admin.results, icon: FiBarChart2 },
            { label: 'Reports', to: routePaths.admin.reports, icon: FiFileText },
        ],
    },
    {
        heading: 'Administration',
        items: [
            { label: 'Settings', to: routePaths.admin.settings, icon: FiSettings },
            { label: 'Profile', to: routePaths.admin.profile, icon: FiUser },
            // Session logout is handled by Django (POST /admin/logout/).
            { label: 'Logout', action: 'logout', icon: FiLogOut },
        ],
    },
];

export default adminNavigation;
