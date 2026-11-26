import Modal from './Modal';

/** Confirmation for destructive or significant actions. */
function ConfirmDialog({
    open,
    title,
    message,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    tone = 'danger',
    busy = false,
    onConfirm,
    onCancel,
}) {
    return (
        <Modal
            open={open}
            title={title}
            onClose={onCancel}
            busy={busy}
            footer={
                <>
                    <button type="button" className="btn btn-outline-secondary" onClick={onCancel} disabled={busy}>
                        {cancelLabel}
                    </button>
                    <button type="button" className={`btn btn-${tone}`} onClick={onConfirm} disabled={busy}>
                        {busy && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
                        {busy ? 'Please wait…' : confirmLabel}
                    </button>
                </>
            }
        >
            <div className="confirm-dialog__message">{message}</div>
        </Modal>
    );
}

export default ConfirmDialog;
