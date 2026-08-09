import { useEffect, useState } from 'react';
import api from '../../services/api';
import PageTitle from '../../components/layout/PageTitle';
import Badge from '../../components/common/Badge';
import { StatGrid, StatCard, SectionCard, EmptyState } from '../../components/layout/DetailPageLayout';
import TodaySchedule from '../../components/common/TodaySchedule';

export default function StudentDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/student/dashboard').then((res) => setData(res.data.data)).catch(console.error);
  }, []);

  if (!data) return <p className="text-gray-500">Loading...</p>;

  const { student, stats, enrollments, recentResults, recentDegreeResults, todaySchedule } = data;
  const hasAnyEnrollment = enrollments.academic || enrollments.degree || enrollments.individualCourses?.length > 0;

  const subtitleParts = [];
  if (enrollments.academic) subtitleParts.push(`${enrollments.academic.batchName || ''}${enrollments.academic.sectionName ? ` — Section ${enrollments.academic.sectionName}` : ''}`);
  if (enrollments.degree) subtitleParts.push(`${enrollments.degree.degreeName || ''} · Semester ${enrollments.degree.semesterNumber}`);
  if (enrollments.individualCourses?.length) subtitleParts.push(`${enrollments.individualCourses.length} individual course${enrollments.individualCourses.length > 1 ? 's' : ''}`);

  return (
    <>
      <PageTitle title={`Welcome, ${student.firstName}`} subtitle={subtitleParts.join('  •  ')} />

      <StatGrid cols={3}>
        <StatCard label="Overall Attendance" value={stats.attendancePct} suffix="%" />
        <StatCard label="Pending Fees" value={stats.pendingFees} variant={stats.pendingFees > 0 ? 'warning' : 'success'} />
        <StatCard label="Recent Results" value={stats.recentResultsCount} />
      </StatGrid>

      <div className="mt-5">
        <SectionCard title="Today's Schedule">
          <TodaySchedule slots={todaySchedule} />
        </SectionCard>
      </div>

      {!hasAnyEnrollment && (
        <div className="mt-5">
          <EmptyState title="No active enrollment" message="You are not currently enrolled in any program. Contact your institute admin if this looks wrong." />
        </div>
      )}

      <div className="mt-5 space-y-5">
        {enrollments.academic && (
          <SectionCard
            title="Academic"
            action={<Badge variant="info">{enrollments.academic.attendancePct}% attendance</Badge>}
          >
            {recentResults?.length ? (
              <div className="space-y-2">
                {recentResults.map((r) => (
                  <div key={r.id} className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 p-3 text-sm">
                    <span>{r.subject?.name} — {r.exam?.name}</span>
                    <Badge variant={r.isPassed ? 'success' : 'danger'}>{r.grade} ({r.totalMarks}/{r.maxMarks})</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No published results yet.</p>
            )}
          </SectionCard>
        )}

        {enrollments.degree && (
          <SectionCard
            title={`Degree — ${enrollments.degree.degreeName || ''}`}
            action={<Badge variant="info">{enrollments.degree.attendancePct}% attendance</Badge>}
          >
            <p className="mb-3 text-sm text-gray-500">{enrollments.degree.batchName} · Semester {enrollments.degree.semesterNumber}</p>
            {recentDegreeResults?.length ? (
              <div className="space-y-2">
                {recentDegreeResults.map((r) => (
                  <div key={r.id} className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 p-3 text-sm">
                    <span>{r.degreeCourse?.name} — {r.semester?.name}</span>
                    <Badge variant={r.isPassed ? 'success' : 'danger'}>{r.grade} ({r.totalMarks}/{r.maxMarks})</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No published results yet.</p>
            )}
          </SectionCard>
        )}

        {enrollments.individualCourses?.length > 0 && (
          <SectionCard
            title="Individual Courses"
            action={<Badge variant="info">{stats.individualCourseAttendancePct}% attendance</Badge>}
          >
            <div className="space-y-2">
              {enrollments.individualCourses.map((c) => (
                <div key={c.enrollmentId} className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 p-3 text-sm">
                  <div>
                    <p className="font-medium text-gray-900">{c.courseName}</p>
                    <p className="text-xs text-gray-500">{c.courseCode}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {Number(c.feeDue) > 0 && <Badge variant="warning">Fee due: {c.feeDue}</Badge>}
                    <Badge variant={c.status === 'ENROLLED' ? 'success' : 'default'}>{c.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        )}
      </div>
    </>
  );
}
