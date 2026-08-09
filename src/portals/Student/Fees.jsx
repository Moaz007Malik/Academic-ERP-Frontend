import { useEffect, useState } from 'react';
import api from '../../services/api';
import PageTitle from '../../components/layout/PageTitle';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Select from '../../components/common/Select';
import PaginatedTable from '../../components/common/PaginatedTable';
import { viewPdf } from '../../utils/pdfDownload';

function feeSource(f) {
  if (f.degreeStudent) return { label: `Degree — ${f.degreeStudent.batch?.degree?.name || ''}`, variant: 'success' };
  if (f.individualCourseEnrollment) return { label: `Course — ${f.individualCourseEnrollment.course?.name || ''}`, variant: 'warning' };
  return { label: 'Academic', variant: 'info' };
}

export default function StudentFees() {
  const [data, setData] = useState({ fees: [], pending: [], paid: [], installmentPlans: [] });
  const [requests, setRequests] = useState([]);
  const [tab, setTab] = useState('pending');
  const [form, setForm] = useState({ requestType: 'INSTALLMENT', reason: '' });

  const load = () => {
    api.get('/student/fees').then((res) => setData(res.data.data));
    api.get('/student/fees/requests').then((res) => setRequests(res.data.data || []));
  };

  useEffect(() => { load(); }, []);

  const submitRequest = async (e) => {
    e.preventDefault();
    await api.post('/student/fees/requests', form);
    setForm({ requestType: 'INSTALLMENT', reason: '' });
    load();
  };

  const list = tab === 'pending' ? data.pending : tab === 'history' ? data.paid : data.fees;

  return (
    <>
      <PageTitle title="Fee Details" subtitle="Pending fees, history, and installment requests" />

      <div className="mb-4 flex gap-2 border-b">
        {['pending', 'history', 'all', 'requests'].map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm capitalize ${tab === t ? 'border-b-2 border-orange-600 text-orange-600' : 'text-gray-500'}`}>
            {t === 'history' ? 'Fee History' : t}
          </button>
        ))}
      </div>

      {data.installmentPlans?.length > 0 && tab !== 'requests' && (
        <div className="mb-6 space-y-3">
          <h3 className="font-medium">Installment Plans</h3>
          {data.installmentPlans.map((plan) => (
            <div key={plan.parentFee.id} className="rounded-lg border bg-white p-4 text-sm">
              <p className="font-medium">{plan.parentFee.feeStructure?.name}</p>
              <p className="mb-2 text-xs text-gray-500">
                Remaining balance: {plan.remainingBalance?.toLocaleString()} PKR
              </p>
              <div className="grid gap-1 sm:grid-cols-2">
                {plan.installments.map((inst) => (
                  <div key={inst.id} className="flex justify-between rounded bg-gray-50 px-2 py-1">
                    <span>#{inst.installmentNo} — {inst.dueDate ? new Date(inst.dueDate).toLocaleDateString() : '—'}</span>
                    <Badge variant={inst.status === 'PAID' ? 'success' : 'warning'}>{inst.status}</Badge>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'requests' ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <form onSubmit={submitRequest} className="space-y-3 rounded-xl border bg-white p-5">
            <h3 className="font-medium">Submit Fee Request</h3>
            <Select label="Request Type" value={form.requestType} onChange={(e) => setForm({ ...form, requestType: e.target.value })}>
              <option value="INSTALLMENT">Request Installments</option>
              <option value="DUE_DATE_EXTENSION">Extend Due Date</option>
              <option value="PARTIAL_PAYMENT">Partial Payment</option>
              <option value="CONCESSION">Fee Concession</option>
            </Select>
            <Select label="Related Fee (optional)" value={form.feeId || ''} onChange={(e) => setForm({ ...form, feeId: e.target.value })}>
              <option value="">General request</option>
              {data.pending?.map((f) => <option key={f.id} value={f.id}>{f.feeStructure?.name} — Rs.{f.amount}</option>)}
            </Select>
            <textarea className="w-full rounded border px-3 py-2 text-sm" rows={3} placeholder="Explain your request..."
              value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} required />
            <Button type="submit">Submit Request</Button>
          </form>
          <div className="space-y-2">
            {requests.map((r) => (
              <div key={r.id} className="rounded-lg border bg-white p-3 text-sm">
                <div className="flex justify-between"><span>{r.requestType}</span><Badge variant={r.status === 'PENDING' ? 'warning' : r.status === 'APPROVED' || r.status === 'PARTIAL_APPROVED' ? 'success' : r.status === 'REJECTED' ? 'danger' : 'default'}>{r.status}</Badge></div>
                <p className="text-gray-600">{r.reason}</p>
                {r.status !== 'PENDING' && r.approvedAmount != null && (
                  <p className="mt-1 text-xs text-gray-500">Approved amount: Rs. {Number(r.approvedAmount).toLocaleString()}</p>
                )}
                {r.adminNotes && <p className="mt-1 text-xs italic text-gray-500">Note: {r.adminNotes}</p>}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <PaginatedTable
          emptyTitle="No records"
          columns={[
            { key: 'feeType', label: 'Fee Type', render: (f) => <span>{f.feeStructure?.name}{f.installmentNo ? ` (#${f.installmentNo})` : ''}</span> },
            { key: 'original', label: 'Original', render: (f) => `Rs. ${Number(f.amount || 0).toLocaleString()}` },
            { key: 'discount', label: 'Discount', render: (f) => Number(f.discount || 0) > 0 ? `Rs. ${Number(f.discount).toLocaleString()}` : '—' },
            {
              key: 'payable', label: 'Payable', render: (f) => {
                const payable = Math.max(0, Number(f.amount || 0) + Number(f.fine || 0) - Number(f.discount || 0));
                return <span className="font-medium">Rs. {payable.toLocaleString()}</span>;
              },
            },
            { key: 'dueDate', label: 'Due Date', render: (f) => f.dueDate ? new Date(f.dueDate).toLocaleDateString() : '—' },
            { key: 'status', label: 'Status', render: (f) => <Badge variant={f.status === 'PAID' ? 'success' : 'warning'}>{f.status}</Badge> },
            { key: 'source', label: 'Source', render: (f) => <Badge variant={feeSource(f).variant}>{feeSource(f).label}</Badge> },
            {
              key: 'receipt', label: '', render: (f) => f.status === 'PAID' ? (
                <Button variant="secondary" className="px-2 py-1 text-xs" onClick={() => viewPdf(`${api.defaults.baseURL}/student/fees/${f.id}/receipt.pdf`)}>Receipt</Button>
              ) : null,
            },
          ]}
          rows={list || []}
        />
      )}
    </>
  );
}
