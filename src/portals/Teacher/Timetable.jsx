import { useEffect, useState } from 'react';
import api from '../../services/api';
import PageTitle from '../../components/layout/PageTitle';
import Badge from '../../components/common/Badge';
import PaginatedTable from '../../components/common/PaginatedTable';

const DAYS = { 1: 'Monday', 2: 'Tuesday', 3: 'Wednesday', 4: 'Thursday', 5: 'Friday', 6: 'Saturday', 7: 'Sunday' };
const TRACK_VARIANT = { ACADEMIC: 'info', DEGREE: 'success', INDIVIDUAL_COURSE: 'warning' };
const TRACK_LABEL = { ACADEMIC: 'Academic', DEGREE: 'Degree', INDIVIDUAL_COURSE: 'Individual Course' };

function slotTitle(t) {
  return t.subject?.name || t.degreeCourse?.name || t.individualCourse?.name || 'Untitled';
}

function slotClass(t) {
  if (t.section) return `${t.section.batch?.name} / ${t.section.name}`;
  if (t.degreeCourse?.semester) return `Semester ${t.degreeCourse.semester.number}`;
  return '—';
}

export default function TeacherTimetable() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/teacher/timetable')
      .then((res) => setItems(res.data.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageTitle title="My Timetable" subtitle="Academic, Degree, and Individual Course classes in one view" />
      <PaginatedTable
        loading={loading}
        emptyTitle="No timetable assigned yet"
        columns={[
          { key: 'day', label: 'Day', render: (t) => DAYS[t.dayOfWeek] || t.dayOfWeek },
          { key: 'time', label: 'Time', render: (t) => `${t.startTime} – ${t.endTime}` },
          { key: 'title', label: 'Subject / Course', render: (t) => <span className="font-medium">{slotTitle(t)}</span> },
          { key: 'track', label: 'Track', render: (t) => <Badge variant={TRACK_VARIANT[t.track] || 'default'}>{TRACK_LABEL[t.track] || t.track}</Badge> },
          { key: 'class', label: 'Class', render: (t) => slotClass(t) },
          { key: 'room', label: 'Room', render: (t) => t.room || '—' },
        ]}
        rows={items}
      />
    </>
  );
}
