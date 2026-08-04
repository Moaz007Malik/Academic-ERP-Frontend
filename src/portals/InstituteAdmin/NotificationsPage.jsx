import { useEffect, useState } from 'react';
import api from '../../services/api';
import PageTitle from '../../components/layout/PageTitle';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import { SectionCard, EmptyState } from '../../components/layout/DetailPageLayout';
import { RowActions, confirmDelete } from '../../components/common/RowActions';
import { useAsyncSubmit } from '../../hooks/useAsyncSubmit';

export default function NotificationsPage() {
  const [tab, setTab] = useState('announcements');
  const [announcements, setAnnouncements] = useState([]);
  const [activity, setActivity] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({});
  const [error, setError] = useState('');
  const { submitting, run } = useAsyncSubmit();

  const loadAnnouncements = () => {
    api.get('/admin/notifications/announcements?limit=50').then((res) => setAnnouncements(res.data.data || [])).catch(console.error);
  };
  const loadActivity = () => {
    api.get('/admin/notifications/activity?limit=50').then((res) => setActivity(res.data.data || [])).catch(console.error);
  };

  useEffect(() => { loadAnnouncements(); loadActivity(); }, []);

  const openCompose = () => { setForm({}); setError(''); setOpen(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const { skipped } = await run(async () => {
      try {
        await api.post('/admin/notifications/announcements', form);
        setOpen(false);
        loadAnnouncements();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to publish announcement');
        throw err;
      }
    });
    if (skipped) setError('Please wait...');
  };

  const handleDelete = async (a) => {
    if (!confirmDelete(`Remove announcement "${a.title}"?`)) return;
    await api.delete(`/admin/notifications/announcements/${a.id}`);
    loadAnnouncements();
  };

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <PageTitle title="Notifications" subtitle="Broadcast announcements and review system activity" />
        {tab === 'announcements' && <Button onClick={openCompose} className="shadow-sm">+ New Announcement</Button>}
      </div>

      <div className="mb-6 flex gap-1 rounded-xl border border-gray-200 bg-white p-1 shadow-sm">
        {[{ key: 'announcements', label: 'Announcements' }, { key: 'activity', label: 'System Activity' }].map((t) => (
          <button key={t.key} type="button" onClick={() => setTab(t.key)}
            className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition ${tab === t.key ? 'bg-primary-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'announcements' && (
        <div className="space-y-3">
          {!announcements.length && <EmptyState title="No announcements yet" message="Broadcasts you publish here are visible to students and teachers." />}
          {announcements.map((a) => (
            <div key={a.id} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-gray-900">{a.title}</p>
                  <p className="mt-1 text-sm text-gray-600">{a.content}</p>
                  <p className="mt-2 text-xs text-gray-400">{new Date(a.publishedAt).toLocaleString()}</p>
                </div>
                <RowActions onDelete={() => handleDelete(a)} />
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'activity' && (
        <SectionCard title="Recent System Activity" action={<p className="text-xs text-gray-400">Auto-generated from institute actions — not sent to staff or students.</p>}>
          {!activity.length ? (
            <EmptyState title="No activity yet" message="Fee payments, published results, attendance submissions, new tickets, and new students will show up here." />
          ) : (
            <div className="divide-y divide-gray-100">
              {activity.map((n) => (
                <div key={n.id} className="flex items-start justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{n.title}</p>
                    <p className="text-sm text-gray-600">{n.message}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <Badge variant={n.status === 'SENT' ? 'success' : 'default'}>{n.status}</Badge>
                    <span className="text-xs text-gray-400">{new Date(n.createdAt).toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="New Announcement">
        <form onSubmit={handleSubmit} className="space-y-3">
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Title</label>
            <input
              type="text"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              value={form.title || ''}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Message</label>
            <textarea
              rows={4}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              value={form.content || ''}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              required
            />
          </div>
          <p className="text-xs text-gray-400">Visible to all students and teachers in your institute.</p>
          <Button type="submit" disabled={submitting} className="w-full sm:w-auto">{submitting ? 'Publishing...' : 'Publish'}</Button>
        </form>
      </Modal>
    </>
  );
}
