import { useEffect, useState } from 'react';
import api, { getAccessToken } from '../../services/api';
import PageTitle from '../../components/layout/PageTitle';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import { StatGrid, StatCard, EmptyState } from '../../components/layout/DetailPageLayout';
import PaginatedTable from '../../components/common/PaginatedTable';

const statusVariant = { ACTIVE: 'success', SUSPENDED: 'warning', BLOCKED: 'danger', EXPIRED: 'danger' };

function downloadFile(url, token) {
  fetch(url, { headers: { Authorization: `Bearer ${token}` } })
    .then((res) => res.blob())
    .then((blob) => {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'platform-report.csv';
      link.click();
      URL.revokeObjectURL(link.href);
    });
}

export default function SuperAdminReportsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/sa/reports')
      .then((res) => setData(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const exportCsv = () => {
    const token = getAccessToken();
    downloadFile(`${api.defaults.baseURL}/sa/reports?format=csv`, token);
  };

  if (loading) return <p className="text-gray-500">Loading report...</p>;
  if (!data) return <p className="text-sm text-red-600">Failed to load report.</p>;

  const { rows, totals } = data;

  return (
    <>
      <PageTitle title="Platform Report" subtitle="Institutes, enrollment, and revenue at a glance">
        <Button variant="secondary" onClick={exportCsv}>Export CSV</Button>
      </PageTitle>

      <StatGrid cols={4}>
        <StatCard label="Institutes" value={totals.totalInstitutes} />
        <StatCard label="Students" value={totals.totalStudents} />
        <StatCard label="Teachers" value={totals.totalTeachers} />
        <StatCard label="Total Revenue" value={`PKR ${totals.totalRevenue.toLocaleString()}`} variant="success" />
      </StatGrid>

      <div className="mt-5">
        {rows.length === 0 ? (
          <EmptyState title="No institutes yet" />
        ) : (
          <PaginatedTable
            columns={[
              { key: 'name', label: 'Institute', render: (r) => <span className="text-sm font-medium text-gray-900">{r.name}</span> },
              { key: 'code', label: 'Code', render: (r) => <span className="font-mono text-sm">{r.code}</span> },
              { key: 'plan', label: 'Plan', render: (r) => <span className="text-sm text-gray-700">{r.plan}</span> },
              { key: 'status', label: 'Status', render: (r) => <Badge variant={statusVariant[r.status]}>{r.status}</Badge> },
              { key: 'students', label: 'Students', render: (r) => r.students },
              { key: 'teachers', label: 'Teachers', render: (r) => r.teachers },
              { key: 'revenue', label: 'Revenue', render: (r) => <span className="font-medium">PKR {r.revenue.toLocaleString()}</span> },
            ]}
            rows={rows}
          />
        )}
      </div>
    </>
  );
}
