//StatusFilter.jsx
import { useSearchParams } from 'react-router';

function StatusFilter() {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentStatus = searchParams.get('status') || 'all';

  const handleStatusChange = (status) => {
    const nextParams = new URLSearchParams(searchParams);

    if (status === 'all') {
      // Remove status param for 'all' to keep URL clean
      nextParams.delete('status');
    } else {
      nextParams.set('status', status);
    }

    // Reset pagination when filter changes
    nextParams.set('page', '0');
    if (!nextParams.get('limit')) {
      nextParams.set('limit', '99');
    }

    setSearchParams(nextParams);
  };

  return (
    <div>
      <label htmlFor='statusFilter'>Show:</label>
      <select
        id='statusFilter'
        value={currentStatus}
        onChange={(e) => handleStatusChange(e.target.value)}
      >
        <option value='all'>All Todos</option>
        <option value='active'>Active Todos</option>
        <option value='completed'>Completed Todos</option>
      </select>
    </div>
  );
}

export default StatusFilter;