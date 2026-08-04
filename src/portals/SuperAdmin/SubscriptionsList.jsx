import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import PageTitle from '../../components/layout/PageTitle';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import FilterBar from '../../components/common/FilterBar';
import PaginatedTable from '../../components/common/PaginatedTable';
import { StatGrid, StatCard } from '../../components/layout/DetailPageLayout';

const statusVariant = { ACTIVE: 'success', SUSPENDED: 'warning', BLOCKED: 'danger', EXPIRED: 'danger' };
const STATUS_OPTIONS = ['ACTIVE', 'SUSPENDED', 'BLOCKED', 'EXPIRED'];

function daysLeftVariant(days) {
  if (days == null) return 'default';
  if (days < 0) return 'danger';
  if (days <= 7) return 'warning';
  return 'success';
}

export default function SubscriptionsList() {
  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState({});
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [filters, setFilters] = useState({ search: '', status: '' });
  const [loading, setLoading] = useState(true);

  const load = (page = 1, applied = filters) => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 20 });
    if (applied.search.trim()) params.set('search', applied.search.trim());
    if (applied.status) params.set('status', applied.status);
    api.get(`/sa/subscriptions?${params}`)
      .then((res) => {
        setRows(res.data.data || []);
        setPagination(res.data.pagination || { page: 1, totalPages: 1, total: 0 });
        setSummary(res.data.pagination?.summary || {});
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(1, filters); }, []);

  const columns = [
    { key: 'name', label: 'Institute', render: (i) => <Link to={`/sa/institutes/${i.id}`} className="text-sm font-medium text-primary-700 hover:underline">{i.name}</Link> },
    { key: 'plan', label: 'Plan', render: (i) => <span className="text-sm text-gray-700">{i.plan?.name || '—'}</span> },
    { key: 'status', label: 'Status', render: (i) => <Badge variant={statusVariant[i.status]}>{i.status}</Badge> },
    { key: 'expiry', label: 'Expiry', render: (i) => <span className="text-sm text-gray-700">{i.expiryDate ? new Date(i.expiryDate).toLocaleDateString() : '—'}</span> },
    { key: 'daysLeft', label: 'Days Left', render: (i) => i.daysLeft != null ? <Badge variant={daysLeftVariant(i.daysLeft)}>{i.daysLeft < 0 ? `${Math.abs(i.daysLeft)}d overdue` : `${i.daysLeft}d`}</Badge> : '—' },
    {
      key: 'actions', label: '', render: (i) => (
        <Link to={`/sa/institutes/${i.id}`}><Button variant="ghost" className="!px-2 !py-1 text-xs">Manage</Button></Link>
      ),
    },
  ];

  return (
    <>
      <PageTitle title="Subscriptions" subtitle="Subscription health across every institute, soonest expiry first" />

      <StatGrid cols={4}>
        <StatCard label="Active" value={summary.active} variant="success" />
        <StatCard label="Expiring in 7 days" value={summary.expiringSoon} variant="warning" />
        <StatCard label="Expired" value={summary.expired} variant="danger" />
        <StatCard label="Suspended" value={summary.suspended} variant="warning" />
      </StatGrid>

      <div className="mt-5">
        <FilterBar
          values={filters}
          onChange={setFilters}
          onApply={() => load(1, filters)}
          onReset={() => { const cleared = { search: '', status: '' }; setFilters(cleared); load(1, cleared); }}
          searchPlaceholder="Search name or code..."
          filters={[{ key: 'status', label: 'Status', type: 'select', options: STATUS_OPTIONS.map((s) => ({ value: s, label: s })) }]}
        />

        <PaginatedTable
          columns={columns}
          rows={rows}
          loading={loading}
          pagination={pagination}
          onPageChange={load}
          emptyTitle="No subscriptions found"
        />
      </div>
    </>
  );
}
