import { useEffect, useState } from 'react';
import api from '../../services/api';
import PageTitle from '../../components/layout/PageTitle';
import Badge from '../../components/common/Badge';
import { SectionCard } from '../../components/layout/DetailPageLayout';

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

export default function PermissionsPage() {
  const [permissions, setPermissions] = useState(null);

  useEffect(() => {
    api.get('/sa/permissions').then((res) => setPermissions(res.data.data)).catch(console.error);
  }, []);

  if (!permissions) return <p className="text-gray-500">Loading...</p>;

  return (
    <>
      <PageTitle title="Permissions" subtitle="Read-only view of what each role is allowed to do" />

      <div className="space-y-4">
        {Object.entries(permissions).map(([role, perms]) => (
          <SectionCard key={role} title={ROLE_LABELS[role] || role}>
            <div className="flex flex-wrap gap-2">
              {perms.includes('*') ? (
                <Badge variant="success">All permissions (unrestricted)</Badge>
              ) : (
                perms.map((p) => <Badge key={p} variant="info">{p}</Badge>)
              )}
            </div>
          </SectionCard>
        ))}
      </div>
    </>
  );
}
