import { useEffect, useMemo, useState } from 'react';
import api from '../../services/api';
import PageTitle from '../../components/layout/PageTitle';
import Button from '../../components/common/Button';
import Select from '../../components/common/Select';
import Modal from '../../components/common/Modal';
import { SectionCard, EmptyState } from '../../components/layout/DetailPageLayout';
import { confirmDelete } from '../../components/common/RowActions';
import { useAsyncSubmit } from '../../hooks/useAsyncSubmit';

const DAYS = [
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
  { value: 7, label: 'Sunday' },
];

const TRACKS = [
  { value: 'ACADEMIC', label: 'Academic' },
  { value: 'DEGREE', label: 'Degree Program' },
  { value: 'INDIVIDUAL_COURSE', label: 'Individual Course' },
];

export default function TimetablePage() {
  const [track, setTrack] = useState('ACADEMIC');
  const [structure, setStructure] = useState({});
  const [teachers, setTeachers] = useState([]);
  const [degrees, setDegrees] = useState([]);
  const [individualCourses, setIndividualCourses] = useState([]);

  const [sectionId, setSectionId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [degreeId, setDegreeId] = useState('');
  const [degreeBatches, setDegreeBatches] = useState([]);
  const [batchId, setBatchId] = useState('');
  const [batchCourses, setBatchCourses] = useState([]);
  const [degreeCourseId, setDegreeCourseId] = useState('');
  const [individualCourseId, setIndividualCourseId] = useState('');

  const [slots, setSlots] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({});
  const [error, setError] = useState('');
  const { submitting, run } = useAsyncSubmit();

  const [subSlot, setSubSlot] = useState(null);
  const [subForm, setSubForm] = useState({ date: '', substituteTeacherId: '', reason: '' });
  const [subError, setSubError] = useState('');

  const allSubjects = structure.classes?.flatMap((c) =>
    (c.subjects || []).map((s) => ({ ...s, className: c.name }))
  ) || [];

  useEffect(() => {
    api.get('/admin/academic/structure').then((res) => setStructure(res.data.data || {})).catch(() => {});
    api.get('/admin/teachers?limit=200').then((res) => setTeachers(res.data.data || [])).catch(() => {});
    api.get('/admin/degrees?limit=100').then((res) => setDegrees(res.data.data || [])).catch(() => {});
    api.get('/admin/individual-courses?limit=100').then((res) => setIndividualCourses(res.data.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (!degreeId) { setDegreeBatches([]); setBatchId(''); return; }
    api.get(`/admin/degrees/${degreeId}`).then((res) => {
      const batches = res.data.data?.batches || [];
      setDegreeBatches(batches);
      setBatchId('');
    }).catch(() => {});
  }, [degreeId]);

  useEffect(() => {
    if (!batchId) { setBatchCourses([]); return; }
    api.get(`/admin/degrees/batches/${batchId}`).then((res) => {
      const semesters = res.data.data?.semesters || [];
      setBatchCourses(semesters.flatMap((s) => (s.courses || []).map((c) => ({ ...c, semesterName: s.name }))));
    }).catch(() => {});
  }, [batchId]);

  const scopeReady = track === 'ACADEMIC'
    ? Boolean(sectionId && subjectId)
    : track === 'DEGREE'
      ? Boolean(degreeCourseId)
      : Boolean(individualCourseId);

  const load = () => {
    if (!scopeReady) { setSlots([]); return; }
    const params = new URLSearchParams({ track });
    if (track === 'ACADEMIC') params.set('sectionId', sectionId);
    if (track === 'DEGREE') params.set('degreeCourseId', degreeCourseId);
    if (track === 'INDIVIDUAL_COURSE') params.set('individualCourseId', individualCourseId);
    api.get(`/admin/timetable?${params}`).then((res) => setSlots(res.data.data || [])).catch(console.error);
  };

  useEffect(() => { load(); }, [track, sectionId, subjectId, degreeCourseId, individualCourseId]);

  const slotsByDay = useMemo(() => {
    const map = {};
    for (const day of DAYS) map[day.value] = [];
    for (const s of slots) {
      if (track === 'ACADEMIC' && s.subjectId !== subjectId) continue;
      if (map[s.dayOfWeek]) map[s.dayOfWeek].push(s);
    }
    Object.values(map).forEach((list) => list.sort((a, b) => a.startTime.localeCompare(b.startTime)));
    return map;
  }, [slots, track, subjectId]);

  const openAdd = () => {
    setForm({ dayOfWeek: 1, startTime: '08:00', endTime: '09:00' });
    setError('');
    setOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const { skipped } = await run(async () => {
      try {
        await api.post('/admin/timetable', {
          track,
          dayOfWeek: Number(form.dayOfWeek),
          startTime: form.startTime,
          endTime: form.endTime,
          room: form.room || null,
          teacherId: form.teacherId || null,
          ...(track === 'ACADEMIC' && { subjectId, sectionId }),
          ...(track === 'DEGREE' && { degreeCourseId }),
          ...(track === 'INDIVIDUAL_COURSE' && { individualCourseId }),
        });
        setOpen(false);
        load();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to save slot');
        throw err;
      }
    });
    if (skipped) setError('Please wait...');
  };

  const handleDelete = async (slot) => {
    if (!confirmDelete('Remove this timetable slot?')) return;
    await api.delete(`/admin/timetable/${slot.id}`);
    load();
  };

  const openSubstitute = (slot) => {
    setSubSlot(slot);
    setSubForm({ date: '', substituteTeacherId: '', reason: '' });
    setSubError('');
  };

  const submitSubstitute = async (e) => {
    e.preventDefault();
    setSubError('');
    try {
      await api.post(`/admin/timetable/${subSlot.id}/substitute`, subForm);
      setSubSlot(null);
    } catch (err) {
      setSubError(err.response?.data?.message || 'Failed to assign substitute');
    }
  };

  const slotLabel = (s) => {
    if (s.track === 'DEGREE') return s.degreeCourse?.name;
    if (s.track === 'INDIVIDUAL_COURSE') return s.individualCourse?.name;
    return s.subject?.name;
  };

  return (
    <>
      <PageTitle title="Timetable" subtitle="Weekly schedule per class, degree course, or individual course — with teacher conflict detection" />
      {error && !open && <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      <SectionCard title="Scope">
        <div className="grid gap-4 sm:grid-cols-3">
          <Select label="Track" value={track} onChange={(e) => { setTrack(e.target.value); setSlots([]); }}>
            {TRACKS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </Select>

          {track === 'ACADEMIC' && (
            <>
              <Select label="Section" value={sectionId} onChange={(e) => setSectionId(e.target.value)}>
                <option value="">Select section</option>
                {structure.sections?.map((s) => (
                  <option key={s.id} value={s.id}>{s.batch?.name} — Section {s.name}</option>
                ))}
              </Select>
              <Select label="Subject" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
                <option value="">Select subject</option>
                {allSubjects.map((s) => <option key={s.id} value={s.id}>{s.name}{s.className ? ` (${s.className})` : ''}</option>)}
              </Select>
            </>
          )}

          {track === 'DEGREE' && (
            <>
              <Select label="Degree" value={degreeId} onChange={(e) => setDegreeId(e.target.value)}>
                <option value="">Select degree</option>
                {degrees.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </Select>
              <Select label="Batch" value={batchId} onChange={(e) => { setBatchId(e.target.value); setDegreeCourseId(''); }} disabled={!degreeId}>
                <option value="">Select batch</option>
                {degreeBatches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </Select>
            </>
          )}

          {track === 'INDIVIDUAL_COURSE' && (
            <Select label="Course" value={individualCourseId} onChange={(e) => setIndividualCourseId(e.target.value)}>
              <option value="">Select course</option>
              {individualCourses.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}
            </Select>
          )}
        </div>

        {track === 'DEGREE' && batchId && (
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <Select label="Course" value={degreeCourseId} onChange={(e) => setDegreeCourseId(e.target.value)}>
              <option value="">Select course</option>
              {batchCourses.map((c) => <option key={c.id} value={c.id}>{c.semesterName} — {c.name}</option>)}
            </Select>
          </div>
        )}

        {scopeReady && (
          <div className="mt-4 flex justify-end">
            <Button onClick={openAdd} className="text-sm">+ Add Slot</Button>
          </div>
        )}
      </SectionCard>

      {!scopeReady ? (
        <div className="mt-5"><EmptyState title="Select a scope above" message="Choose section+subject, a degree course, or an individual course to view its weekly timetable." /></div>
      ) : (
        <div className="mt-5 grid gap-3 lg:grid-cols-4 md:grid-cols-2">
          {DAYS.map((day) => (
            <div key={day.value} className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
              <h4 className="mb-3 text-sm font-semibold text-gray-700">{day.label}</h4>
              {slotsByDay[day.value].length === 0 ? (
                <p className="text-xs text-gray-400">No periods</p>
              ) : (
                <div className="space-y-2">
                  {slotsByDay[day.value].map((s) => (
                    <div key={s.id} className="rounded-xl border border-primary-100 bg-primary-50/60 px-3 py-2 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-primary-900">{s.startTime}–{s.endTime}</p>
                          <p className="text-primary-800">{slotLabel(s)}</p>
                          {s.teacher && <p className="text-gray-500">{s.teacher.firstName} {s.teacher.lastName}</p>}
                          {s.room && <p className="text-gray-400">Room {s.room}</p>}
                        </div>
                        <button type="button" className="font-bold text-red-500 hover:text-red-700" onClick={() => handleDelete(s)}>×</button>
                      </div>
                      <button
                        type="button"
                        onClick={() => openSubstitute(s)}
                        className="mt-2 rounded-lg border border-orange-200 bg-orange-50 px-2 py-1 text-[11px] font-medium text-orange-700 transition-colors hover:bg-orange-100"
                      >
                        Assign Substitute
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Add Timetable Slot">
        <form onSubmit={handleSubmit} className="space-y-3">
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
          <Select label="Day" value={form.dayOfWeek || 1} onChange={(e) => setForm({ ...form, dayOfWeek: e.target.value })}>
            {DAYS.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
          </Select>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Start Time</label>
              <input type="time" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500" value={form.startTime || ''} onChange={(e) => setForm({ ...form, startTime: e.target.value })} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">End Time</label>
              <input type="time" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500" value={form.endTime || ''} onChange={(e) => setForm({ ...form, endTime: e.target.value })} required />
            </div>
          </div>
          <Select label="Teacher" value={form.teacherId || ''} onChange={(e) => setForm({ ...form, teacherId: e.target.value })}>
            <option value="">Unassigned</option>
            {teachers.map((t) => <option key={t.id} value={t.id}>{t.firstName} {t.lastName}</option>)}
          </Select>
          <input
            type="text"
            placeholder="Room (optional)"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            value={form.room || ''}
            onChange={(e) => setForm({ ...form, room: e.target.value })}
          />
          <Button type="submit" disabled={submitting} className="w-full sm:w-auto">{submitting ? 'Saving...' : 'Add Slot'}</Button>
        </form>
      </Modal>

      <Modal open={!!subSlot} onClose={() => setSubSlot(null)} title="Assign Substitute Teacher">
        {subSlot && (
          <form onSubmit={submitSubstitute} className="space-y-3">
            <p className="text-sm text-gray-600">
              {slotLabel(subSlot)} · {subSlot.startTime}–{subSlot.endTime} ({DAYS.find((d) => d.value === subSlot.dayOfWeek)?.label})
            </p>
            {subError && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{subError}</p>}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Date</label>
              <input
                type="date"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                value={subForm.date}
                onChange={(e) => setSubForm({ ...subForm, date: e.target.value })}
                required
              />
            </div>
            <Select label="Substitute Teacher" value={subForm.substituteTeacherId} onChange={(e) => setSubForm({ ...subForm, substituteTeacherId: e.target.value })} required>
              <option value="">Select teacher</option>
              {teachers.filter((t) => t.id !== subSlot.teacherId).map((t) => <option key={t.id} value={t.id}>{t.firstName} {t.lastName}</option>)}
            </Select>
            <input
              type="text"
              placeholder="Reason (optional)"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              value={subForm.reason}
              onChange={(e) => setSubForm({ ...subForm, reason: e.target.value })}
            />
            <Button type="submit" className="w-full sm:w-auto">Assign Substitute</Button>
          </form>
        )}
      </Modal>
    </>
  );
}
