import { useEffect, useState } from 'react';
import api from '../../services/api';
import PageTitle from '../../components/layout/PageTitle';
import Badge from '../../components/common/Badge';
import { StatGrid, StatCard, SectionCard, EmptyState } from '../../components/layout/DetailPageLayout';
import TodaySchedule from '../../components/common/TodaySchedule';

export default function TeacherDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/teacher/dashboard').then((res) => setData(res.data.data)).catch(console.error);
  }, []);

  if (!data) return <p className="text-gray-500">Loading...</p>;

  const { teacher, stats, assignments, individualCourses, degreeCourses, upcomingExams, todaySchedule } = data;

  return (
    <>
      <PageTitle title={`Welcome, ${teacher.firstName}`} subtitle={teacher.employeeCode} />

      <StatGrid cols={4}>
        <StatCard label="Classes" value={stats.classesCount} />
        <StatCard label="Subjects" value={stats.subjectsCount} />
        <StatCard label="Students" value={stats.studentCount} />
        <StatCard label="Upcoming Exams" value={upcomingExams?.length || 0} variant="info" />
        {stats.degreeCoursesCount > 0 && <StatCard label="Degree Courses" value={stats.degreeCoursesCount} variant="success" />}
        {stats.individualCoursesCount > 0 && <StatCard label="Individual Courses" value={stats.individualCoursesCount} variant="warning" />}
      </StatGrid>

      <div className="mt-5 space-y-5">
        <SectionCard title="Today's Schedule">
          <TodaySchedule slots={todaySchedule} />
        </SectionCard>

        <SectionCard title="My Academic Assignments">
          {assignments?.length ? (
            <div className="space-y-2">
              {assignments.map((a) => (
                <div key={a.id} className="rounded-lg border border-gray-100 bg-gray-50 p-3 text-sm">
                  {a.section?.batch?.name} — Section {a.section?.name} · <strong>{a.subject?.name}</strong>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No academic assignments" />
          )}
        </SectionCard>

        {degreeCourses?.length > 0 && (
          <SectionCard title="Degree Courses">
            <div className="flex flex-wrap gap-2">
              {degreeCourses.map((c) => (
                <span key={c.id} className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1 text-sm text-primary-800">
                  {c.name} <Badge variant="success">{c.semester?.batch?.degree?.name || `Semester ${c.semester?.number}`}</Badge>
                </span>
              ))}
            </div>
          </SectionCard>
        )}

        {individualCourses?.length > 0 && (
          <SectionCard title="Individual Courses">
            <div className="flex flex-wrap gap-2">
              {individualCourses.map((c) => (
                <span key={c.id} className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1 text-sm text-primary-800">
                  {c.name} <Badge variant="warning">{c.code}</Badge>
                </span>
              ))}
            </div>
          </SectionCard>
        )}

        <SectionCard title="Upcoming Exams">
          {upcomingExams?.length ? (
            <div className="space-y-2">
              {upcomingExams.map((e) => (
                <div key={e.id} className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 p-3 text-sm">
                  <span>{e.name} · {e.examType}</span>
                  <span className="text-xs text-gray-500">{e.startDate ? new Date(e.startDate).toLocaleDateString() : '—'}</span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No upcoming exams" message="Exams for your assigned classes will appear here once scheduled." />
          )}
        </SectionCard>
      </div>
    </>
  );
}
