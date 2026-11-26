import { Link } from 'react-router-dom';
import {
    FiArrowRight,
    FiArrowUpRight,
    FiShield,
    FiMonitor,
    FiClipboard,
    FiUsers,
    FiCheckCircle,
    FiClock,
    FiBarChart2,
    FiBookOpen,
    FiLock,
    FiFileText,
    FiLayers,
} from 'react-icons/fi';

import routePaths from '../../routes/routePaths';

function HomePage() {
    return (
        <>
            {/* HERO */}
            <section className="cbt-hero" id="home">
                <div className="hero-grid-pattern"></div>
                <div className="hero-glow hero-glow-one"></div>
                <div className="hero-glow hero-glow-two"></div>

                <div className="container position-relative">
                    <div className="row align-items-center g-5">
                        <div className="col-lg-6">
                            <div className="hero-institution-tag">
                                <span className="institution-tag-icon">
                                    <FiShield />
                                </span>
                                <span>
                                    FEDERAL MEDICAL CENTRE, KEFFI
                                </span>
                            </div>

                            <h1>
                                Rethinking the way
                                <span className="hero-gradient-text">
                                    {' '}examinations are conducted.
                                </span>
                            </h1>

                            <p className="hero-description">
                                A modern computer-based testing platform
                                designed to support institutional assessments
                                through organised examination management,
                                digital candidate participation and results
                                processing.
                            </p>

                            <div className="hero-actions">
                                <a
                                    href="#candidate-access"
                                    className="btn-cbt-primary"
                                >
                                    Candidate information
                                    <FiArrowRight />
                                </a>

                                <Link
                                    to={routePaths.admin.examinations}
                                    className="btn-cbt-secondary"
                                >
                                    Explore CBTWall
                                    <FiArrowUpRight aria-hidden="true" />
                                </Link>
                            </div>

                            <div className="hero-assurance">
                                <div className="assurance-icon">
                                    <FiLock />
                                </div>
                                <span>
                                    Designed for structured institutional
                                    assessment workflows
                                </span>
                            </div>
                        </div>

                        <div className="col-lg-6">
                            <div className="hero-product-visual">
                                <div className="visual-orbit orbit-one"></div>
                                <div className="visual-orbit orbit-two"></div>

                                <div className="floating-label floating-label-top">
                                    <span className="floating-label-icon blue">
                                        <FiShield />
                                    </span>
                                    <span>
                                        <strong>Assessment platform</strong>
                                        <small>Institutional environment</small>
                                    </span>
                                </div>

                                <div className="exam-window">
                                    <div className="exam-window-top">
                                        <div className="window-dots">
                                            <i></i>
                                            <i></i>
                                            <i></i>
                                        </div>
                                        <span>CBTWALL / EXAMINATION PREVIEW</span>
                                        <FiArrowUpRight />
                                    </div>

                                    <div className="exam-window-body">
                                        <div className="exam-preview-sidebar">
                                            <div className="preview-sidebar-logo">
                                                <FiMonitor />
                                            </div>
                                            <span className="sidebar-active"></span>
                                            <span></span>
                                            <span></span>
                                            <span></span>
                                        </div>

                                        <div className="exam-preview-content">
                                            <div className="preview-exam-header">
                                                <div>
                                                    <small>ASSESSMENT PREVIEW</small>
                                                    <h5>Examination Interface</h5>
                                                </div>
                                                <span className="preview-status">
                                                    PREVIEW
                                                </span>
                                            </div>

                                            <div className="preview-candidate">
                                                <div className="candidate-avatar">C</div>
                                                <div>
                                                    <strong>Candidate view</strong>
                                                    <small>Illustrative interface</small>
                                                </div>
                                                <FiShield className="candidate-shield" />
                                            </div>

                                            <div className="preview-exam-meta">
                                                <div>
                                                    <small>EXAMINATION</small>
                                                    <strong>Sample Assessment</strong>
                                                </div>
                                                <div>
                                                    <small>TIME ALLOCATION</small>
                                                    <strong>60 Minutes</strong>
                                                </div>
                                            </div>

                                            <div className="preview-question-card">
                                                <div className="question-topline">
                                                    <span>QUESTION 01</span>
                                                    <span>01 OF 20</span>
                                                </div>

                                                <h6>
                                                    Which of the following
                                                    best describes a
                                                    computer-based test?
                                                </h6>

                                                <div className="preview-option selected">
                                                    <span>A</span>
                                                    <strong>
                                                        An examination conducted
                                                        using a computer
                                                    </strong>
                                                    <FiCheckCircle />
                                                </div>

                                                <div className="preview-option">
                                                    <span>B</span>
                                                    <strong>
                                                        A printed examination paper
                                                    </strong>
                                                </div>

                                                <div className="preview-option">
                                                    <span>C</span>
                                                    <strong>
                                                        A classroom attendance sheet
                                                    </strong>
                                                </div>
                                            </div>

                                            <div className="preview-exam-footer">
                                                <span>
                                                    <FiClock />
                                                    Illustrative timer
                                                </span>
                                                <div className="preview-next-button">
                                                    Next question
                                                    <FiArrowRight />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="floating-label floating-label-bottom">
                                    <span className="floating-label-icon green">
                                        <FiCheckCircle />
                                    </span>
                                    <span>
                                        <strong>Structured workflow</strong>
                                        <small>From setup to results</small>
                                    </span>
                                </div>

                                <div className="visual-cross cross-one">+</div>
                                <div className="visual-cross cross-two">+</div>
                            </div>
                        </div>
                    </div>

                    <div className="hero-bottom-line">
                        <span>INSTITUTIONAL EXAMINATION PLATFORM</span>
                        <span className="hero-bottom-divider"></span>
                        <span>POWERED BY THE WALL ECOSYSTEM</span>
                    </div>
                </div>
            </section>

            {/* PLATFORM INTRODUCTION */}
            <section className="platform-intro" id="platform">
                <div className="container">
                    <div className="row align-items-center g-5">
                        <div className="col-lg-5">
                            <span className="section-kicker">
                                <span></span> INTRODUCING CBTWALL
                            </span>

                            <h2 className="section-title">
                                An organised digital foundation for
                                institutional examinations.
                            </h2>
                        </div>

                        <div className="col-lg-7">
                            <p className="intro-description">
                                CBTWall is designed to bring examination
                                administration and candidate assessment
                                into a unified digital environment. It
                                supports the organisation of examinations,
                                questions, candidates, assessment activities
                                and results.
                            </p>

                            <div className="intro-highlights">
                                <div>
                                    <FiCheckCircle />
                                    <span>Centralised examination workflows</span>
                                </div>
                                <div>
                                    <FiCheckCircle />
                                    <span>Dedicated candidate experience</span>
                                </div>
                                <div>
                                    <FiCheckCircle />
                                    <span>Structured assessment management</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* FEATURES */}
            <section className="cbt-features" id="features">
                <div className="container">
                    <div className="section-heading-row">
                        <div>
                            <span className="section-kicker">
                                <span></span> PLATFORM CAPABILITIES
                            </span>
                            <h2 className="section-title">
                                Everything organised around the
                                examination process.
                            </h2>
                        </div>

                        <p>
                            A connected approach to the key activities
                            involved in institutional computer-based testing.
                        </p>
                    </div>

                    <div className="row g-4">
                        <div className="col-md-6 col-lg-4">
                            <div className="cbt-feature-card">
                                <div className="feature-icon-box">
                                    <FiClipboard />
                                </div>
                                <span className="feature-index">01</span>
                                <h5>Examination Management</h5>
                                <p>
                                    Organise examination schedules,
                                    configurations and assessment
                                    requirements within a central
                                    administrative environment.
                                </p>
                                <div className="feature-card-line"></div>
                            </div>
                        </div>

                        <div className="col-md-6 col-lg-4">
                            <div className="cbt-feature-card">
                                <div className="feature-icon-box">
                                    <FiFileText />
                                </div>
                                <span className="feature-index">02</span>
                                <h5>Question Management</h5>
                                <p>
                                    Structure examination questions
                                    and answer options to support
                                    the preparation of digital
                                    assessments.
                                </p>
                                <div className="feature-card-line"></div>
                            </div>
                        </div>

                        <div className="col-md-6 col-lg-4">
                            <div className="cbt-feature-card">
                                <div className="feature-icon-box">
                                    <FiUsers />
                                </div>
                                <span className="feature-index">03</span>
                                <h5>Candidate Management</h5>
                                <p>
                                    Support the organisation of
                                    institutional staff and external
                                    candidates participating in
                                    examinations.
                                </p>
                                <div className="feature-card-line"></div>
                            </div>
                        </div>

                        <div className="col-md-6 col-lg-4">
                            <div className="cbt-feature-card">
                                <div className="feature-icon-box">
                                    <FiMonitor />
                                </div>
                                <span className="feature-index">04</span>
                                <h5>Digital Examination</h5>
                                <p>
                                    Provide candidates with a dedicated
                                    computer-based environment for
                                    participating in assessments.
                                </p>
                                <div className="feature-card-line"></div>
                            </div>
                        </div>

                        <div className="col-md-6 col-lg-4">
                            <div className="cbt-feature-card">
                                <div className="feature-icon-box">
                                    <FiBarChart2 />
                                </div>
                                <span className="feature-index">05</span>
                                <h5>Results Management</h5>
                                <p>
                                    Support the processing, review
                                    and management of examination
                                    outcomes.
                                </p>
                                <div className="feature-card-line"></div>
                            </div>
                        </div>

                        <div className="col-md-6 col-lg-4">
                            <div className="cbt-feature-card">
                                <div className="feature-icon-box">
                                    <FiLayers />
                                </div>
                                <span className="feature-index">06</span>
                                <h5>Administrative Oversight</h5>
                                <p>
                                    Bring key examination activities
                                    together in a structured
                                    administrative workflow.
                                </p>
                                <div className="feature-card-line"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* PROCESS */}
            <section className="cbt-process" id="how-it-works">
                <div className="container">
                    <div className="process-heading">
                        <span className="section-kicker light-kicker">
                            <span></span> HOW IT WORKS
                        </span>
                        <h2>
                            A connected journey from preparation
                            to assessment.
                        </h2>
                        <p>
                            The platform is structured around the
                            examination lifecycle.
                        </p>
                    </div>

                    <div className="process-track">
                        <div className="process-step">
                            <div className="process-step-number">01</div>
                            <div className="process-step-icon">
                                <FiClipboard />
                            </div>
                            <h5>Prepare</h5>
                            <p>
                                Examinations, questions and candidate
                                records are organised for assessment.
                            </p>
                        </div>

                        <div className="process-connector">
                            <span></span>
                            <FiArrowRight />
                        </div>

                        <div className="process-step">
                            <div className="process-step-number">02</div>
                            <div className="process-step-icon">
                                <FiMonitor />
                            </div>
                            <h5>Participate</h5>
                            <p>
                                Eligible candidates access their
                                designated computer-based examinations.
                            </p>
                        </div>

                        <div className="process-connector">
                            <span></span>
                            <FiArrowRight />
                        </div>

                        <div className="process-step">
                            <div className="process-step-number">03</div>
                            <div className="process-step-icon">
                                <FiBarChart2 />
                            </div>
                            <h5>Review</h5>
                            <p>
                                Submissions and examination outcomes
                                are managed through the results workflow.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CANDIDATE ACCESS */}
            <section className="candidate-access-section" id="candidate-access">
                <div className="container">
                    <div className="candidate-access-panel">
                        <div className="candidate-access-content">
                            <span className="section-kicker">
                                <span></span> CANDIDATE INFORMATION
                            </span>

                            <h2>
                                Your examination journey
                                starts with the right information.
                            </h2>

                            <p>
                                Candidates should refer to official
                                communications from Federal Medical
                                Centre, Keffi for information about
                                examination eligibility, registration,
                                schedules and access instructions.
                            </p>

                            <div className="candidate-access-note">
                                <FiLock />
                                <span>
                                    Candidate sign-in and examination
                                    access will be made available through
                                    the designated institutional access
                                    process.
                                </span>
                            </div>
                        </div>

                        <div className="candidate-access-visual">
                            <div className="access-visual-ring ring-one"></div>
                            <div className="access-visual-ring ring-two"></div>

                            <div className="access-visual-card">
                                <div className="access-card-icon">
                                    <FiBookOpen />
                                </div>
                                <span>CBTWALL</span>
                                <strong>Assessment begins with preparation.</strong>
                                <small>Federal Medical Centre, Keffi</small>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* FINAL CTA */}
            <section className="cbt-final-cta">
                <div className="container">
                    <div className="final-cta-content">
                        <div>
                            <span>CBTWALL · DIGITAL ASSESSMENT</span>
                            <h2>
                                A more organised approach
                                to institutional testing.
                            </h2>
                        </div>

                        <a href="#candidate-access" className="final-cta-link">
                            Candidate information
                            <FiArrowUpRight />
                        </a>
                    </div>
                </div>
            </section>
        </>
    );
}

export default HomePage;
