import { useEffect, useState } from 'react';
import api from '../../services/api';
import PageTitle from '../../components/layout/PageTitle';
import Badge from '../../components/common/Badge';
import { EmptyState } from '../../components/layout/DetailPageLayout';

const DAYS = [
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
  { value: 7, label: 'Sunday' },
];

const TRACK_VARIANT = { ACADEMIC: 'info', DEGREE: 'success', INDIVIDUAL_COURSE: 'warning' };
const TRACK_LABEL = { ACADEMIC: 'Academic', DEGREE: 'Degree', INDIVIDUAL_COURSE: 'Individual Course' };

function slotTitle(t) {
  return t.subject?.name || t.degreeCourse?.name || t.individualCourse?.name || 'Untitled';
}

export default function StudentTimetable() {
  const [timetable, setTimetable] = useState([]);

  useEffect(() => {
    api.get('/student/timetable').then((res) => setTimetable(res.data.data || [])).catch(console.error);
  }, []);

  const byDay = {};
  timetable.forEach((t) => {
    if (!byDay[t.dayOfWeek]) byDay[t.dayOfWeek] = [];
    byDay[t.dayOfWeek].push(t);
  });

  return (
    <>
      <PageTitle title="Timetable" subtitle="Academic, Degree, and Individual Course classes in one view" />
      {timetable.length === 0 ? (
        <EmptyState title="No timetable assigned yet" message="Your class schedule will appear here once your institute publishes it." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DAYS.filter((d) => byDay[d.value]?.length).map((d) => (
            <div key={d.value} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <h3 className="mb-2 font-semibold text-gray-900">{d.label}</h3>
              <ul className="space-y-2 text-sm">
                {byDay[d.value].map((t) => (
                  <li key={t.id} className="rounded-lg bg-gray-50 p-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium text-gray-900">{slotTitle(t)}</p>
                      <Badge variant={TRACK_VARIANT[t.track] || 'default'}>{TRACK_LABEL[t.track] || t.track}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-gray-500">{t.startTime} — {t.endTime}</p>
                    {t.teacher && <p className="text-xs text-gray-500">{t.teacher.firstName} {t.teacher.lastName}</p>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
