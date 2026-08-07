import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useSelector } from 'react-redux';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import { SectionCard, StatGrid, StatCard, EmptyState } from '../../components/layout/DetailPageLayout';
import { printFeeReceipt } from '../../utils/printReceipt';

// Validated categorical triad (dataviz skill reference palette, slots 1-3 — pass all-pairs CVD
// checks in both light/dark) — used ONLY for track identity, never for paid/pending/overdue status.
const TRACK_COLOR = { ACADEMIC: '#dc2626', DEGREE: '#ea580c', INDIVIDUAL_COURSE: '#16a34a' };
const TRACK_LABEL = { ACADEMIC: 'Academic', DEGREE: 'Degree', INDIVIDUAL_COURSE: 'Individual Course' };

function money(n) {
  return `${Number(n || 0).toLocaleString()} PKR`;
}

export default function FeesDashboard() {
  const instituteName = useSelector((s) => s.auth.user?.instituteName);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/finance/dashboard')
      .then((res) => setData(res.data.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard'));
  }, []);

  if (error) return <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>;
  if (!data) return <p className="text-sm text-gray-500">Loading...</p>;

  const { overall, byTrack, recentPayments } = data;
  const chartData = Object.entries(byTrack)
    .filter(([, v]) => v.count > 0)
    .map(([track, v]) => ({ track, label: TRACK_LABEL[track], pending: v.pending, fill: TRACK_COLOR[track] }));

  return (
    <div className="space-y-6">
      <StatGrid cols={4}>
        <StatCard label="Total" value={money(overall.collected + overall.pending)} />
        <StatCard label="Collected" value={money(overall.collected)} variant="success" />
        <StatCard label="Pending" value={money(overall.pending)} variant="warning" />
        <StatCard label="Overdue" value={money(overall.overdue)} variant="danger" />
      </StatGrid>

      <SectionCard title="By Track">
        <div className="grid gap-4 sm:grid-cols-3">
          {Object.entries(byTrack).map(([track, v]) => (
            <div key={track} className="rounded-xl border border-gray-200 bg-white p-4">
              <div className="mb-3 flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: TRACK_COLOR[track] }} />
                <p className="font-medium text-gray-900">{TRACK_LABEL[track]}</p>
              </div>
              {v.count === 0 ? (
                <p className="text-xs text-gray-400">No fee records</p>
              ) : (
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between"><span className="text-gray-500">Collected</span><span className="font-medium text-gray-900">{money(v.collected)}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Pending</span><span className="font-medium text-gray-900">{money(v.pending)}</span></div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Overdue</span>
                    <span className="flex items-center gap-1.5 font-medium text-gray-900">
                      {money(v.overdue)}
                      {v.overdueCount > 0 && <Badge variant="danger">{v.overdueCount}</Badge>}
                    </span>
                  </div>
                  <div className="flex justify-between"><span className="text-gray-500">Discounts</span><span className="font-medium text-gray-900">{money(v.discounts)}</span></div>
                </div>
              )}
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Pending Fees by Track">
        {chartData.length === 0 ? (
          <EmptyState title="No pending fees" />
        ) : (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 16, right: 16, bottom: 8, left: 8 }}>
                <CartesianGrid vertical={false} stroke="#e1e0d9" />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#898781' }} axisLine={{ stroke: '#c3c2b7' }} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#898781' }} axisLine={false} tickLine={false} width={70} />
                <Tooltip formatter={(value) => money(value)} contentStyle={{ fontSize: 13 }} />
                <Bar dataKey="pending" radius={[4, 4, 0, 0]} maxBarSize={64}>
                  {chartData.map((d) => <Cell key={d.track} fill={d.fill} />)}
                  <LabelList dataKey="pending" position="top" formatter={(v) => v.toLocaleString()} style={{ fontSize: 12, fill: '#52514e' }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </SectionCard>

      <SectionCard title="Recent Payments (last 30 days)">
        {!recentPayments.length ? (
          <EmptyState title="No recent payments" />
        ) : (
          <div className="overflow-x-auto rounded-lg border border-gray-100">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50">
                <tr className="text-left text-xs uppercase tracking-wide text-gray-500">
                  <th className="px-3 py-2.5">Student</th>
                  <th className="px-3 py-2.5">Track</th>
                  <th className="px-3 py-2.5">Fee</th>
                  <th className="px-3 py-2.5">Amount</th>
                  <th className="px-3 py-2.5">Paid On</th>
                  <th className="px-3 py-2.5"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50/70">
                    <td className="px-3 py-2.5 font-medium text-gray-900">{p.student?.firstName} {p.student?.lastName}</td>
                    <td className="px-3 py-2.5"><Badge>{TRACK_LABEL[p.track]}</Badge></td>
                    <td className="px-3 py-2.5">{p.feeStructure?.name}</td>
                    <td className="px-3 py-2.5">{money(Number(p.amount) - Number(p.discount || 0) + Number(p.fine || 0))}</td>
                    <td className="px-3 py-2.5">{p.paidDate ? new Date(p.paidDate).toLocaleDateString() : '—'}</td>
                    <td className="px-3 py-2.5">
                      <Button variant="secondary" className="px-2 py-1 text-xs" onClick={() => printFeeReceipt({ fee: p, student: p.student, instituteName })}>Receipt</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </div>
  );
}
