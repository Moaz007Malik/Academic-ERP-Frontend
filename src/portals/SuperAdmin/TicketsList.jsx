import { useEffect, useState } from 'react';
import api from '../../services/api';
import PageTitle from '../../components/layout/PageTitle';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import FilterBar from '../../components/common/FilterBar';
import { EmptyState } from '../../components/layout/DetailPageLayout';

const statusVariant = {
  OPEN: 'warning',
  IN_PROGRESS: 'info',
  RESOLVED: 'success',
  CLOSED: 'default',
};

const priorityVariant = {
  LOW: 'default',
  MEDIUM: 'info',
  HIGH: 'warning',
  URGENT: 'danger',
};

const STATUS_OPTIONS = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];

export default function TicketsList() {
  const [tickets, setTickets] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [filters, setFilters] = useState({ status: '' });
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(null);
  const [error, setError] = useState('');

  const load = (page = 1, applied = filters) => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 20 });
    if (applied.status) params.set('status', applied.status);
    api.get(`/sa/tickets?${params}`)
      .then((res) => {
        setTickets(res.data.data || []);
        setPagination(res.data.pagination || { page: 1, totalPages: 1, total: 0 });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(1, filters); }, []);

  const closeTicket = async (id) => {
    setActing(id);
    setError('');
    try {
      await api.put(`/sa/tickets/${id}/close`);
      load(pagination.page || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resolve ticket');
    } finally {
      setActing(null);
    }
  };

  return (
    <>
      <PageTitle title="Support Tickets" subtitle="Forwarded technical tickets from institutes" />
      {error && <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      <FilterBar
        values={filters}
        onChange={setFilters}
        onApply={() => load(1, filters)}
        onReset={() => { setFilters({ status: '' }); load(1, { status: '' }); }}
        showSearch={false}
        filters={[{ key: 'status', label: 'Status', type: 'select', options: STATUS_OPTIONS.map((s) => ({ value: s, label: s })) }]}
      />

      {loading ? (
        <p className="text-gray-500">Loading tickets...</p>
      ) : tickets.length === 0 ? (
        <EmptyState title="No escalated tickets" message="Institutes handle student/teacher requests first. Escalated tickets appear here." />
      ) : (
        <div className="space-y-4">
          {tickets.map((ticket) => (
            <div key={ticket.id} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-gray-900">{ticket.subject}</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {ticket.institute?.name} ({ticket.institute?.instituteCode})
                    {' · '}
                    {ticket.createdBy?.firstName} {ticket.createdBy?.lastName}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Badge variant={statusVariant[ticket.status]}>{ticket.status}</Badge>
                  <Badge variant={priorityVariant[ticket.priority]}>{ticket.priority}</Badge>
                </div>
              </div>
              <p className="mt-3 text-sm text-gray-700">{ticket.description}</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-xs text-gray-400">
                  {ticket.category} · {new Date(ticket.createdAt).toLocaleString()}
                </span>
                {ticket.status === 'OPEN' && (
                  <Button variant="ghost" className="!px-2 !py-1 text-xs" disabled={acting === ticket.id}
                    onClick={() => closeTicket(ticket.id)}>Resolve</Button>
                )}
              </div>
            </div>
          ))}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm">
              <span className="text-gray-500">{pagination.total} total · Page {pagination.page} of {pagination.totalPages}</span>
              <div className="flex gap-2">
                <Button variant="secondary" className="px-3 py-1 text-xs" disabled={pagination.page <= 1} onClick={() => load(pagination.page - 1)}>Previous</Button>
                <Button variant="secondary" className="px-3 py-1 text-xs" disabled={pagination.page >= pagination.totalPages} onClick={() => load(pagination.page + 1)}>Next</Button>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
