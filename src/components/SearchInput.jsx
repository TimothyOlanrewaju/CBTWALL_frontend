import { FiSearch } from 'react-icons/fi';

function SearchInput({ id, label, value, onChange, placeholder }) {
    return (
        <div className="search-input">
            <label htmlFor={id} className="visually-hidden">
                {label}
            </label>
            <FiSearch className="search-input__icon" aria-hidden="true" />
            <input
                id={id}
                type="search"
                className="form-control"
                value={value}
                placeholder={placeholder}
                onChange={(e) => onChange(e.target.value)}
            />
        </div>
    );
}

export default SearchInput;
