import { useEffect, useState } from 'react';
import api from '../../services/api';
import PageTitle from '../../components/layout/PageTitle';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import FilterBar from '../../components/common/FilterBar';
import PaginatedTable from '../../components/common/PaginatedTable';
import { useAsyncSubmit } from '../../hooks/useAsyncSubmit';

const statusVariant = { PENDING: 'warning', PAID: 'success', CANCELLED: 'danger' };
const STATUS_OPTIONS = ['PENDING', 'PAID', 'CANCELLED'];

export default function InvoicesList() {
  const [invoices, setInvoices] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [filters, setFilters] = useState({ search: '', status: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [payTarget, setPayTarget] = useState(null);
  const [paymentRef, setPaymentRef] = useState('');
  const { submitting: paying, run: runPay } = useAsyncSubmit();

  const load = (page = 1, applied = filters) => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 20 });
    if (applied.search.trim()) params.set('search', applied.search.trim());
    if (applied.status) params.set('status', applied.status);
    api.get(`/sa/invoices?${params}`)
      .then((res) => {
        setInvoices(res.data.data || []);
        setPagination(res.data.pagination || { page: 1, totalPages: 1, total: 0 });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(1, filters); }, []);

  const openMarkPaid = (inv) => {
    setPayTarget(inv);
    setPaymentRef(`BANK-${Date.now()}`);
    setError('');
  };

  const markPaid = async (e) => {
    e.preventDefault();
    setError('');
    const { skipped } = await runPay(async () => {
      try {
        await api.put(`/sa/invoices/${payTarget.id}/mark-paid`, { paymentRef: paymentRef.trim() || undefined });
        setPayTarget(null);
        load(pagination.page || 1);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to mark invoice as paid');
        throw err;
      }
    });
    if (skipped) setError('Please wait...');
  };

  const columns = [
    { key: 'number', label: 'Invoice #', render: (inv) => <span className="font-mono text-sm">{inv.invoiceNumber}</span> },
    { key: 'institute', label: 'Institute', render: (inv) => <span className="text-sm text-gray-700">{inv.institute?.name}</span> },
    { key: 'plan', label: 'Plan', render: (inv) => <span className="text-sm text-gray-700">{inv.plan?.name}</span> },
    { key: 'amount', label: 'Amount', render: (inv) => <span className="text-sm font-medium text-gray-900">PKR {Number(inv.amount).toLocaleString()}</span> },
    { key: 'status', label: 'Status', render: (inv) => <Badge variant={statusVariant[inv.status]}>{inv.status}</Badge> },
    { key: 'due', label: 'Due', render: (inv) => <span className="text-sm text-gray-700">{inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : '—'}</span> },
    {
      key: 'actions', label: '', render: (inv) => (
        inv.status === 'PENDING' && (
          <Button variant="ghost" className="!px-2 !py-1 text-xs" onClick={() => openMarkPaid(inv)}>Mark Paid</Button>
        )
      ),
    },
  ];

  return (
    <>
      <PageTitle title="Subscription Invoices" />

      {error && !payTarget && <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      <FilterBar
        values={filters}
        onChange={setFilters}
        onApply={() => load(1, filters)}
        onReset={() => { const cleared = { search: '', status: '' }; setFilters(cleared); load(1, cleared); }}
        searchPlaceholder="Search invoice # or institute..."
        filters={[{ key: 'status', label: 'Status', type: 'select', options: STATUS_OPTIONS.map((s) => ({ value: s, label: s })) }]}
      />

      <PaginatedTable
        columns={columns}
        rows={invoices}
        loading={loading}
        pagination={pagination}
        onPageChange={load}
        emptyTitle="No invoices found"
      />

      <Modal open={!!payTarget} onClose={() => setPayTarget(null)} title={`Mark Paid — ${payTarget?.invoiceNumber}`}>
        <form onSubmit={markPaid} className="space-y-3">
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
          <Input
            label="Payment reference (optional)"
            value={paymentRef}
            onChange={(e) => setPaymentRef(e.target.value)}
          />
          <Button type="submit" disabled={paying}>{paying ? 'Saving...' : 'Mark as Paid'}</Button>
        </form>
      </Modal>
    </>
  );
}
