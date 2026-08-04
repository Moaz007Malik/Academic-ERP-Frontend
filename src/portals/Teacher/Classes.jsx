import { useEffect, useState } from 'react';
import api from '../../services/api';
import PageTitle from '../../components/layout/PageTitle';
import Badge from '../../components/common/Badge';
import { SectionCard, EmptyState } from '../../components/layout/DetailPageLayout';

export default function TeacherClasses() {
  const [classes, setClasses] = useState([]);
  const [degreeCourses, setDegreeCourses] = useState([]);
  const [individualCourses, setIndividualCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/teacher/classes'),
      api.get('/teacher/dashboard'),
    ])
      .then(([cRes, dRes]) => {
        setClasses(cRes.data.data || []);
        setDegreeCourses(dRes.data.data?.degreeCourses || []);
        setIndividualCourses(dRes.data.data?.individualCourses || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-gray-500">Loading...</p>;

  const hasAny = classes.length || degreeCourses.length || individualCourses.length;

  return (
    <>
      <PageTitle title="My Classes" subtitle="Academic sections, degree courses, and individual courses you teach" />

      {!hasAny && <EmptyState title="No classes assigned yet" message="Contact your institute admin if this looks wrong." />}

      <div className="space-y-5">
        {classes.length > 0 && (
          <SectionCard title="Academic">
            <div className="grid gap-4 sm:grid-cols-2">
              {classes.map((c, i) => (
                <div key={i} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                  <h3 className="font-semibold text-gray-900">{c.section?.batch?.name} — Section {c.section?.name}</h3>
                  <p className="mt-2 text-sm text-gray-600">Students: {c.section?.students?.length || 0}</p>
                  <div className="mt-3 flex flex-wrap gap-1">
                    {c.subjects?.map((s) => (
                      <span key={s.id} className="rounded-full bg-primary-50 px-2 py-0.5 text-xs text-primary-800">{s.name}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        )}

        {degreeCourses.length > 0 && (
          <SectionCard title="Degree Courses">
            <div className="grid gap-4 sm:grid-cols-2">
              {degreeCourses.map((c) => (
                <div key={c.id} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-gray-900">{c.name}</h3>
                    <Badge variant="success">{c.semester?.batch?.degree?.name || `Semester ${c.semester?.number}`}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-gray-600">{c.semester?.batch?.name} · Semester {c.semester?.number}</p>
                </div>
              ))}
            </div>
          </SectionCard>
        )}

        {individualCourses.length > 0 && (
          <SectionCard title="Individual Courses">
            <div className="grid gap-4 sm:grid-cols-2">
              {individualCourses.map((c) => (
                <div key={c.id} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-gray-900">{c.name}</h3>
                    <Badge variant="warning">{c.code}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-gray-600">Enrolled: {c.enrollments?.length || 0}</p>
                </div>
              ))}
            </div>
          </SectionCard>
        )}
      </div>
    </>
  );
}
