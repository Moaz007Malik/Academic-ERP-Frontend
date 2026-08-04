import { useEffect, useState } from 'react';
import api, { getAccessToken } from '../../services/api';
import PageTitle from '../../components/layout/PageTitle';
import Button from '../../components/common/Button';
import Select from '../../components/common/Select';
import Badge from '../../components/common/Badge';
import { SectionCard, StatGrid, StatCard, EmptyState } from '../../components/layout/DetailPageLayout';

const REPORT_TYPES = [
  { key: 'overview', label: 'Overview' },
  { key: 'students', label: 'Students' },
  { key: 'teachers', label: 'Teachers' },
  { key: 'attendance', label: 'Attendance' },
  { key: 'fees', label: 'Fees' },
  { key: 'salary', label: 'Salary' },
  { key: 'exams', label: 'Exams & Results' },
];

function downloadFile(url, token) {
  fetch(url, { headers: { Authorization: `Bearer ${token}` } })
    .then((res) => res.blob())
    .then((blob) => {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = url.split('/').pop().split('?')[0] + (url.includes('format=pdf') ? '.pdf' : '.csv');
      link.click();
      URL.revokeObjectURL(link.href);
    });
}

function ExportButtons({ path, params, pdf }) {
  const token = getAccessToken();
  const qs = new URLSearchParams(params).toString();
  const base = `${api.defaults.baseURL}${path}${qs ? `?${qs}&` : '?'}`;
  return (
    <div className="flex gap-2">
      <Button variant="secondary" className="text-xs" onClick={() => downloadFile(`${base}format=csv`, token)}>Export CSV</Button>
      {pdf && <Button variant="secondary" className="text-xs" onClick={() => downloadFile(`${base}format=pdf`, token)}>Export PDF</Button>}
    </div>
  );
}

export default function ReportsPage() {
  const [type, setType] = useState('overview');
  const [structure, setStructure] = useState({});
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [studentFilters, setStudentFilters] = useState({});
  const [teacherFilters, setTeacherFilters] = useState({});
  const [attendanceFilters, setAttendanceFilters] = useState({ track: 'ACADEMIC' });
  const [feesFilters, setFeesFilters] = useState({});
  const [salaryFilters, setSalaryFilters] = useState({});
  const [exams, setExams] = useState([]);
  const [examId, setExamId] = useState('');

  useEffect(() => {
    api.get('/admin/academic/structure').then((res) => setStructure(res.data.data || {})).catch(() => {});
    api.get('/admin/reports/exams').then((res) => setExams(res.data.data || [])).catch(() => {});
  }, []);

  const filtersFor = { students: studentFilters, teachers: teacherFilters, attendance: attendanceFilters, fees: feesFilters, salary: salaryFilters };

  const load = () => {
    if (type === 'exams') {
      if (!examId) { setData(null); return; }
      setLoading(true);
      api.get(`/admin/reports/exams/${examId}`).then((res) => setData(res.data.data)).catch((err) => setError(err.response?.data?.message || 'Failed to load')).finally(() => setLoading(false));
      return;
    }
    setLoading(true);
    setError('');
    const params = filtersFor[type] || {};
    api.get(`/admin/reports/${type}`, { params })
      .then((res) => setData(res.data.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load report'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [type, studentFilters, teacherFilters, attendanceFilters, feesFilters, salaryFilters, examId]);

  const allSections = structure.sections || [];

  return (
    <>
      <PageTitle title="Reports" subtitle="Institute-wide analytics and exportable reports" />

      <div className="mb-6 flex flex-wrap gap-1 rounded-xl border border-gray-200 bg-white p-1 shadow-sm">
        {REPORT_TYPES.map((t) => (
          <button key={t.key} type="button" onClick={() => setType(t.key)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${type === t.key ? 'bg-primary-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {error && <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
      {loading && <p className="text-sm text-gray-500">Loading...</p>}

      {!loading && type === 'overview' && data && (
        <div className="space-y-5">
          <div className="flex justify-end"><ExportButtons path="/admin/reports/overview" params={{}} pdf /></div>
          <StatGrid cols={4}>
            <StatCard label="Active Students" value={data.totalStudents} />
            <StatCard label="Active Teachers" value={data.totalTeachers} />
            <StatCard label="Academic Classes" value={data.totalClasses} />
            <StatCard label="Degree Programs" value={data.totalDegreePrograms} />
            <StatCard label="Individual Courses" value={data.totalIndividualCourses} />
            <StatCard label="Today's Attendance" value={data.attendanceTodayPct != null ? `${data.attendanceTodayPct}%` : '—'} variant="info" />
            <StatCard label="Fees Collected (Month)" value={`${data.feesCollectedMonth.toLocaleString()} PKR`} variant="success" />
            <StatCard label="Fees Pending" value={`${data.feesPending.toLocaleString()} PKR`} variant="warning" />
          </StatGrid>
          <SectionCard title="Latest Exam">
            {data.lastExam ? (
              <p className="text-sm text-gray-700">{data.lastExam.name} — Pass rate: <strong>{data.lastExam.passRate ?? '—'}%</strong></p>
            ) : <EmptyState title="No published exams yet" />}
          </SectionCard>
        </div>
      )}

      {!loading && type === 'students' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex flex-wrap gap-3">
              <Select label="Section" value={studentFilters.sectionId || ''} onChange={(e) => setStudentFilters({ ...studentFilters, sectionId: e.target.value || undefined })}>
                <option value="">All sections</option>
                {allSections.map((s) => <option key={s.id} value={s.id}>{s.batch?.name} — {s.name}</option>)}
              </Select>
              <Select label="Status" value={studentFilters.status || ''} onChange={(e) => setStudentFilters({ ...studentFilters, status: e.target.value || undefined })}>
                <option value="">All statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="ALUMNI">Alumni</option>
                <option value="EXPELLED">Expelled</option>
                <option value="TRANSFERRED">Transferred</option>
              </Select>
            </div>
            <ExportButtons path="/admin/reports/students" params={studentFilters} />
          </div>
          <ReportTable
            rows={data || []}
            columns={[
              { key: 'rollNumber', label: 'Roll No.' }, { key: 'name', label: 'Name' },
              { key: 'batch', label: 'Batch' }, { key: 'section', label: 'Section' },
              { key: 'status', label: 'Status', badge: true },
            ]}
          />
        </div>
      )}

      {!loading && type === 'teachers' && (
        <div className="space-y-4">
          <div className="flex justify-end"><ExportButtons path="/admin/reports/teachers" params={teacherFilters} /></div>
          <ReportTable
            rows={data || []}
            columns={[
              { key: 'employeeCode', label: 'Code' }, { key: 'name', label: 'Name' },
              { key: 'designation', label: 'Designation' }, { key: 'assignmentsCount', label: 'Assignments' },
              { key: 'status', label: 'Status', badge: true },
            ]}
          />
        </div>
      )}

      {!loading && type === 'attendance' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex flex-wrap gap-3">
              <Select label="Track" value={attendanceFilters.track} onChange={(e) => setAttendanceFilters({ ...attendanceFilters, track: e.target.value })}>
                <option value="ACADEMIC">Academic</option>
                <option value="DEGREE">Degree</option>
                <option value="INDIVIDUAL_COURSE">Individual Course</option>
              </Select>
              {attendanceFilters.track === 'ACADEMIC' && (
                <Select label="Section" value={attendanceFilters.sectionId || ''} onChange={(e) => setAttendanceFilters({ ...attendanceFilters, sectionId: e.target.value || undefined })}>
                  <option value="">All sections</option>
                  {allSections.map((s) => <option key={s.id} value={s.id}>{s.batch?.name} — {s.name}</option>)}
                </Select>
              )}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">From</label>
                <input type="date" className="rounded-lg border border-gray-300 px-3 py-2 text-sm" value={attendanceFilters.dateFrom || ''} onChange={(e) => setAttendanceFilters({ ...attendanceFilters, dateFrom: e.target.value || undefined })} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">To</label>
                <input type="date" className="rounded-lg border border-gray-300 px-3 py-2 text-sm" value={attendanceFilters.dateTo || ''} onChange={(e) => setAttendanceFilters({ ...attendanceFilters, dateTo: e.target.value || undefined })} />
              </div>
            </div>
            <ExportButtons path="/admin/reports/attendance" params={attendanceFilters} />
          </div>
          <ReportTable
            rows={data || []}
            columns={[
              { key: 'rollNumber', label: 'Roll No.' }, { key: 'name', label: 'Name' },
              { key: 'total', label: 'Total' }, { key: 'present', label: 'Present' }, { key: 'absent', label: 'Absent' },
              { key: 'percentage', label: '%', format: (v) => `${v}%` },
            ]}
          />
        </div>
      )}

      {!loading && type === 'fees' && data && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex flex-wrap gap-3">
              <Select label="Track" value={feesFilters.track || ''} onChange={(e) => setFeesFilters({ ...feesFilters, track: e.target.value || undefined })}>
                <option value="">All tracks</option>
                <option value="ACADEMIC">Academic</option>
                <option value="DEGREE">Degree</option>
                <option value="INDIVIDUAL_COURSE">Individual Course</option>
              </Select>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">From</label>
                <input type="date" className="rounded-lg border border-gray-300 px-3 py-2 text-sm" value={feesFilters.dateFrom || ''} onChange={(e) => setFeesFilters({ ...feesFilters, dateFrom: e.target.value || undefined })} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">To</label>
                <input type="date" className="rounded-lg border border-gray-300 px-3 py-2 text-sm" value={feesFilters.dateTo || ''} onChange={(e) => setFeesFilters({ ...feesFilters, dateTo: e.target.value || undefined })} />
              </div>
            </div>
            <ExportButtons path="/admin/reports/fees" params={feesFilters} pdf />
          </div>
          <StatGrid cols={2}>
            <StatCard label="Collected" value={`${data.totals.paidAmount.toLocaleString()} PKR`} variant="success" />
            <StatCard label="Pending" value={`${data.totals.dueAmount.toLocaleString()} PKR`} variant="warning" />
          </StatGrid>
          <ReportTable
            rows={data.rows}
            columns={[
              { key: 'rollNumber', label: 'Roll No.' }, { key: 'student', label: 'Student' }, { key: 'track', label: 'Track' },
              { key: 'fee', label: 'Fee' }, { key: 'amount', label: 'Amount' }, { key: 'status', label: 'Status', badge: true },
            ]}
          />
        </div>
      )}

      {!loading && type === 'salary' && data && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex flex-wrap gap-3">
              <input type="number" placeholder="Month (1-12)" className="w-32 rounded-lg border border-gray-300 px-3 py-2 text-sm" value={salaryFilters.month || ''} onChange={(e) => setSalaryFilters({ ...salaryFilters, month: e.target.value || undefined })} />
              <input type="number" placeholder="Year" className="w-32 rounded-lg border border-gray-300 px-3 py-2 text-sm" value={salaryFilters.year || ''} onChange={(e) => setSalaryFilters({ ...salaryFilters, year: e.target.value || undefined })} />
            </div>
            <ExportButtons path="/admin/reports/salary" params={salaryFilters} />
          </div>
          <StatGrid cols={1}>
            <StatCard label="Total Payroll" value={`${data.totalPayroll.toLocaleString()} PKR`} />
          </StatGrid>
          <ReportTable
            rows={data.rows}
            columns={[
              { key: 'employeeCode', label: 'Code' }, { key: 'teacher', label: 'Teacher' },
              { key: 'month', label: 'Month' }, { key: 'year', label: 'Year' }, { key: 'netAmount', label: 'Net Pay' },
            ]}
            emptyMessage="No salary records for this period yet."
          />
        </div>
      )}

      {!loading && type === 'exams' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <Select label="Exam" value={examId} onChange={(e) => setExamId(e.target.value)}>
              <option value="">Select an exam</option>
              {exams.map((ex) => <option key={ex.id} value={ex.id}>{ex.name}</option>)}
            </Select>
            {examId && <ExportButtons path={`/admin/reports/exams/${examId}`} params={{}} />}
          </div>
          {!examId ? (
            <EmptyState title="Select an exam" message="Choose an exam above to see its result breakdown." />
          ) : data && (
            <>
              <StatGrid cols={4}>
                <StatCard label="Students" value={data.stats.totalStudents} />
                <StatCard label="Passed" value={data.stats.passed} variant="success" />
                <StatCard label="Failed" value={data.stats.failed} variant="danger" />
                <StatCard label="Average" value={data.stats.average} />
              </StatGrid>
              <ReportTable
                rows={data.studentResults.map((s) => ({ rank: s.rank, name: `${s.student.firstName} ${s.student.lastName}`, rollNumber: s.student.rollNumber, obtained: s.totalObtained, max: s.totalMax, percentage: s.percentage }))}
                columns={[
                  { key: 'rank', label: 'Rank' }, { key: 'rollNumber', label: 'Roll No.' }, { key: 'name', label: 'Name' },
                  { key: 'obtained', label: 'Obtained' }, { key: 'max', label: 'Max' }, { key: 'percentage', label: '%', format: (v) => `${v}%` },
                ]}
              />
            </>
          )}
        </div>
      )}
    </>
  );
}

function ReportTable({ rows, columns, emptyMessage }) {
  if (!rows?.length) return <EmptyState title="No records" message={emptyMessage} />;
  return (
    <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
      <table className="min-w-full text-sm">
        <thead className="bg-gray-50">
          <tr>
            {columns.map((c) => <th key={c.key} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">{c.label}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {rows.map((row, i) => (
            <tr key={row.id || i} className="transition hover:bg-gray-50/80">
              {columns.map((c) => (
                <td key={c.key} className="px-4 py-3">
                  {c.badge ? <Badge variant={row[c.key] === 'ACTIVE' ? 'success' : 'default'}>{row[c.key]}</Badge>
                    : c.format ? c.format(row[c.key]) : (row[c.key] ?? '—')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
