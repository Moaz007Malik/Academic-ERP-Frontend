import { useState } from 'react';
import Badge from './Badge';
import Modal from './Modal';
import { EmptyState } from '../layout/DetailPageLayout';

function slotTitle(s) {
  return s.subject?.name || s.degreeCourse?.name || s.individualCourse?.name || 'Untitled';
}

const TRACK_LABEL = { ACADEMIC: 'Academic', DEGREE: 'Degree', INDIVIDUAL_COURSE: 'Individual Course' };

/** Shared "today's schedule" widget for the Admin/Teacher/Student dashboards — each slot already
 * carries its effective teacher for today (substitute-resolved) from getScheduleForDate(). */
export default function TodaySchedule({ slots = [] }) {
  const [selected, setSelected] = useState(null);

  if (!slots.length) {
    return <EmptyState title="No classes today" message="Nothing on the timetable for today." />;
  }

  return (
    <>
      <div className="space-y-2">
        {slots.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSelected(s)}
            className="flex w-full items-center justify-between gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3 text-left text-sm transition hover:border-orange-200 hover:bg-orange-50/50"
          >
            <div>
              <p className="font-medium text-gray-900">{slotTitle(s)}</p>
              <p className="text-xs text-gray-500">
                {s.startTime} – {s.endTime}{s.room ? ` · Room ${s.room}` : ''}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {s.effectiveTeacher && (
                <span className="text-xs text-gray-600">
                  {s.effectiveTeacher.firstName} {s.effectiveTeacher.lastName}
                </span>
              )}
              {s.isSubstitute && <Badge variant="warning">Substitute</Badge>}
            </div>
          </button>
        ))}
      </div>

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected ? slotTitle(selected) : ''}>
        {selected && (
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-gray-500">Track</dt><dd>{TRACK_LABEL[selected.track] || selected.track}</dd></div>
            <div className="flex justify-between"><dt className="text-gray-500">Time</dt><dd>{selected.startTime} – {selected.endTime}</dd></div>
            {selected.room && <div className="flex justify-between"><dt className="text-gray-500">Room</dt><dd>{selected.room}</dd></div>}
            {selected.section && (
              <div className="flex justify-between"><dt className="text-gray-500">Class / Section</dt><dd>{selected.section.batch?.name} — {selected.section.name}</dd></div>
            )}
            <div className="flex justify-between">
              <dt className="text-gray-500">Teacher</dt>
              <dd>
                {selected.effectiveTeacher ? `${selected.effectiveTeacher.firstName} ${selected.effectiveTeacher.lastName}` : '—'}
                {selected.isSubstitute && <span className="ml-2"><Badge variant="warning">Substitute</Badge></span>}
              </dd>
            </div>
            {selected.isSubstitute && selected.substituteReason && (
              <div className="flex justify-between"><dt className="text-gray-500">Reason</dt><dd>{selected.substituteReason}</dd></div>
            )}
          </dl>
        )}
      </Modal>
    </>
  );
}
