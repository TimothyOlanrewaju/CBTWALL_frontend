import { FiInbox } from 'react-icons/fi';

function EmptyState({ icon: Icon = FiInbox, title, message, action }) {
    return (
        <div className="state-block">
            <span className="state-block__icon" aria-hidden="true">
                <Icon />
            </span>
            <h2 className="state-block__title">{title}</h2>
            {message && <p className="state-block__text">{message}</p>}
            {action}
        </div>
    );
}

export default EmptyState;
