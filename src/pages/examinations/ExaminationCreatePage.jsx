import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiPlus, FiSave } from 'react-icons/fi';

import { createExaminationWithParts } from '../../api/examinations';
import { normalizeError } from '../../api/client';
import Breadcrumbs from '../../components/Breadcrumbs';
import FormErrorAlert from '../../components/FormErrorAlert';
import Section from '../../components/FormSection';
import InstitutionGate from '../../components/InstitutionGate';
import PageHeader from '../../components/PageHeader';
import useToast from '../../components/toast/useToast';
import { EXAM_DEFAULTS, SUGGESTED_PART_NAMES } from '../../constants/examinations';
import useCatalogue from '../../hooks/useCatalogue';
import useSelectedInstitution from '../../hooks/useSelectedInstitution';
import routePaths from '../../routes/routePaths';
import ClassFields from './ClassFields';
import ExaminationFields from './ExaminationFields';
import PartsEditor from './PartsEditor';
import {
    classKindFor,
    classToPayload,
    examToPayload,
    newClassValues,
    newPartValues,
    partToPayload,
    splitListError,
    validateClass,
    validateExam,
    validatePartsList,
} from './examinationForm';

import './examinations.css';

/** The usual three parts, as a starting point (names are free text). */
const startingParts = () =>
    SUGGESTED_PART_NAMES.map((name, i) => ({ ...newPartValues(), name, order: String(i + 1), key: i + 1 }));

function CreateForm({ slug, institution }) {
    const navigate = useNavigate();
    const toast = useToast();
    const catalogue = useCatalogue(slug);
    const nextKey = useRef(100);

    const [values, setValues] = useState({ ...EXAM_DEFAULTS });
    const [parts, setParts] = useState(startingParts);
    const [classes, setClasses] = useState([]);
    const [errors, setErrors] = useState({});
    const [partErrors, setPartErrors] = useState({ general: '', rowErrors: parts.map(() => ({})) });
    const [classErrors, setClassErrors] = useState({ general: '', rowErrors: [] });
    const [formError, setFormError] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const kind = classKindFor(values.exam_type);

    const changeField = (name, value) => {
        setValues((v) => {
            const next = { ...v, [name]: value };
            // A promotion examination is for staff only.
            if (name === 'exam_type' && value === 'PROMOTION') next.candidate_category = 'STAFF';
            return next;
        });
        setErrors((e) => ({ ...e, [name]: undefined }));
        // Classes and streams are different things: switching type clears them.
        if (name === 'exam_type' && classKindFor(value) !== kind) {
            setClasses([]);
            setClassErrors({ general: '', rowErrors: [] });
        }
    };

    const changePart = (index, name, value) => {
        setParts((list) => list.map((p, i) => (i === index ? { ...p, [name]: value } : p)));
        setPartErrors((pe) => ({ ...pe, rowErrors: pe.rowErrors.map((r, i) => (i === index ? { ...r, [name]: undefined } : r)) }));
    };
    const addPart = () => {
        setParts((list) => [...list, { ...newPartValues(), key: nextKey.current++ }]);
        setPartErrors((pe) => ({ ...pe, rowErrors: [...pe.rowErrors, {}] }));
    };
    const removePart = (index) => {
        setParts((list) => list.filter((_, i) => i !== index));
        setPartErrors((pe) => ({ ...pe, rowErrors: pe.rowErrors.filter((_, i) => i !== index) }));
    };

    const changeClass = (index, name, value) => {
        setClasses((list) => list.map((c, i) => (i === index ? { ...c, [name]: value } : c)));
        setClassErrors((ce) => ({ ...ce, rowErrors: ce.rowErrors.map((r, i) => (i === index ? { ...r, [name]: undefined } : r)) }));
    };
    const addClass = () => {
        setClasses((list) => [...list, { ...newClassValues(), key: nextKey.current++ }]);
        setClassErrors((ce) => ({ ...ce, rowErrors: [...ce.rowErrors, {}] }));
    };
    const removeClass = (index) => {
        setClasses((list) => list.filter((_, i) => i !== index));
        setClassErrors((ce) => ({ ...ce, rowErrors: ce.rowErrors.filter((_, i) => i !== index) }));
    };

    const focusFirstError = () => {
        window.requestAnimationFrame(() => {
            document.querySelector('[aria-invalid="true"], .alert-danger')?.focus?.();
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (submitting) return;
        setFormError(null);

        const examErrors = validateExam(values);
        const partsCheck = validatePartsList(parts);
        const classRowErrors = classes.map((c) => validateClass(c, kind));
        const classGeneral =
            values.exam_type === 'PROMOTION' && values.status !== 'DRAFT' && classes.length === 0
                ? 'Add at least one grade class before publishing a promotion examination.'
                : '';
        setErrors(examErrors);
        setPartErrors({ general: partsCheck.general, rowErrors: partsCheck.rowErrors });
        setClassErrors({ general: classGeneral, rowErrors: classRowErrors });
        const classesValid = !classGeneral && classRowErrors.every((e) => Object.keys(e).length === 0);
        if (Object.keys(examErrors).length > 0 || !partsCheck.valid || !classesValid) {
            setFormError({ message: 'Please correct the highlighted fields and try again.' });
            focusFirstError();
            return;
        }

        setSubmitting(true);
        try {
            const created = await createExaminationWithParts(slug, {
                ...examToPayload(values),
                parts: parts.map(partToPayload),
                classes: classes.map((c) => classToPayload(c, kind)),
            });
            toast.success(`Examination "${created.title}" was created.`);
            navigate(routePaths.admin.examinationDetail(created.id));
        } catch (err) {
            const normalized = normalizeError(err);
            const { parts: partsError, classes: classesError, ...fieldErrors } = normalized.fieldErrors;
            setErrors(fieldErrors);
            setPartErrors(splitListError(partsError, parts.length));
            setClassErrors(splitListError(classesError, classes.length));
            setFormError({ message: normalized.message, status: normalized.status });
            focusFirstError();
            setSubmitting(false);
        }
    };

    const classNoun = kind === 'GRADE' ? 'grade class' : 'profession stream';

    return (
        <form noValidate onSubmit={handleSubmit} aria-busy={submitting}>
            <FormErrorAlert message={formError?.message} status={formError?.status} />
            <p className="text-body">
                Institution: <strong>{institution.name}</strong>
            </p>

            <ExaminationFields values={values} errors={errors} onChange={changeField} disabled={submitting} />

            <Section
                title={kind === 'GRADE' ? 'Grade classes' : 'Profession streams'}
                description={
                    kind === 'GRADE'
                        ? 'One umbrella promotion examination holds a class for each promotion step, for example CONHESS 8 → 9. Staff are placed in their class automatically from their StaffWall grade.'
                        : 'Streams group candidates by profession (and optionally specialty). Candidates are placed in their stream automatically; a specialty stream takes precedence over a general one. Leave empty if everyone sits the same paper.'
                }
            >
                {classErrors.general && (
                    <div className="alert alert-danger" role="alert">
                        {classErrors.general}
                    </div>
                )}
                {catalogue.error && (
                    <div className="alert alert-warning" role="alert">
                        The professions and salary structures could not be loaded. Reload the page to try again.
                    </div>
                )}
                {classes.length === 0 && (
                    <p className="text-body">No {kind === 'GRADE' ? 'grade classes' : 'profession streams'} yet.</p>
                )}
                <ol className="list-unstyled mb-0 d-flex flex-column gap-3">
                    {classes.map((item, index) => (
                        <li key={item.key}>
                            <fieldset className="part-editor">
                                <legend className="part-editor__legend">
                                    <span>
                                        {kind === 'GRADE' ? 'Class' : 'Stream'} {index + 1}
                                    </span>
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-link text-danger"
                                        onClick={() => removeClass(index)}
                                        disabled={submitting}
                                    >
                                        Remove<span className="visually-hidden"> {classNoun} {index + 1}</span>
                                    </button>
                                </legend>
                                {classErrors.rowErrors[index]?.non_field_errors && (
                                    <div className="alert alert-danger py-2" role="alert">
                                        {[].concat(classErrors.rowErrors[index].non_field_errors).join(' ')}
                                    </div>
                                )}
                                <ClassFields
                                    idPrefix={`class-${item.key}`}
                                    kind={kind}
                                    values={item}
                                    errors={classErrors.rowErrors[index]}
                                    onChange={(name, value) => changeClass(index, name, value)}
                                    disabled={submitting}
                                    catalogue={catalogue}
                                />
                            </fieldset>
                        </li>
                    ))}
                </ol>
                <button type="button" className="btn btn-outline-primary mt-3" onClick={addClass} disabled={submitting}>
                    <FiPlus aria-hidden="true" className="me-1" />
                    Add {classNoun}
                </button>
            </Section>

            <PartsEditor
                parts={parts}
                rowErrors={partErrors.rowErrors}
                generalError={partErrors.general}
                onChangePart={changePart}
                onAddPart={addPart}
                onRemovePart={removePart}
                disabled={submitting}
            />

            <div className="form-actions">
                <Link to={routePaths.admin.examinations} className="btn btn-outline-secondary">
                    Cancel
                </Link>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                    {submitting ? (
                        <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                    ) : (
                        <FiSave aria-hidden="true" className="me-2" />
                    )}
                    {submitting ? 'Creating…' : 'Create examination'}
                </button>
            </div>
        </form>
    );
}

function ExaminationCreatePage() {
    const selection = useSelectedInstitution();
    return (
        <>
            <Breadcrumbs
                items={[
                    { label: 'Home', to: routePaths.admin.root },
                    { label: 'Examinations', to: routePaths.admin.examinations },
                    { label: 'Create examination' },
                ]}
            />
            <PageHeader title="Create Examination" subtitle="Configure the examination, its classes or streams, and its parts." />
            <InstitutionGate selection={selection} loadingLabel="Loading…">
                {(slug, institution) => <CreateForm key={slug} slug={slug} institution={institution} />}
            </InstitutionGate>
        </>
    );
}

export default ExaminationCreatePage;
