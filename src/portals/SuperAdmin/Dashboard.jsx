import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api from '../../services/api';
import PageTitle from '../../components/layout/PageTitle';
import { StatGrid, StatCard, SectionCard, EmptyState } from '../../components/layout/DetailPageLayout';

// Mirrors the status semantics already used for institute Badges (ACTIVE=success,
// SUSPENDED=warning, BLOCKED/EXPIRED=danger) — not a categorical identity palette.
const STATUS_COLOR = { Active: '#16a34a', Suspended: '#ea580c', Blocked: '#dc2626', Expired: '#dc2626' };

export default function SuperAdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/sa/dashboard')
      .then((res) => setStats(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const statusData = stats ? [
    { status: 'Active', value: stats.activeInstitutes },
    { status: 'Suspended', value: stats.suspendedInstitutes },
    { status: 'Blocked', value: stats.blockedInstitutes },
    { status: 'Expired', value: stats.expiredInstitutes },
  ].filter((d) => d.value > 0) : [];

  return (
    <>
      <PageTitle title="Super Admin Dashboard" subtitle="Platform-wide overview across all institutes" />
      {loading ? (
        <p className="text-gray-500">Loading dashboard...</p>
      ) : (
        <div className="space-y-6">
          <StatGrid cols={4}>
            <StatCard label="Total Institutes" value={stats?.totalInstitutes} />
            <StatCard label="Active Institutes" value={stats?.activeInstitutes} variant="success" />
            <StatCard label="Expiring Soon (7d)" value={stats?.expiringSoon} variant="warning" />
            <StatCard label="Expired" value={stats?.expiredInstitutes} variant="danger" />
            <StatCard label="Suspended" value={stats?.suspendedInstitutes} variant="warning" />
            <StatCard label="Blocked" value={stats?.blockedInstitutes} variant="danger" />
            <StatCard label="Pending Invoices" value={stats?.pendingInvoices} variant="warning" />
            <StatCard label="Open Tickets" value={stats?.openTickets} variant="info" />
            <StatCard label="Total Students" value={stats?.totalStudents} />
            <StatCard label="Total Teachers" value={stats?.totalTeachers} />
          </StatGrid>

          <SectionCard title="Institutes by Status">
            {statusData.length === 0 ? (
              <EmptyState title="No institutes yet" />
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusData} margin={{ top: 16, right: 16, bottom: 8, left: 8 }}>
                    <CartesianGrid vertical={false} stroke="#e1e0d9" />
                    <XAxis dataKey="status" tick={{ fontSize: 12, fill: '#898781' }} axisLine={{ stroke: '#c3c2b7' }} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#898781' }} axisLine={false} tickLine={false} width={40} />
                    <Tooltip contentStyle={{ fontSize: 13 }} />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={64}>
                      {statusData.map((d) => <Cell key={d.status} fill={STATUS_COLOR[d.status]} />)}
                      <LabelList dataKey="value" position="top" style={{ fontSize: 12, fill: '#52514e' }} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </SectionCard>
        </div>
      )}
    </>
  );
}
