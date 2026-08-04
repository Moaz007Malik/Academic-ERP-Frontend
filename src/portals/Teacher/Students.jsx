import { useEffect, useState } from 'react';
import api from '../../services/api';
import PageTitle from '../../components/layout/PageTitle';
import PaginatedTable from '../../components/common/PaginatedTable';

export default function TeacherStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/teacher/students')
      .then((res) => setStudents(res.data.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageTitle title="My Students" subtitle="Students in your assigned academic sections" />
      <PaginatedTable
        loading={loading}
        emptyTitle="No students found"
        columns={[
          { key: 'roll', label: 'Roll', render: (s) => <span className="font-mono text-sm">{s.rollNumber}</span> },
          { key: 'name', label: 'Name', render: (s) => <span className="font-medium text-gray-900">{s.firstName} {s.lastName}</span> },
          { key: 'class', label: 'Class', render: (s) => s.currentBatch?.name || '—' },
          { key: 'section', label: 'Section', render: (s) => s.currentSection?.name || '—' },
        ]}
        rows={students}
      />
    </>
  );
}
