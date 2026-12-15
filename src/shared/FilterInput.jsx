const MAX_FILTER_LENGTH = 100;

function FilterInput({ filterTerm, onFilterChange }) {
  const safeFilterTerm =
    typeof filterTerm === 'string' ? filterTerm : '';

  return (
    <div>
      <label htmlFor="filterInput">
        Search todos:
      </label>

      <input
        type="text"
        id="filterInput"
        value={safeFilterTerm}
        onChange={(event) =>
          onFilterChange(
            event.target.value.slice(0, MAX_FILTER_LENGTH)
          )
        }
        placeholder="Search by title..."
        maxLength={MAX_FILTER_LENGTH}
      />
    </div>
  );
}

export default FilterInput;
