import { useEffect, useState } from 'react';
import api from '../../services/api';
import PageTitle from '../../components/layout/PageTitle';
import Button from '../../components/common/Button';
import Select from '../../components/common/Select';
import Badge from '../../components/common/Badge';
import PaginatedTable from '../../components/common/PaginatedTable';
import GradePolicyPanel from '../../components/common/GradePolicyPanel';
import { EmptyState } from '../../components/layout/DetailPageLayout';
import { useAsyncSubmit } from '../../hooks/useAsyncSubmit';
import { getGradeFromMarks, DEFAULT_GRADE_SCALE } from '../../utils/grading';

function gradeVariant(grade) {
  if (['A+', 'A'].includes(grade)) return 'success';
  if (['B', 'C'].includes(grade)) return 'info';
  if (grade === 'F') return 'danger';
  return 'default';
}

export default function TeacherMarks() {
  const [dashboard, setDashboard] = useState(null);
  const [exams, setExams] = useState([]);
  const [gradeScale, setGradeScale] = useState(DEFAULT_GRADE_SCALE);
  const [examId, setExamId] = useState('');
  const [sectionId, setSectionId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [students, setStudents] = useState([]);
  const [marks, setMarks] = useState({});
  const [msg, setMsg] = useState('');
  const { submitting, run } = useAsyncSubmit();

  useEffect(() => {
    Promise.all([api.get('/teacher/dashboard'), api.get('/teacher/exams')])
      .then(([dRes, eRes]) => {
        setDashboard(dRes.data.data);
        setExams(eRes.data.data?.exams || []);
        setGradeScale(eRes.data.data?.gradeScale || DEFAULT_GRADE_SCALE);
      });
  }, []);

  const assignments = dashboard?.assignments || [];
  const sections = [...new Map(assignments.map((a) => [a.sectionId, a.section])).values()];

  useEffect(() => {
    if (!sectionId) return;
    api.get('/teacher/students').then((res) => {
      setStudents((res.data.data || []).filter((s) => s.currentSectionId === sectionId));
    });
  }, [sectionId]);

  const exam = exams.find((e) => e.id === examId);

  const save = async () => {
    if (exam) {
      const overMax = students.some((s) =>
        ['theory', 'practical', 'internal'].some((f) => {
          const value = marks[s.id]?.[f];
          return value !== undefined && value !== '' && Number(value) > Number(exam[`${f}Max`]);
        })
      );
      if (overMax) {
        setMsg('Some marks exceed their maximum — fix the highlighted fields before saving.');
        return;
      }
    }
    const { skipped } = await run(async () => {
      const entries = students.map((s) => ({
        studentId: s.id,
        theoryMarks: Number(marks[s.id]?.theory) || 0,
        practicalMarks: Number(marks[s.id]?.practical) || 0,
        internalMarks: Number(marks[s.id]?.internal) || 0,
      }));
      await api.post('/teacher/marks', { examId, subjectId, sectionId, entries });
      setMsg('Marks saved');
    });
    if (skipped) setMsg('Please wait...');
  };

  return (
    <>
      <PageTitle title="Enter Marks" subtitle="Theory + Practical + Internal (Pakistani system)" />
      {msg && <p className={`mb-4 text-sm ${msg.includes('exceed') ? 'text-red-600' : 'text-green-600'}`}>{msg}</p>}
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <Select label="Exam" value={examId} onChange={(e) => setExamId(e.target.value)}>
          <option value="">Select exam</option>
          {exams.map((ex) => <option key={ex.id} value={ex.id}>{ex.name}</option>)}
        </Select>
        <Select label="Section" value={sectionId} onChange={(e) => setSectionId(e.target.value)}>
          <option value="">Select</option>
          {sections.map((s) => <option key={s.id} value={s.id}>{s.batch?.name} — {s.name}</option>)}
        </Select>
        <Select label="Subject" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
          <option value="">Select</option>
          {assignments.filter((a) => a.sectionId === sectionId).map((a) => (
            <option key={a.subjectId} value={a.subjectId}>{a.subject?.name}</option>
          ))}
        </Select>
      </div>
      {exam && (
        <div className="mb-4">
          <GradePolicyPanel
            theoryMax={Number(exam.theoryMax)}
            practicalMax={Number(exam.practicalMax)}
            internalMax={Number(exam.internalMax)}
            passPercentage={Number(exam.passPercentage)}
            gradeScale={gradeScale}
          />
        </div>
      )}
      {examId && sectionId && subjectId && (
        students.length > 0 ? (
          <>
            <PaginatedTable
              columns={[
                { key: 'roll', label: 'Roll', render: (s) => <span className="font-mono text-xs text-gray-600">{s.rollNumber}</span> },
                { key: 'name', label: 'Name', render: (s) => <span className="font-medium text-gray-900">{s.firstName} {s.lastName}</span> },
                ...['theory', 'practical', 'internal'].map((f) => {
                  const max = exam ? Number(exam[`${f}Max`]) : undefined;
                  return {
                    key: f,
                    label: `${f.charAt(0).toUpperCase() + f.slice(1)}${max != null ? ` (/${max})` : ''}`,
                    render: (s) => {
                      const value = marks[s.id]?.[f] ?? '';
                      const invalid = value !== '' && max != null && Number(value) > max;
                      return (
                        <input
                          type="number"
                          min={0}
                          max={max}
                          className={`w-16 rounded-lg border px-2 py-1 text-sm focus:outline-none focus:ring-1 ${
                            invalid
                              ? 'border-red-400 focus:border-red-400 focus:ring-red-200'
                              : 'border-gray-300 focus:border-primary-500 focus:ring-primary-500'
                          }`}
                          value={value}
                          onChange={(e) => setMarks({ ...marks, [s.id]: { ...marks[s.id], [f]: e.target.value } })}
                        />
                      );
                    },
                  };
                }),
                {
                  key: 'total',
                  label: 'Total / Grade',
                  render: (s) => {
                    if (!exam) return '—';
                    const t = Number(marks[s.id]?.theory) || 0;
                    const p = Number(marks[s.id]?.practical) || 0;
                    const i = Number(marks[s.id]?.internal) || 0;
                    const totalMax = Number(exam.theoryMax) + Number(exam.practicalMax) + Number(exam.internalMax);
                    const liveTotal = t + p + i;
                    const hasAny = marks[s.id]?.theory !== undefined || marks[s.id]?.practical !== undefined || marks[s.id]?.internal !== undefined;
                    if (!hasAny) return <span className="text-xs text-gray-300">—</span>;
                    const { grade, percentage } = getGradeFromMarks(liveTotal, totalMax, Number(exam.passPercentage), gradeScale);
                    return (
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-800">{liveTotal}/{totalMax}</span>
                        <span className="text-xs text-gray-400">({percentage}%)</span>
                        <Badge variant={gradeVariant(grade)}>{grade}</Badge>
                      </div>
                    );
                  },
                },
              ]}
              rows={students}
              emptyTitle="No students in this section"
            />
            <Button className="mt-4" disabled={submitting} onClick={save}>{submitting ? 'Saving...' : 'Save Marks'}</Button>
          </>
        ) : (
          <EmptyState title="No students in this section" />
        )
      )}
    </>
  );
}
