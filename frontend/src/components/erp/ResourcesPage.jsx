import React, { useEffect, useState, useCallback } from 'react';
import { FolderOpen, Plus, Download, ExternalLink, Trash2, Search, Loader2 } from 'lucide-react';
import {
  fetchResources,
  fetchSubjects,
  createResource,
  downloadResourceFile,
  deleteResource,
} from '../../api/client';

export default function ResourcesPage({ user, showToast }) {
  const [resources, setResources] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [subjectFilter, setSubjectFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    title: '',
    description: '',
    subjectId: '',
    resourceType: 'NOTE',
    externalUrl: '',
  });
  const [file, setFile] = useState(null);

  const canManage = user.role === 'FACULTY' || user.role === 'ADMIN';

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [resList, subjList] = await Promise.all([
        fetchResources({ subjectId: subjectFilter || undefined, type: typeFilter }),
        fetchSubjects(),
      ]);
      setResources(resList);
      setSubjects(subjList);
      if (subjList.length > 0 && !form.subjectId) {
        setForm((p) => ({ ...p, subjectId: String(subjList[0].id) }));
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [subjectFilter, typeFilter, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleCreate(e) {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('description', form.description);
      fd.append('subjectId', form.subjectId);
      fd.append('resourceType', form.resourceType);
      if (form.externalUrl) fd.append('externalUrl', form.externalUrl);
      if (file) fd.append('file', file);
      await createResource(fd);
      setForm((p) => ({ ...p, title: '', description: '', externalUrl: '' }));
      setFile(null);
      showToast('Study resource published');
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  const filtered = resources.filter((r) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      r.title.toLowerCase().includes(q) ||
      (r.description || '').toLowerCase().includes(q) ||
      r.subjectCode.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {canManage && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center gap-2 mb-3">
            <FolderOpen className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <h3 className="text-base font-semibold">Publish Study Material</h3>
          </div>
          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              required
              placeholder="Title (e.g. Unit 2 OOPs Notes)"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg"
            />
            <select
              value={form.subjectId}
              onChange={(e) => setForm({ ...form, subjectId: e.target.value })}
              className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.code} - {s.name}</option>
              ))}
            </select>
            <select
              value={form.resourceType}
              onChange={(e) => setForm({ ...form, resourceType: e.target.value })}
              className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg"
            >
              <option value="NOTE">Lecture Note</option>
              <option value="SYLLABUS">Syllabus</option>
              <option value="SLIDES">Slides</option>
              <option value="LINK">Reference Link</option>
            </select>
            <input
              placeholder="External URL (optional if uploading file)"
              value={form.externalUrl}
              onChange={(e) => setForm({ ...form, externalUrl: e.target.value })}
              className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg"
            />
            <input
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:text-emerald-800"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-forest-900 hover:bg-forest-800 text-white text-sm font-medium rounded-lg"
            >
              <Plus className="w-4 h-4" /> Publish Resource
            </button>
            <input
              placeholder="Short description..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="sm:col-span-3 px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg"
            />
          </form>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes, syllabus, slides..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg"
          >
            <option value="">All Subjects</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>{s.code}</option>
            ))}
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg"
          >
            <option value="ALL">All Types</option>
            <option value="NOTE">Notes</option>
            <option value="SYLLABUS">Syllabus</option>
            <option value="SLIDES">Slides</option>
            <option value="LINK">Links</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="py-12 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-emerald-700" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((r) => (
            <div key={r.id} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 text-xs font-mono font-semibold">
                    {r.subjectCode} &bull; {r.resourceType}
                  </span>
                  {canManage && (
                    <button
                      onClick={async () => {
                        await deleteResource(r.id);
                        showToast('Resource removed');
                        loadData();
                      }}
                      className="p-1 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <h4 className="mt-2.5 text-base font-semibold">{r.title}</h4>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{r.description}</p>
                <div className="mt-2 text-[11px] text-slate-400">Shared by {r.uploadedBy}</div>
              </div>
              <div className="flex flex-wrap gap-2">
                {r.hasFile && (
                  <button
                    onClick={() => downloadResourceFile(r.id, r.fileName)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-forest-900 text-white text-xs font-semibold hover:bg-forest-800"
                  >
                    <Download className="w-3.5 h-3.5" /> Download {r.fileName}
                  </button>
                )}
                {r.externalUrl && (
                  <a
                    href={r.externalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Open Link
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
