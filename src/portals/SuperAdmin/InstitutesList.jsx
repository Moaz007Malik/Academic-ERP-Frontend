import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import PageTitle from '../../components/layout/PageTitle';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import FilterBar from '../../components/common/FilterBar';
import PaginatedTable from '../../components/common/PaginatedTable';
import { useAsyncSubmit } from '../../hooks/useAsyncSubmit';

const statusVariant = {
  ACTIVE: 'success',
  SUSPENDED: 'warning',
  BLOCKED: 'danger',
  EXPIRED: 'danger',
};

const STATUS_OPTIONS = ['ACTIVE', 'SUSPENDED', 'BLOCKED', 'EXPIRED'];

export default function InstitutesList() {
  const [institutes, setInstitutes] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [filters, setFilters] = useState({ search: '', status: '' });
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(null);
  const [error, setError] = useState('');
  const [renewTarget, setRenewTarget] = useState(null);
  const [renewDays, setRenewDays] = useState('365');
  const { submitting: renewing, run: runRenew } = useAsyncSubmit();

  const load = (page = 1, applied = filters) => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 20 });
    if (applied.search.trim()) params.set('search', applied.search.trim());
    if (applied.status) params.set('status', applied.status);
    api.get(`/sa/institutes?${params}`)
      .then((res) => {
        setInstitutes(res.data.data || []);
        setPagination(res.data.pagination || { page: 1, totalPages: 1, total: 0 });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(1, filters); }, []);

  const handleAction = async (id, action) => {
    setActing(id);
    setError('');
    try {
      await api.post(`/sa/institutes/${id}/${action}`);
      load(pagination.page || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed');
    } finally {
      setActing(null);
    }
  };

  const openRenew = (inst) => {
    setRenewTarget(inst);
    setRenewDays('365');
    setError('');
  };

  const handleRenew = async (e) => {
    e.preventDefault();
    setError('');
    const { skipped } = await runRenew(async () => {
      try {
        const expiry = new Date();
        expiry.setDate(expiry.getDate() + (parseInt(renewDays, 10) || 365));
        await api.put(`/sa/institutes/${renewTarget.id}/renew`, {
          expiryDate: expiry.toISOString(),
          planId: renewTarget.planId,
          paymentRef: `MANUAL-${Date.now()}`,
        });
        setRenewTarget(null);
        load(pagination.page || 1);
      } catch (err) {
        setError(err.response?.data?.message || 'Renewal failed');
        throw err;
      }
    });
    if (skipped) setError('Please wait...');
  };

  const columns = [
    { key: 'code', label: 'Code', render: (i) => <span className="font-mono text-sm">{i.instituteCode}</span> },
    { key: 'name', label: 'Name', render: (i) => <span className="text-sm font-medium text-gray-900">{i.name}</span> },
    { key: 'plan', label: 'Plan', render: (i) => <span className="text-sm text-gray-700">{i.plan?.name || '—'}</span> },
    { key: 'status', label: 'Status', render: (i) => <Badge variant={statusVariant[i.status]}>{i.status}</Badge> },
    { key: 'expiry', label: 'Expiry', render: (i) => <span className="text-sm text-gray-700">{i.expiryDate ? new Date(i.expiryDate).toLocaleDateString() : '—'}</span> },
    {
      key: 'actions', label: '', render: (i) => (
        <div className="flex flex-wrap gap-1" onClick={(e) => e.stopPropagation()}>
          <Link to={`/sa/institutes/${i.id}`}><Button variant="ghost" className="!px-2 !py-1 text-xs">View</Button></Link>
          {i.status !== 'ACTIVE' && (
            <Button variant="ghost" className="!px-2 !py-1 text-xs" disabled={acting === i.id} onClick={() => handleAction(i.id, 'activate')}>Activate</Button>
          )}
          {i.status === 'ACTIVE' && (
            <Button variant="ghost" className="!px-2 !py-1 text-xs" disabled={acting === i.id} onClick={() => handleAction(i.id, 'suspend')}>Suspend</Button>
          )}
          <Button variant="ghost" className="!px-2 !py-1 text-xs" disabled={acting === i.id} onClick={() => openRenew(i)}>Renew</Button>
          <Button variant="danger" className="!px-2 !py-1 text-xs" disabled={acting === i.id} onClick={() => handleAction(i.id, 'block')}>Block</Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageTitle title="Institutes" subtitle="Control institute access: suspend, block, or renew subscriptions.">
        <Link to="/sa/institutes/new"><Button>Create Institute</Button></Link>
      </PageTitle>

      {error && <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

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
        rows={institutes}
        loading={loading}
        pagination={pagination}
        onPageChange={load}
        emptyTitle="No institutes found"
      />

      <Modal open={!!renewTarget} onClose={() => setRenewTarget(null)} title={`Renew — ${renewTarget?.name}`}>
        <form onSubmit={handleRenew} className="space-y-3">
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
          <Input
            label="Extend subscription by (days)"
            type="number"
            min="1"
            value={renewDays}
            onChange={(e) => setRenewDays(e.target.value)}
            required
          />
          <Button type="submit" disabled={renewing}>{renewing ? 'Renewing...' : 'Renew & Activate'}</Button>
        </form>
      </Modal>
    </>
  );
}
