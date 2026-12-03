import { FiPlus } from 'react-icons/fi';

import Section from '../../components/FormSection';
import PartFields from './PartFields';

/** Repeatable list of parts for creating an examination with its parts. */
function PartsEditor({ parts, rowErrors, generalError, onChangePart, onAddPart, onRemovePart, disabled }) {
    return (
        <Section
            title="Examination parts"
            description="An examination needs at least one part, for example General, Professional and PSR. Candidates move freely between all parts. Questions are assigned after the examination is created."
        >
            {generalError && (
                <div className="alert alert-danger" role="alert">
                    {generalError}
                </div>
            )}

            <ol className="list-unstyled mb-0 d-flex flex-column gap-3">
                {parts.map((part, index) => (
                    <li key={part.key}>
                        <fieldset className="part-editor">
                            <legend className="part-editor__legend">
                                <span>Part {index + 1}{part.name.trim() ? `: ${part.name.trim()}` : ''}</span>
                                {parts.length > 1 && (
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-link text-danger"
                                        onClick={() => onRemovePart(index)}
                                        disabled={disabled}
                                    >
                                        Remove<span className="visually-hidden"> part {index + 1}</span>
                                    </button>
                                )}
                            </legend>
                            <PartFields
                                idPrefix={`part-${part.key}`}
                                values={part}
                                errors={rowErrors[index]}
                                disabled={disabled}
                                onChange={(name, value) => onChangePart(index, name, value)}
                            />
                        </fieldset>
                    </li>
                ))}
            </ol>

            <button type="button" className="btn btn-outline-primary mt-3" onClick={onAddPart} disabled={disabled}>
                <FiPlus aria-hidden="true" className="me-1" />
                Add another part
            </button>
        </Section>
    );
}

export default PartsEditor;
