import { useEffect, useState } from 'react';
import api from '../../services/api';
import PageTitle from '../../components/layout/PageTitle';
import Badge from '../../components/common/Badge';
import { SectionCard, InfoGrid, StatGrid, StatCard } from '../../components/layout/DetailPageLayout';

export default function SettingsPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/sa/settings').then((res) => setData(res.data.data)).catch(console.error);
  }, []);

  if (!data) return <p className="text-gray-500">Loading...</p>;

  const uptimeHours = Math.floor(data.uptimeSeconds / 3600);
  const uptimeMinutes = Math.floor((data.uptimeSeconds % 3600) / 60);

  return (
    <>
      <PageTitle title="Settings" subtitle="Platform system information and health" />

      <StatGrid cols={4}>
        <StatCard label="Institutes" value={data.totals.totalInstitutes} />
        <StatCard label="Users" value={data.totals.totalUsers} />
        <StatCard label="Students" value={data.totals.totalStudents} />
        <StatCard label="Teachers" value={data.totals.totalTeachers} />
      </StatGrid>

      <div className="mt-5">
        <SectionCard title="System Information" action={<Badge variant={data.dbConnected ? 'success' : 'danger'}>{data.dbConnected ? 'Database Connected' : 'Database Offline'}</Badge>}>
          <InfoGrid
            items={[
              { label: 'Environment', value: data.environment },
              { label: 'Node Version', value: data.nodeVersion },
              { label: 'Server Uptime', value: `${uptimeHours}h ${uptimeMinutes}m` },
            ]}
          />
        </SectionCard>
      </div>
    </>
  );
}
