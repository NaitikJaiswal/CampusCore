import React, { useEffect, useState, useCallback } from 'react';
import { Megaphone, Plus, Trash2, Loader2 } from 'lucide-react';
import { fetchAnnouncements, createAnnouncement, deleteAnnouncement } from '../../api/client';
import ConfirmDialog from '../ConfirmDialog';

const CATEGORIES = ['ALL', 'ACADEMIC', 'EXAMINATION', 'EVENTS', 'GENERAL'];

export default function AnnouncementsPage({ user, showToast }) {
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({ title: '', content: '', category: 'ACADEMIC', important: false });

  const canPublish = user.role === 'FACULTY' || user.role === 'ADMIN';

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchAnnouncements(category);
      setItems(list);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [category, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handlePublish(e) {
    e.preventDefault();
    try {
      await createAnnouncement(form);
      setForm({ title: '', content: '', category: 'ACADEMIC', important: false });
      showToast('Announcement published');
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  return (
    <div className="space-y-6">
      {canPublish && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center gap-2 mb-3">
            <Megaphone className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <h3 className="text-base font-semibold">Publish Announcement</h3>
          </div>
          <form onSubmit={handlePublish} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                required
                placeholder="Notice headline"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="sm:col-span-2 px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg"
              />
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg"
              >
                {CATEGORIES.filter((c) => c !== 'ALL').map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <textarea
              required
              rows={2}
              placeholder="Notice details..."
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg"
            />
            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={form.important}
                  onChange={(e) => setForm({ ...form, important: e.target.checked })}
                  className="accent-emerald-700"
                />
                Pin as IMPORTANT
              </label>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-forest-900 hover:bg-forest-800 text-white text-sm font-medium rounded-lg"
              >
                <Plus className="w-4 h-4" /> Publish Notice
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
              category === c
                ? 'bg-forest-900 text-white border-forest-900'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-12 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-emerald-700" /></div>
      ) : (
        <div className="space-y-3">
          {items.map((a) => (
            <div key={a.id} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 text-xs font-semibold">
                    {a.category}
                  </span>
                  {a.important && (
                    <span className="px-2 py-0.5 rounded bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 text-[10px] font-bold">
                      IMPORTANT
                    </span>
                  )}
                </div>
                {(user.role === 'ADMIN' || (canPublish && a.authorName === user.fullName)) && (
                  <button onClick={() => setDeleteTarget(a)} className="p-1 text-slate-400 hover:text-red-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <h4 className="mt-2 text-base font-semibold">{a.title}</h4>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{a.content}</p>
              <div className="mt-2 text-xs text-slate-400">
                Posted by {a.authorName} ({a.authorRole})
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Announcement"
        message={`Remove "${deleteTarget?.title}"?`}
        onConfirm={async () => {
          await deleteAnnouncement(deleteTarget.id);
          setDeleteTarget(null);
          showToast('Announcement deleted');
          loadData();
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
