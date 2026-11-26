/** A titled white card grouping related form fields. */
function FormSection({ title, description, children, actions }) {
    return (
        <section className="cbt-card mb-4">
            <div className="cbt-card__header">
                <div>
                    <h2 className="cbt-card__title">{title}</h2>
                    {description && <p className="form-section__desc">{description}</p>}
                </div>
                {actions}
            </div>
            <div className="cbt-card__body">{children}</div>
        </section>
    );
}

export default FormSection;
