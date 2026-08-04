import { useEffect, useState } from 'react';
import api from '../../services/api';
import PageTitle from '../../components/layout/PageTitle';
import Badge from '../../components/common/Badge';
import Select from '../../components/common/Select';
import { StatGrid, StatCard } from '../../components/layout/DetailPageLayout';
import PaginatedTable from '../../components/common/PaginatedTable';

const SOURCE_LABEL = { ACADEMIC: 'Academic', DEGREE: 'Degree', INDIVIDUAL_COURSE: 'Individual Course' };
const SOURCE_VARIANT = { ACADEMIC: 'info', DEGREE: 'success', INDIVIDUAL_COURSE: 'warning' };

function recordTitle(r) {
  if (r.source === 'DEGREE') return r.degreeCourse?.name;
  if (r.source === 'INDIVIDUAL_COURSE') return r.individualCourse?.name;
  return r.subject?.name;
}

export default function StudentAttendance() {
  const [data, setData] = useState(null);
  const [semesterFilter, setSemesterFilter] = useState('');

  const load = (semesterNumber) => {
    api.get('/student/attendance', { params: semesterNumber ? { semesterNumber } : {} })
      .then((res) => setData(res.data.data))
      .catch(console.error);
  };

  useEffect(() => { load(); }, []);

  if (!data) return <p className="text-gray-500">Loading...</p>;

  const { summary, records, bySemester } = data;
  const semesterOptions = Object.keys(bySemester || {}).sort((a, b) => Number(a) - Number(b));

  const displayRecords = semesterFilter && bySemester?.[semesterFilter]
    ? bySemester[semesterFilter].records
    : records;

  return (
    <>
      <PageTitle title="My Attendance" subtitle={`${summary.percentage}% overall`} />

      {semesterOptions.length > 0 && (
        <div className="mb-4 flex flex-wrap items-end gap-3">
          <Select label="Filter by degree semester" value={semesterFilter} onChange={(e) => { setSemesterFilter(e.target.value); load(e.target.value || undefined); }}>
            <option value="">All records</option>
            {semesterOptions.map((n) => <option key={n} value={n}>Semester {n}</option>)}
          </Select>
        </div>
      )}

      <StatGrid cols={4}>
        <StatCard label="Present" value={summary.present} variant="success" />
        <StatCard label="Absent" value={summary.absent} variant="danger" />
        <StatCard label="Late" value={summary.late} variant="warning" />
        <StatCard label="Total" value={summary.total} />
      </StatGrid>

      {semesterOptions.length > 0 && (
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {semesterOptions.map((n) => {
            const s = bySemester[n];
            const pct = s.total ? Math.round((s.present / s.total) * 100) : 0;
            return (
              <div key={n} className="rounded-lg border border-gray-200 bg-white p-3 text-sm">
                <p className="font-medium text-gray-900">Semester {n}</p>
                <p className="text-gray-600">{s.present}/{s.total} ({pct}%)</p>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-5">
        <PaginatedTable
          emptyTitle="No attendance records yet"
          columns={[
            { key: 'date', label: 'Date', render: (r) => new Date(r.date).toLocaleDateString() },
            { key: 'track', label: 'Track', render: (r) => <Badge variant={SOURCE_VARIANT[r.source] || 'default'}>{SOURCE_LABEL[r.source] || r.source}</Badge> },
            { key: 'subject', label: 'Subject / Course', render: (r) => recordTitle(r) || '—' },
            { key: 'semester', label: 'Semester', render: (r) => r.degreeCourse?.semester?.name || '—' },
            { key: 'status', label: 'Status', render: (r) => <Badge variant={r.status === 'PRESENT' ? 'success' : r.status === 'ABSENT' ? 'danger' : 'warning'}>{r.status}</Badge> },
          ]}
          rows={displayRecords}
        />
      </div>
    </>
  );
}
