import { useEffect, useMemo, useState } from 'react';
import api from '../../services/api';
import PageTitle from '../../components/layout/PageTitle';
import Button from '../../components/common/Button';
import Select from '../../components/common/Select';
import { SectionCard, StatGrid, StatCard, EmptyState } from '../../components/layout/DetailPageLayout';
import PaginatedTable from '../../components/common/PaginatedTable';
import Badge from '../../components/common/Badge';
import { useAsyncSubmit } from '../../hooks/useAsyncSubmit';

const STATUSES = ['PRESENT', 'ABSENT', 'LATE', 'LEAVE'];
const STATUS_BTN = {
  PRESENT: 'border-green-300 bg-green-50 text-green-800 ring-1 ring-green-200',
  ABSENT: 'border-red-300 bg-red-50 text-red-800 ring-1 ring-red-200',
  LATE: 'border-orange-300 bg-orange-50 text-orange-800 ring-1 ring-orange-200',
  LEAVE: 'border-orange-300 bg-orange-50 text-orange-800 ring-1 ring-orange-200',
};

function summarize(students, records) {
  const acc = { total: students.length, PRESENT: 0, ABSENT: 0, LATE: 0, LEAVE: 0 };
  students.forEach((s) => { acc[records[s.id] || 'PRESENT'] += 1; });
  return acc;
}

function RosterEditor({ students, records, setRecords, onSave, saving }) {
  const summary = useMemo(() => summarize(students, records), [students, records]);
  const setAll = (status) => {
    const next = {};
    students.forEach((s) => { next[s.id] = status; });
    setRecords(next);
  };
  return (
    <div className="space-y-4">
      <StatGrid cols={4}>
        <StatCard label="Present" value={summary.PRESENT} variant="success" />
        <StatCard label="Absent" value={summary.ABSENT} variant="danger" />
        <StatCard label="Late" value={summary.LATE} variant="warning" />
        <StatCard label="Leave" value={summary.LEAVE} variant="info" />
      </StatGrid>
      <div className="flex flex-wrap gap-2">
        {STATUSES.map((st) => (
          <button key={st} type="button" onClick={() => setAll(st)} className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition hover:brightness-95 ${STATUS_BTN[st]}`}>
            Mark all {st.toLowerCase()}
          </button>
        ))}
      </div>
      <PaginatedTable
        columns={[
          { key: 'roll', label: 'Roll', render: (s) => <span className="font-mono text-xs text-gray-600">{s.rollNumber}</span> },
          { key: 'name', label: 'Student', render: (s) => <span className="font-medium text-gray-900">{s.firstName} {s.lastName}</span> },
          {
            key: 'status', label: 'Status', render: (s) => (
              <div className="flex flex-wrap gap-1.5">
                {STATUSES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setRecords({ ...records, [s.id]: st })}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium transition ${(records[s.id] || 'PRESENT') === st ? STATUS_BTN[st] : 'border-gray-200 bg-white text-gray-500 hover:bg-gray-50'}`}
                  >
                    {st.charAt(0) + st.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
            ),
          },
        ]}
        rows={students}
        emptyTitle="No students found"
      />
      <div className="flex justify-end">
        <Button disabled={saving} onClick={onSave}>{saving ? 'Saving...' : 'Save Attendance'}</Button>
      </div>
    </div>
  );
}

export default function TeacherAttendance() {
  const [dashboard, setDashboard] = useState(null);
  const [sectionId, setSectionId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [timetableId, setTimetableId] = useState('');
  const [students, setStudents] = useState([]);
  const [records, setRecords] = useState({});
  const [msg, setMsg] = useState('');
  const { submitting, run } = useAsyncSubmit();

  const [icCourseId, setIcCourseId] = useState('');
  const [icStudents, setIcStudents] = useState([]);
  const [icRecords, setIcRecords] = useState({});
  const { submitting: icSubmitting, run: runIc } = useAsyncSubmit();

  const [degreeCourseId, setDegreeCourseId] = useState('');
  const [degreeStudents, setDegreeStudents] = useState([]);
  const [degreeRecords, setDegreeRecords] = useState({});
  const [degreeLoading, setDegreeLoading] = useState(false);
  const { submitting: degreeSubmitting, run: runDegree } = useAsyncSubmit();

  useEffect(() => {
    api.get('/teacher/dashboard').then((res) => setDashboard(res.data.data));
  }, []);

  const assignments = dashboard?.assignments || [];
  const individualCourses = dashboard?.individualCourses || [];
  const degreeCourses = dashboard?.degreeCourses || [];
  const sections = [...new Map(assignments.map((a) => [a.sectionId, a.section])).values()];
  const subjectsForSection = assignments.filter((a) => a.sectionId === sectionId);
  const todayAcademicSlots = (dashboard?.todaySchedule || []).filter((s) => s.track === 'ACADEMIC');

  const pickTodaySlot = (slot) => {
    setTimetableId(slot.id);
    setSectionId(slot.sectionId);
    setSubjectId(slot.subjectId);
    setDate(new Date().toISOString().slice(0, 10));
  };

  useEffect(() => {
    if (!sectionId) return;
    api.get('/teacher/students').then((res) => {
      const list = (res.data.data || []).filter((s) => s.currentSectionId === sectionId);
      setStudents(list);
      const init = {};
      list.forEach((s) => { init[s.id] = 'PRESENT'; });
      setRecords(init);
    });
  }, [sectionId]);

  useEffect(() => {
    if (!icCourseId) return;
    const course = individualCourses.find((c) => c.id === icCourseId);
    const list = course?.enrollments?.map((e) => e.student) || [];
    setIcStudents(list);
    const init = {};
    list.forEach((s) => { init[s.id] = 'PRESENT'; });
    setIcRecords(init);
  }, [icCourseId, individualCourses]);

  useEffect(() => {
    if (!degreeCourseId) { setDegreeStudents([]); return; }
    setDegreeLoading(true);
    api.get(`/teacher/degree-courses/${degreeCourseId}/students`)
      .then((res) => {
        const list = (res.data.data || []).map((ds) => ds.student);
        setDegreeStudents(list);
        const init = {};
        list.forEach((s) => { init[s.id] = 'PRESENT'; });
        setDegreeRecords(init);
      })
      .catch(console.error)
      .finally(() => setDegreeLoading(false));
  }, [degreeCourseId]);

  const save = async () => {
    setMsg('');
    const { skipped } = await run(async () => {
      const payload = students.map((s) => ({ studentId: s.id, status: records[s.id] || 'PRESENT' }));
      await api.post('/teacher/attendance/mark', {
        date, subjectId, sectionId, records: payload,
        ...(timetableId && { timetableId }),
      });
      setMsg('Academic attendance saved');
    });
    if (skipped) setMsg('Please wait...');
  };

  const saveIc = async () => {
    setMsg('');
    const { skipped } = await runIc(async () => {
      const payload = icStudents.map((s) => ({ studentId: s.id, status: icRecords[s.id] || 'PRESENT' }));
      await api.post(`/teacher/individual-courses/${icCourseId}/attendance/mark`, { date, records: payload });
      setMsg('Individual course attendance saved');
    });
    if (skipped) setMsg('Please wait...');
  };

  const saveDegree = async () => {
    setMsg('');
    const { skipped } = await runDegree(async () => {
      const payload = degreeStudents.map((s) => ({ studentId: s.id, status: degreeRecords[s.id] || 'PRESENT' }));
      await api.post(`/teacher/degree-courses/${degreeCourseId}/attendance/mark`, { date, records: payload });
      setMsg('Degree course attendance saved');
    });
    if (skipped) setMsg('Please wait...');
  };

  return (
    <>
      <PageTitle title="Mark Attendance" subtitle="Academic, Degree, and Individual Course classes" />
      {msg && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-2.5 text-sm text-green-800">
          <span>✓</span> {msg}
        </div>
      )}

      <SectionCard title="Academic">
        <div className="mb-4 grid gap-4 sm:grid-cols-3">
          <Select label="Section" value={sectionId} onChange={(e) => { setSectionId(e.target.value); setSubjectId(''); setTimetableId(''); }}>
            <option value="">Select</option>
            {sections.map((s) => <option key={s.id} value={s.id}>{s.batch?.name} — {s.name}</option>)}
          </Select>
          <Select label="Subject" value={subjectId} onChange={(e) => { setSubjectId(e.target.value); setTimetableId(''); }}>
            <option value="">Select</option>
            {subjectsForSection.map((a) => <option key={a.subjectId} value={a.subjectId}>{a.subject?.name}</option>)}
          </Select>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Date</label>
            <input type="date" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500" value={date} onChange={(e) => { setDate(e.target.value); setTimetableId(''); }} />
          </div>
        </div>
        {todayAcademicSlots.length > 0 && (
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-gray-500">Today's classes:</span>
            {todayAcademicSlots.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => pickTodaySlot(s)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
                  timetableId === s.id ? 'border-orange-400 bg-orange-100 text-orange-800' : 'border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100'
                }`}
              >
                {s.startTime} {s.subject?.name}
                {s.isSubstitute && <Badge variant="warning">Substitute</Badge>}
              </button>
            ))}
          </div>
        )}
        {sectionId && subjectId ? (
          students.length > 0 ? (
            <RosterEditor students={students} records={records} setRecords={setRecords} onSave={save} saving={submitting} />
          ) : (
            <EmptyState title="No students in this section" />
          )
        ) : (
          <EmptyState title="Select section and subject" />
        )}
      </SectionCard>

      {degreeCourses.length > 0 && (
        <div className="mt-5">
          <SectionCard title="Degree Courses">
            <div className="mb-4 grid gap-4 sm:grid-cols-3">
              <Select label="Degree Course" value={degreeCourseId} onChange={(e) => setDegreeCourseId(e.target.value)}>
                <option value="">Select course</option>
                {degreeCourses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </div>
            {degreeCourseId ? (
              degreeLoading ? (
                <p className="text-sm text-gray-500">Loading roster...</p>
              ) : degreeStudents.length > 0 ? (
                <RosterEditor students={degreeStudents} records={degreeRecords} setRecords={setDegreeRecords} onSave={saveDegree} saving={degreeSubmitting} />
              ) : (
                <EmptyState title="No students enrolled in this course" />
              )
            ) : (
              <EmptyState title="Select a degree course" />
            )}
          </SectionCard>
        </div>
      )}

      {individualCourses.length > 0 && (
        <div className="mt-5">
          <SectionCard title="Individual Courses">
            <div className="mb-4 grid gap-4 sm:grid-cols-3">
              <Select label="Individual Course" value={icCourseId} onChange={(e) => setIcCourseId(e.target.value)}>
                <option value="">Select course</option>
                {individualCourses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </div>
            {icCourseId ? (
              icStudents.length > 0 ? (
                <RosterEditor students={icStudents} records={icRecords} setRecords={setIcRecords} onSave={saveIc} saving={icSubmitting} />
              ) : (
                <EmptyState title="No students enrolled in this course" />
              )
            ) : (
              <EmptyState title="Select an individual course" />
            )}
          </SectionCard>
        </div>
      )}
    </>
  );
}
