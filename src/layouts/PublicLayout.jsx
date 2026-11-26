
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    FiArrowUpRight,
    FiMenu,
    FiX,
    FiMonitor,
} from 'react-icons/fi';

import './public.css';

function PublicLayout({ children }) {
    const [menuOpen, setMenuOpen] = useState(false);

    const closeMenu = () => setMenuOpen(false);

    return (
        <div className="public-site">
            <div className="public-topbar">
                <div className="container public-topbar-inner">
                    <span>
                        <span className="topbar-dot"></span>
                        An institutional digital assessment platform
                    </span>
                    <span className="topbar-institution">
                        Federal Medical Centre, Keffi
                    </span>
                </div>
            </div>

            <header className="public-header">
                <nav className="container public-navbar">
                    <Link to="/" className="cbt-brand" onClick={closeMenu}>
                        <div className="cbt-brand-icon">
                            <FiMonitor />
                        </div>

                        <div className="cbt-brand-copy">
                            <strong>CBT<span>Wall</span></strong>
                            <small>Digital Assessment Platform</small>
                        </div>
                    </Link>

                    <button
                        type="button"
                        className="mobile-menu-toggle"
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
                        aria-expanded={menuOpen}
                    >
                        {menuOpen ? <FiX /> : <FiMenu />}
                    </button>

                    <div className={`public-nav-links ${menuOpen ? 'show' : ''}`}>
                        <a href="#home" onClick={closeMenu}>Home</a>
                        <a href="#platform" onClick={closeMenu}>Platform</a>
                        <a href="#features" onClick={closeMenu}>Features</a>
                        <a href="#how-it-works" onClick={closeMenu}>How it works</a>

                        <a
                            href="#candidate-access"
                            className="public-nav-cta"
                            onClick={closeMenu}
                        >
                            Candidate information
                            <FiArrowUpRight />
                        </a>
                    </div>
                </nav>
            </header>

            <main>{children}</main>

            <footer className="public-footer">
                <div className="container">
                    <div className="footer-main">
                        <div className="footer-brand-block">
                            <Link to="/" className="cbt-brand footer-cbt-brand">
                                <div className="cbt-brand-icon">
                                    <FiMonitor />
                                </div>
                                <div className="cbt-brand-copy">
                                    <strong>CBT<span>Wall</span></strong>
                                    <small>Digital Assessment Platform</small>
                                </div>
                            </Link>

                            <p>
                                A digital assessment platform designed to
                                support structured institutional examinations.
                            </p>
                        </div>

                        <div className="footer-institution">
                            <span className="footer-label">
                                INSTITUTIONAL PLATFORM
                            </span>
                            <strong>Federal Medical Centre, Keffi</strong>
                            <span>Nasarawa State, Nigeria</span>
                        </div>
                    </div>

                    <div className="footer-bottom">
                        <span>
                            © {new Date().getFullYear()} CBTWall. All rights reserved.
                        </span>
                        <span>
                            Part of the <strong>WALL Ecosystem</strong>
                        </span>
                    </div>
                </div>
            </footer>
        </div>
    );
}

export default PublicLayout;
