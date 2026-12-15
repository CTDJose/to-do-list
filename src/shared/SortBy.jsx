const VALID_SORT_FIELDS = ["createdAt", "title"];
const VALID_SORT_DIRECTIONS = ["asc", "desc"];

function SortBy({
  sortBy,
  sortDirection,
  onSortByChange,
  onSortDirectionChange,
}) {
  const safeSortBy = VALID_SORT_FIELDS.includes(sortBy)
    ? sortBy
    : "createdAt";

  const safeSortDirection = VALID_SORT_DIRECTIONS.includes(sortDirection)
    ? sortDirection
    : "desc";

  const handleSortByChange = (event) => {
    const value = event.target.value;

    if (VALID_SORT_FIELDS.includes(value)) {
      onSortByChange(value);
    }
  };

  const handleSortDirectionChange = (event) => {
    const value = event.target.value;

    if (VALID_SORT_DIRECTIONS.includes(value)) {
      onSortDirectionChange(value);
    }
  };

  return (
    <>
      <label htmlFor="sortBy">
        Sort by
      </label>

      <select
        id="sortBy"
        value={safeSortBy}
        onChange={handleSortByChange}
      >
        <option value="createdAt">Created At</option>
        <option value="title">Title</option>
      </select>

      <label htmlFor="sortDirection">
        Order
      </label>

      <select
        id="sortDirection"
        value={safeSortDirection}
        onChange={handleSortDirectionChange}
      >
        <option value="desc">Descending</option>
        <option value="asc">Ascending</option>
      </select>
    </>
  );
}

export default SortBy;
