import { useEffect, useState } from 'react';
import api from '../../services/api';
import PageTitle from '../../components/layout/PageTitle';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import FilterBar from '../../components/common/FilterBar';
import PaginatedTable from '../../components/common/PaginatedTable';

const ROLE_LABELS = {
  SUPER_ADMIN: 'Super Admin',
  INSTITUTE_ADMIN: 'Institute Admin',
  PRINCIPAL: 'Principal',
  EXAM_CONTROLLER: 'Exam Controller',
  TEACHER: 'Teacher',
  STUDENT: 'Student',
  PARENT: 'Parent',
  ACCOUNTANT: 'Accountant',
  HR: 'HR',
  LIBRARIAN: 'Librarian',
  RECEPTIONIST: 'Receptionist',
  STAFF: 'Staff',
};

export default function UsersList() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [filters, setFilters] = useState({ search: '', role: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [acting, setActing] = useState(null);

  const load = (page = 1, applied = filters) => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 20 });
    if (applied.search.trim()) params.set('search', applied.search.trim());
    if (applied.role) params.set('role', applied.role);
    api.get(`/sa/users?${params}`)
      .then((res) => {
        setUsers(res.data.data || []);
        setPagination(res.data.pagination || { page: 1, totalPages: 1, total: 0 });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(1, filters); }, []);

  const toggleActive = async (u) => {
    setActing(u.id);
    setError('');
    try {
      await api.put(`/sa/users/${u.id}/toggle-active`);
      load(pagination.page || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed');
    } finally {
      setActing(null);
    }
  };

  const columns = [
    { key: 'name', label: 'Name', render: (u) => <span className="text-sm font-medium text-gray-900">{u.firstName} {u.lastName}</span> },
    { key: 'email', label: 'Email', render: (u) => <span className="font-mono text-sm">{u.email}</span> },
    { key: 'role', label: 'Role', render: (u) => <Badge variant="info">{ROLE_LABELS[u.role] || u.role}</Badge> },
    { key: 'institute', label: 'Institute', render: (u) => <span className="text-sm text-gray-700">{u.institute?.name || '—'}</span> },
    { key: 'status', label: 'Status', render: (u) => <Badge variant={u.isActive ? 'success' : 'danger'}>{u.isActive ? 'Active' : 'Inactive'}</Badge> },
    { key: 'lastLogin', label: 'Last Login', render: (u) => <span className="text-sm text-gray-500">{u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : 'Never'}</span> },
    {
      key: 'actions', label: '', render: (u) => (
        u.role !== 'SUPER_ADMIN' && (
          <Button variant="ghost" className="!px-2 !py-1 text-xs" disabled={acting === u.id} onClick={() => toggleActive(u)}>
            {u.isActive ? 'Deactivate' : 'Activate'}
          </Button>
        )
      ),
    },
  ];

  return (
    <>
      <PageTitle title="Users" subtitle="All portal users across every institute" />
      {error && <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      <FilterBar
        values={filters}
        onChange={setFilters}
        onApply={() => load(1, filters)}
        onReset={() => { const cleared = { search: '', role: '' }; setFilters(cleared); load(1, cleared); }}
        searchPlaceholder="Search name or email..."
        filters={[{ key: 'role', label: 'Role', type: 'select', options: Object.entries(ROLE_LABELS).map(([value, label]) => ({ value, label })) }]}
      />

      <PaginatedTable
        columns={columns}
        rows={users}
        loading={loading}
        pagination={pagination}
        onPageChange={load}
        emptyTitle="No users found"
      />
    </>
  );
}
