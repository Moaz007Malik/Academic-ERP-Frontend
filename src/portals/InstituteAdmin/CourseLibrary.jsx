import { useEffect, useState } from 'react';
import api from '../../services/api';
import PageTitle from '../../components/layout/PageTitle';
import Breadcrumbs from '../../components/layout/Breadcrumbs';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import PaginatedTable from '../../components/common/PaginatedTable';
import DocumentManager from '../../components/documents/DocumentManager';
import { useAsyncSubmit } from '../../hooks/useAsyncSubmit';

const COURSE_TYPES = [
  { value: 'THEORY', label: 'Theory' },
  { value: 'PRACTICAL', label: 'Practical' },
  { value: 'THEORY_PRACTICAL', label: 'Theory + Practical' },
];

const DOC_CATEGORIES = [
  { value: 'SYLLABUS', label: 'Syllabus' },
  { value: 'NOTES', label: 'Notes' },
  { value: 'OUTLINE', label: 'Course Outline' },
  { value: 'ASSIGNMENT', label: 'Assignment' },
  { value: 'LAB_MANUAL', label: 'Lab Manual' },
  { value: 'OTHER', label: 'Other' },
];

const emptyForm = { name: '', code: '', creditHours: 3, courseType: 'THEORY', description: '', status: 'ACTIVE' };

export default function CourseLibrary() {
  const [courses, setCourses] = useState([]);
  const [pagination, setPagination] = useState({});
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [docsCourse, setDocsCourse] = useState(null);
  const { submitting, run } = useAsyncSubmit();

  const load = (page = 1) => {
    setLoading(true);
    api.get('/admin/course-library', { params: { page, limit: 20, search: search || undefined } })
      .then((res) => {
        setCourses(res.data.data || []);
        setPagination(res.data.pagination || {});
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [search]);

  const openAdd = () => {
    setEditId(null);
    setForm(emptyForm);
    setError('');
    setOpen(true);
  };

  const openEdit = (c) => {
    setEditId(c.id);
    setForm({
      name: c.name, code: c.code, creditHours: c.creditHours,
      courseType: c.courseType, description: c.description || '', status: c.status,
    });
    setError('');
    setOpen(true);
  };

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    await run(async () => {
      try {
        if (editId) {
          await api.put(`/admin/course-library/${editId}`, form);
        } else {
          await api.post('/admin/course-library', form);
        }
        setOpen(false);
        load(pagination.page || 1);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to save course');
        throw err;
      }
    });
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`Delete "${c.name}"? This only works if it isn't assigned to any degree semester.`)) return;
    try {
      await api.delete(`/admin/course-library/${c.id}`);
      load(pagination.page || 1);
    } catch (err) {
      window.alert(err.response?.data?.message || 'Failed to delete course');
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Course',
      render: (c) => (
        <div>
          <p className="font-medium text-gray-900">{c.name}</p>
          <p className="font-mono text-xs text-gray-400">{c.code}</p>
        </div>
      ),
    },
    { key: 'type', label: 'Type', render: (c) => <span className="text-gray-700">{COURSE_TYPES.find((t) => t.value === c.courseType)?.label || c.courseType}</span> },
    { key: 'credit', label: 'Credit Hours', render: (c) => <span className="text-gray-700">{c.creditHours}</span> },
    {
      key: 'usage',
      label: 'Used In',
      render: (c) => (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-medium text-orange-700">
          {c._count?.degreeSemesterCourses ?? 0} semester{(c._count?.degreeSemesterCourses ?? 0) === 1 ? '' : 's'}
        </span>
      ),
    },
    { key: 'status', label: 'Status', render: (c) => <Badge variant={c.status === 'ACTIVE' ? 'success' : 'default'}>{c.status}</Badge> },
    {
      key: 'action',
      label: '',
      render: (c) => (
        <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <Button type="button" variant="ghost" className="px-2 py-1 text-xs" onClick={() => setDocsCourse(c)}>Documents</Button>
          <Button type="button" variant="ghost" className="px-2 py-1 text-xs" onClick={() => openEdit(c)}>Edit</Button>
          <Button type="button" variant="ghost" className="px-2 py-1 text-xs text-red-600 hover:bg-red-50" onClick={() => handleDelete(c)}>Delete</Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <Breadcrumbs items={[{ label: 'Dashboard', to: '/admin' }, { label: 'Course Library' }]} />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <PageTitle title="Course Library" subtitle="Reusable course catalog — pick these into any degree semester instead of retyping them" />
        <Button className="shadow-sm" onClick={openAdd}>+ New Course</Button>
      </div>
      <div className="mb-4">
        <Input placeholder="Search by name or code" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <PaginatedTable
          columns={columns}
          rows={courses}
          loading={loading}
          pagination={pagination}
          onPageChange={load}
          emptyMessage="No courses in the library yet. Add one to reuse it across degree semesters."
        />
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editId ? 'Edit Course' : 'New Course'}>
        <form onSubmit={handleSubmit} className="space-y-3">
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="Course Name *" value={form.name} onChange={(e) => set('name', e.target.value)} required />
            <Input label="Course Code *" value={form.code} onChange={(e) => set('code', e.target.value)} required />
            <Input label="Credit Hours" type="number" min="1" value={form.creditHours} onChange={(e) => set('creditHours', Number(e.target.value) || 1)} />
            <Select label="Course Type" value={form.courseType} onChange={(e) => set('courseType', e.target.value)}>
              {COURSE_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </Select>
            <Select label="Status" value={form.status} onChange={(e) => set('status', e.target.value)}>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </Select>
          </div>
          <Input label="Description" value={form.description} onChange={(e) => set('description', e.target.value)} />
          <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
            {submitting ? 'Saving...' : editId ? 'Update Course' : 'Create Course'}
          </Button>
        </form>
      </Modal>

      <Modal open={!!docsCourse} onClose={() => setDocsCourse(null)} title={`Documents — ${docsCourse?.name || ''}`} wide>
        {docsCourse && (
          <DocumentManager
            baseUrl={`/admin/course-library/${docsCourse.id}/documents`}
            categories={DOC_CATEGORIES}
          />
        )}
      </Modal>
    </>
  );
}
