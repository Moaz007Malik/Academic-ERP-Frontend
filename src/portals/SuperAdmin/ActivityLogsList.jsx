import { useEffect, useState } from 'react';
import api from '../../services/api';
import PageTitle from '../../components/layout/PageTitle';
import Badge from '../../components/common/Badge';
import FilterBar from '../../components/common/FilterBar';
import PaginatedTable from '../../components/common/PaginatedTable';

export default function ActivityLogsList() {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [filters, setFilters] = useState({ search: '' });
  const [loading, setLoading] = useState(true);

  const load = (page = 1, applied = filters) => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 20 });
    if (applied.search.trim()) params.set('search', applied.search.trim());
    api.get(`/sa/activity?${params}`)
      .then((res) => {
        setLogs(res.data.data || []);
        setPagination(res.data.pagination || { page: 1, totalPages: 1, total: 0 });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(1, filters); }, []);

  const columns = [
    { key: 'time', label: 'Time', render: (l) => <span className="whitespace-nowrap text-sm text-gray-500">{new Date(l.createdAt).toLocaleString()}</span> },
    { key: 'institute', label: 'Institute', render: (l) => <span className="text-sm text-gray-700">{l.institute?.name || '—'}</span> },
    { key: 'user', label: 'User', render: (l) => <span className="text-sm text-gray-700">{l.user ? `${l.user.firstName || ''} ${l.user.lastName || ''}`.trim() : 'System'}</span> },
    { key: 'action', label: 'Action', render: (l) => <span className="font-mono text-xs text-gray-600">{l.action}</span> },
    { key: 'entity', label: 'Entity', render: (l) => <Badge variant="info">{l.entity}</Badge> },
  ];

  return (
    <>
      <PageTitle title="Activity Logs" subtitle="Platform-wide audit trail of actions across all institutes" />

      <FilterBar
        values={filters}
        onChange={setFilters}
        onApply={() => load(1, filters)}
        onReset={() => { setFilters({ search: '' }); load(1, { search: '' }); }}
        searchPlaceholder="Search action or entity..."
      />

      <PaginatedTable
        columns={columns}
        rows={logs}
        loading={loading}
        pagination={pagination}
        onPageChange={load}
        emptyTitle="No activity recorded yet"
        emptyMessage="Actions taken across the platform — fee payments, results published, tickets created, and more — will appear here."
      />
    </>
  );
}
