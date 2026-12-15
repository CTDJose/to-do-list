import { useSearchParams } from "react-router";

const VALID_STATUSES = ["all", "active", "completed"];

function StatusFilter() {
  const [searchParams, setSearchParams] = useSearchParams();

  const requestedStatus = searchParams.get("status");

  const currentStatus = VALID_STATUSES.includes(requestedStatus)
    ? requestedStatus
    : "all";

  const handleStatusChange = (status) => {
    if (!VALID_STATUSES.includes(status)) {
      return;
    }

    const nextParams = new URLSearchParams(searchParams);

    if (status === "all") {
      nextParams.delete("status");
    } else {
      nextParams.set("status", status);
    }

    // Reset pagination when filter changes.
    nextParams.set("page", "0");

    if (!nextParams.has("limit")) {
      nextParams.set("limit", "99");
    }

    setSearchParams(nextParams);
  };

  return (
    <div>
      <label htmlFor="statusFilter">
        Show:
      </label>

      <select
        id="statusFilter"
        value={currentStatus}
        onChange={(event) => handleStatusChange(event.target.value)}
      >
        <option value="all">All Todos</option>
        <option value="active">Active Todos</option>
        <option value="completed">Completed Todos</option>
      </select>
    </div>
  );
}

export default StatusFilter;
