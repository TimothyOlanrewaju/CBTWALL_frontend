import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiChevronDown, FiKey, FiLogOut } from 'react-icons/fi';

import { displayName } from '../auth/access';
import routePaths from '../routes/routePaths';

/** "Examination Officer, Auditor" in the selected institution, or the platform role. */
function roleLabel(user, access) {
    if (user.is_superuser) return 'Platform administrator';
    const roles = (access?.roles ?? []).map((r) => r.name);
    return roles.length ? roles.join(', ') : 'Administrator';
}

/**
 * Topbar account menu: who is signed in, their roles in the selected
 * institution, Change password (CBTWall accounts only) and Sign out.
 * Closes on outside click, Escape, or after choosing an item.
 */
function ProfileMenu({ user, access, onLogout, loggingOut }) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef(null);
    const buttonRef = useRef(null);
    const menuId = useId();
    const name = displayName(user);
    const role = roleLabel(user, access);
    // Staff passwords live in StaffWall; only ADMIN and EXTERNAL accounts change them here.
    const canChangePassword = user.account_type !== 'STAFF';

    useEffect(() => {
        if (!open) return undefined;
        const onPointer = (e) => {
            if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
        };
        const onKey = (e) => {
            if (e.key === 'Escape') {
                setOpen(false);
                buttonRef.current?.focus();
            }
        };
        document.addEventListener('pointerdown', onPointer);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('pointerdown', onPointer);
            document.removeEventListener('keydown', onKey);
        };
    }, [open]);

    return (
        <div className="profile-menu" ref={rootRef}>
            <button
                ref={buttonRef}
                type="button"
                className="profile-menu__trigger"
                aria-haspopup="menu"
                aria-expanded={open}
                aria-controls={menuId}
                onClick={() => setOpen((v) => !v)}
            >
                <span className="admin-topbar__avatar" aria-hidden="true">
                    {name.charAt(0).toUpperCase()}
                </span>
                <span className="profile-menu__who">
                    <span className="admin-topbar__user-name">{name}</span>
                    <span className="profile-menu__role">{role}</span>
                </span>
                <FiChevronDown aria-hidden="true" className={`profile-menu__chevron${open ? ' is-open' : ''}`} />
            </button>

            {open && (
                <div id={menuId} className="profile-menu__panel" role="menu" aria-label="Account">
                    <div className="profile-menu__header">
                        <strong>{name}</strong>
                        <span>{role}</span>
                    </div>
                    {canChangePassword && (
                        <Link
                            to={routePaths.account.changePassword}
                            role="menuitem"
                            className="profile-menu__item"
                            onClick={() => setOpen(false)}
                        >
                            <FiKey aria-hidden="true" /> Change password
                        </Link>
                    )}
                    <button
                        type="button"
                        role="menuitem"
                        className="profile-menu__item profile-menu__item--danger"
                        disabled={loggingOut}
                        onClick={() => {
                            setOpen(false);
                            onLogout();
                        }}
                    >
                        <FiLogOut aria-hidden="true" /> {loggingOut ? 'Signing out…' : 'Sign out'}
                    </button>
                </div>
            )}
        </div>
    );
}

export default ProfileMenu;
