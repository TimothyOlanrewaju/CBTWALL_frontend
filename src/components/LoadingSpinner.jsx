function LoadingSpinner({ label = 'Loading…' }) {
    return (
        <div className="state-block" role="status" aria-live="polite">
            <div className="spinner-border text-primary" aria-hidden="true" />
            <p className="state-block__text">{label}</p>
        </div>
    );
}

export default LoadingSpinner;
