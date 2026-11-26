import { useEffect, useId, useRef } from 'react';

/**
 * React-controlled Bootstrap modal for short, focused tasks.
 * Closes on Escape and backdrop click (unless `busy`). Restores focus on close.
 */
function Modal({ open, title, onClose, children, footer, size, busy = false }) {
    const titleId = useId();
    const dialogRef = useRef(null);

    useEffect(() => {
        if (!open) return undefined;
        const previouslyFocused = document.activeElement;
        document.body.classList.add('modal-open');

        const focusable = dialogRef.current?.querySelector(
            'input, select, textarea, button:not(.btn-close), [href], [tabindex]:not([tabindex="-1"])',
        );
        (focusable || dialogRef.current)?.focus();

        return () => {
            document.body.classList.remove('modal-open');
            if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
        };
    }, [open]);

    if (!open) return null;

    const handleKeyDown = (event) => {
        if (event.key === 'Escape' && !busy) {
            event.stopPropagation();
            onClose();
        }
        if (event.key === 'Tab') {
            // Keep focus inside the dialog.
            const nodes = dialogRef.current.querySelectorAll(
                'input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [href]',
            );
            if (!nodes.length) return;
            const first = nodes[0];
            const last = nodes[nodes.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    };

    return (
        <>
            <div
                className="modal d-block cbt-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                onKeyDown={handleKeyDown}
                onMouseDown={(e) => {
                    if (e.target === e.currentTarget && !busy) onClose();
                }}
            >
                <div
                    className={`modal-dialog modal-dialog-centered modal-dialog-scrollable${size ? ` modal-${size}` : ''}`}
                >
                    <div className="modal-content" ref={dialogRef} tabIndex={-1}>
                        <div className="modal-header">
                            <h2 className="modal-title h5" id={titleId}>
                                {title}
                            </h2>
                            <button
                                type="button"
                                className="btn-close"
                                aria-label="Close dialog"
                                onClick={onClose}
                                disabled={busy}
                            />
                        </div>
                        <div className="modal-body">{children}</div>
                        {footer && <div className="modal-footer">{footer}</div>}
                    </div>
                </div>
            </div>
            <div className="modal-backdrop show" />
        </>
    );
}

export default Modal;
