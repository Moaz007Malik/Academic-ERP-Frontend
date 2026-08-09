import { useEffect, useState } from 'react';
import api from '../../services/api';
import PageTitle from '../../components/layout/PageTitle';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import { EmptyState, SectionCard } from '../../components/layout/DetailPageLayout';

function formatSize(bytes) {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function MyCourses() {
  const [data, setData] = useState({ degreeCourses: [], individualCourses: [] });
  const [loading, setLoading] = useState(true);
  const [docsCourse, setDocsCourse] = useState(null);
  const [docs, setDocs] = useState([]);
  const [docsLoading, setDocsLoading] = useState(false);

  useEffect(() => {
    api.get('/student/courses')
      .then((res) => setData(res.data.data || { degreeCourses: [], individualCourses: [] }))
      .finally(() => setLoading(false));
  }, []);

  const openDocs = (course) => {
    setDocsCourse(course);
    setDocsLoading(true);
    api.get(`/student/courses/${course.id}/documents`)
      .then((res) => setDocs(res.data.data || []))
      .finally(() => setDocsLoading(false));
  };

  const hasAny = data.degreeCourses.length > 0 || data.individualCourses.length > 0;

  return (
    <>
      <PageTitle title="My Courses" subtitle="Enrolled courses and their study material" />

      {loading ? (
        <p className="text-sm text-gray-500">Loading...</p>
      ) : !hasAny ? (
        <EmptyState title="No courses yet" message="Courses you're enrolled in will appear here." />
      ) : (
        <div className="space-y-6">
          {data.degreeCourses.length > 0 && (
            <SectionCard title="Degree Courses — Current Semester">
              <div className="divide-y divide-gray-100">
                {data.degreeCourses.map((c) => (
                  <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div>
                      <p className="font-medium text-gray-900">{c.name}</p>
                      <p className="font-mono text-xs text-gray-400">{c.code} · {c.creditHours} credit hours</p>
                      {c.teachers.length > 0 && <p className="text-xs text-gray-500">{c.teachers.join(', ')}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => openDocs(c)}
                      disabled={!c.hasLibraryDocuments}
                      className="rounded-xl border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-medium text-orange-700 transition-colors hover:bg-orange-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {c.hasLibraryDocuments ? 'View Materials' : 'No materials yet'}
                    </button>
                  </div>
                ))}
              </div>
            </SectionCard>
          )}

          {data.individualCourses.length > 0 && (
            <SectionCard title="Individual Courses">
              <div className="divide-y divide-gray-100">
                {data.individualCourses.map((c) => (
                  <div key={c.enrollmentId} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div>
                      <p className="font-medium text-gray-900">{c.courseName}</p>
                      <p className="font-mono text-xs text-gray-400">{c.courseCode}</p>
                    </div>
                    <Badge variant={c.status === 'ENROLLED' ? 'success' : 'default'}>{c.status}</Badge>
                  </div>
                ))}
              </div>
            </SectionCard>
          )}
        </div>
      )}

      <Modal open={!!docsCourse} onClose={() => setDocsCourse(null)} title={`Materials — ${docsCourse?.name || ''}`}>
        {docsLoading ? (
          <p className="text-sm text-gray-500">Loading...</p>
        ) : docs.length === 0 ? (
          <p className="text-sm text-gray-500">No documents uploaded for this course yet.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {docs.map((d) => (
              <li key={d.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-medium text-gray-900">{d.title}</p>
                  <p className="text-xs text-gray-500">{d.category.replace(/_/g, ' ')} · {formatSize(d.fileSize)}</p>
                </div>
                <a
                  href={d.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-medium text-orange-700 transition-colors hover:bg-orange-100"
                >
                  Download
                </a>
              </li>
            ))}
          </ul>
        )}
      </Modal>
    </>
  );
}
