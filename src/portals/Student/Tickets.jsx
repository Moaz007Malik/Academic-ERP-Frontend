import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import PageTitle from '../../components/layout/PageTitle';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import { EmptyState } from '../../components/layout/DetailPageLayout';

export default function StudentTickets() {
  const [tickets, setTickets] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ subject: '', description: '', category: 'OTHER' });

  const load = () => api.get('/student/tickets').then((res) => setTickets(res.data.data || []));

  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    await api.post('/student/tickets', form);
    setShowForm(false);
    setForm({ subject: '', description: '', category: 'OTHER' });
    load();
  };

  return (
    <>
      <PageTitle title="Support Tickets">
        <Button onClick={() => setShowForm(!showForm)}>New Ticket</Button>
      </PageTitle>
      {showForm && (
        <form onSubmit={submit} className="mb-6 space-y-3 rounded-xl border bg-white p-5">
          <Input label="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
          <Select label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            <option value="ACADEMIC">Academic</option>
            <option value="FEE_FINANCE">Fee / Finance</option>
            <option value="ATTENDANCE">Attendance</option>
            <option value="TECHNICAL">Technical (app/login)</option>
            <option value="OTHER">Other</option>
          </Select>
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              rows={3}
              placeholder="Describe your issue"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
          </div>
          <Button type="submit">Submit to Institute</Button>
        </form>
      )}
      {tickets.length === 0 ? (
        <EmptyState title="No support tickets yet" message="Raise a ticket above if you need help from your institute." />
      ) : (
        <div className="space-y-3">
          {tickets.map((t) => (
            <div key={t.id} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md">
              <div className="flex justify-between"><h3 className="font-medium text-gray-900">{t.subject}</h3><Badge>{t.status}</Badge></div>
              <Link to={`/student/tickets/${t.id}`} className="mt-2 inline-block text-sm text-primary-600 hover:underline">View Details →</Link>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
