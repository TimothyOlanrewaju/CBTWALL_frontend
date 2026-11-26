import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { FiChevronsLeft, FiChevronsRight, FiMenu, FiMonitor, FiX } from 'react-icons/fi';

import useAuth from '../auth/useAuth';
import routePaths from '../routes/routePaths';
import adminNavigation from './adminNavigation';

import './admin.css';

const COLLAPSE_KEY = 'cbt.sidebarCollapsed';

function readCollapsed() {
    try {
        return window.localStorage.getItem(COLLAPSE_KEY) === '1';
    } catch {
        return false;
    }
}

function AdminLayout() {
    const [collapsed, setCollapsed] = useState(readCollapsed);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    // Close the mobile drawer whenever the route changes.
    const [lastPath, setLastPath] = useState(location.pathname);
    if (lastPath !== location.pathname) {
        setLastPath(location.pathname);
        setDrawerOpen(false);
    }

    useEffect(() => {
        if (!drawerOpen) return undefined;
        const onKey = (e) => e.key === 'Escape' && setDrawerOpen(false);
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [drawerOpen]);

    const toggleCollapsed = () => {
        setCollapsed((value) => {
            try {
                window.localStorage.setItem(COLLAPSE_KEY, value ? '0' : '1');
            } catch {
                /* storage unavailable: preference is not persisted */
            }
            return !value;
        });
    };

    const handleLogout = async () => {
        setLoggingOut(true);
        await logout();
        navigate(routePaths.auth.login, { replace: true });
    };

    return (
        <div className={`admin-shell${collapsed ? ' admin-shell--collapsed' : ''}`}>
            <a href="#admin-main" className="visually-hidden-focusable admin-skip-link">
                Skip to main content
            </a>

            <aside
                id="admin-sidebar"
                className={`admin-sidebar${drawerOpen ? ' admin-sidebar--open' : ''}`}
                aria-label="Admin navigation"
            >
                <div className="admin-sidebar__brand">
                    <span className="admin-sidebar__logo" aria-hidden="true">
                        <FiMonitor />
                    </span>
                    <span className="admin-sidebar__brand-text">
                        CBT<span>Wall</span>
                    </span>
                    <button
                        type="button"
                        className="admin-sidebar__close d-lg-none"
                        aria-label="Close navigation menu"
                        onClick={() => setDrawerOpen(false)}
                    >
                        <FiX aria-hidden="true" />
                    </button>
                </div>

                <nav className="admin-sidebar__nav">
                    {adminNavigation.map((group) => (
                        <div key={group.heading} className="admin-nav-group">
                            <p className="admin-nav-group__heading">{group.heading}</p>
                            <ul className="list-unstyled mb-0">
                                {group.items.map((item) => {
                                    const Icon = item.icon;
                                    const content = (
                                        <>
                                            <Icon className="admin-nav-link__icon" aria-hidden="true" />
                                            <span className="admin-nav-link__label">{item.label}</span>
                                        </>
                                    );
                                    return (
                                        <li key={item.label}>
                                            {item.action === 'logout' ? (
                                                <button
                                                    type="button"
                                                    className="admin-nav-link"
                                                    onClick={handleLogout}
                                                    disabled={loggingOut}
                                                    title={collapsed ? item.label : undefined}
                                                >
                                                    {content}
                                                </button>
                                            ) : (
                                                <NavLink
                                                    to={item.to}
                                                    className={({ isActive }) =>
                                                        `admin-nav-link${isActive ? ' admin-nav-link--active' : ''}`
                                                    }
                                                    title={collapsed ? item.label : undefined}
                                                >
                                                    {content}
                                                </NavLink>
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    ))}
                </nav>
            </aside>

            {drawerOpen && (
                <div className="admin-backdrop d-lg-none" aria-hidden="true" onClick={() => setDrawerOpen(false)} />
            )}

            <div className="admin-main-wrap">
                <header className="admin-topbar">
                    <button
                        type="button"
                        className="admin-topbar__toggle d-lg-none"
                        aria-label="Open navigation menu"
                        aria-controls="admin-sidebar"
                        aria-expanded={drawerOpen}
                        onClick={() => setDrawerOpen(true)}
                    >
                        <FiMenu aria-hidden="true" />
                    </button>
                    <button
                        type="button"
                        className="admin-topbar__toggle d-none d-lg-inline-flex"
                        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                        aria-controls="admin-sidebar"
                        aria-expanded={!collapsed}
                        onClick={toggleCollapsed}
                    >
                        {collapsed ? <FiChevronsRight aria-hidden="true" /> : <FiChevronsLeft aria-hidden="true" />}
                    </button>
                    <span className="admin-topbar__title">Administration</span>
                    {user && (
                        <span className="admin-topbar__user">
                            <span className="admin-topbar__avatar" aria-hidden="true">
                                {(user.display_name || user.username).charAt(0).toUpperCase()}
                            </span>
                            <span className="admin-topbar__user-name">{user.display_name || user.username}</span>
                        </span>
                    )}
                </header>

                <main id="admin-main" className="admin-content" tabIndex={-1}>
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default AdminLayout;
