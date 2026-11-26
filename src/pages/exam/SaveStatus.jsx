import { FiAlertTriangle, FiCheck, FiLoader, FiWifiOff } from 'react-icons/fi';

/** Persistent save indicator: Saving… / Saved / Not saved – retrying / Offline. */
function SaveStatus({ online, saving, failed }) {
    let icon = <FiCheck aria-hidden="true" />;
    let text = 'All answers saved';
    let tone = 'ok';

    if (!online) {
        icon = <FiWifiOff aria-hidden="true" />;
        text = failed ? 'Offline – answers not saved' : 'Offline';
        tone = 'warn';
    } else if (saving) {
        icon = <FiLoader aria-hidden="true" className="spin" />;
        text = 'Saving…';
        tone = 'busy';
    } else if (failed) {
        icon = <FiAlertTriangle aria-hidden="true" />;
        text = 'Not saved – retrying';
        tone = 'warn';
    }

    return (
        <div className={`save-status save-status--${tone}`} role="status" aria-live="polite">
            {icon}
            <span>{text}</span>
        </div>
    );
}

export default SaveStatus;
