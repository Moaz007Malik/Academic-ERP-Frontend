import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api from '../../services/api';
import PageTitle from '../../components/layout/PageTitle';
import { SectionCard, EmptyState } from '../../components/layout/DetailPageLayout';

// Single-hue magnitude encoding (matches the FeesDashboard/SuperAdmin-Dashboard chart language) —
// every chart on this page has exactly one series, so color carries no identity distinction.
const HUE = '#ea580c';

function MagnitudeBarChart({ data, dataKeyLabel, valueFormatter }) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 16, right: 16, bottom: 8, left: 8 }}>
          <CartesianGrid vertical={false} stroke="#e1e0d9" />
          <XAxis dataKey={dataKeyLabel} tick={{ fontSize: 12, fill: '#898781' }} axisLine={{ stroke: '#c3c2b7' }} tickLine={false} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#898781' }} axisLine={false} tickLine={false} width={50} />
          <Tooltip formatter={valueFormatter} contentStyle={{ fontSize: 13 }} />
          <Bar dataKey="value" fill={HUE} radius={[4, 4, 0, 0]} maxBarSize={40}>
            <LabelList dataKey="value" position="top" formatter={valueFormatter} style={{ fontSize: 11, fill: '#52514e' }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/sa/analytics')
      .then((res) => setData(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-gray-500">Loading analytics...</p>;
  if (!data) return <p className="text-sm text-red-600">Failed to load analytics.</p>;

  const { institutesGrowth, revenueGrowth, moduleAdoption } = data;
  const hasGrowth = institutesGrowth.some((d) => d.value > 0);
  const hasRevenue = revenueGrowth.some((d) => d.value > 0);

  return (
    <>
      <PageTitle title="Platform Analytics" subtitle="Growth, revenue, and module adoption trends — last 12 months" />

      <div className="space-y-5">
        <SectionCard title="New Institutes per Month">
          {hasGrowth ? (
            <MagnitudeBarChart data={institutesGrowth.map((d) => ({ month: d.month, value: d.value }))} dataKeyLabel="month" valueFormatter={(v) => `${v}`} />
          ) : (
            <EmptyState title="No new institutes in this period" />
          )}
        </SectionCard>

        <SectionCard title="Revenue per Month">
          {hasRevenue ? (
            <MagnitudeBarChart data={revenueGrowth.map((d) => ({ month: d.month, value: d.value }))} dataKeyLabel="month" valueFormatter={(v) => `PKR ${v.toLocaleString()}`} />
          ) : (
            <EmptyState title="No revenue recorded in this period" />
          )}
        </SectionCard>

        <SectionCard title="Module Adoption (Top 10)">
          {moduleAdoption.length > 0 ? (
            <MagnitudeBarChart data={moduleAdoption.map((m) => ({ month: m.label, value: m.count }))} dataKeyLabel="month" valueFormatter={(v) => `${v} institutes`} />
          ) : (
            <EmptyState title="No module data yet" />
          )}
        </SectionCard>
      </div>
    </>
  );
}
