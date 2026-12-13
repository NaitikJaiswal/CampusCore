import React, { useEffect, useState, useCallback } from 'react';
import { Clock, Plus, Trash2, Pencil, LayoutGrid, List, Loader2 } from 'lucide-react';
import {
  fetchTimetable,
  createTimetableEntry,
  updateTimetableEntry,
  deleteTimetableEntry,
  fetchSubjects,
  fetchFaculty,
} from '../../api/client';
import ConfirmDialog from '../ConfirmDialog';

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

export default function TimetablePage({ user, showToast }) {
  const [entries, setEntries] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    subjectId: '',
    facultyId: '',
    semester: 3,
    section: 'A',
    dayOfWeek: 'MONDAY',
    startTime: '09:00',
    endTime: '10:00',
    classroom: 'LH-301',
  });

  const isAdmin = user.role === 'ADMIN';

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchTimetable();
      setEntries(list);
      if (isAdmin) {
        const [s, f] = await Promise.all([fetchSubjects(), fetchFaculty()]);
        setSubjects(s);
        setFaculty(f);
        if (s.length > 0 && !form.subjectId) {
          setForm((prev) => ({
            ...prev,
            subjectId: s[0].id,
            facultyId: s[0].facultyId || f[0]?.id || '',
          }));
        }
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        subjectId: Number(form.subjectId),
        facultyId: Number(form.facultyId),
        semester: Number(form.semester),
      };
      if (editingId) {
        await updateTimetableEntry(editingId, payload);
        showToast('Timetable slot updated');
        setEditingId(null);
      } else {
        await createTimetableEntry(payload);
        showToast('Timetable slot added');
      }
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  function startEdit(item) {
    setEditingId(item.id);
    setForm({
      subjectId: item.subjectId,
      facultyId: item.facultyId,
      semester: item.semester,
      section: item.section,
      dayOfWeek: item.dayOfWeek,
      startTime: item.startTime,
      endTime: item.endTime,
      classroom: item.classroom,
    });
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await deleteTimetableEntry(deleteTarget.id);
      showToast('Timetable entry removed');
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();
  const todaysClasses = entries.filter((e) => e.dayOfWeek === todayName);
  const uniqueSlots = Array.from(new Set(entries.map((e) => `${e.startTime}-${e.endTime}`))).sort();

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-emerald-700" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {!isAdmin && (
        <div className="bg-forest-900 text-white rounded-xl p-5">
          <div className="text-xs font-medium text-emerald-300 uppercase">Today ({todayName})</div>
          {todaysClasses.length === 0 ? (
            <p className="mt-1 text-sm text-emerald-100/80">No scheduled classes for today.</p>
          ) : (
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {todaysClasses.map((c) => (
                <div key={c.id} className="p-3 rounded-lg bg-forest-800 border border-forest-700">
                  <div className="text-xs font-mono text-emerald-300">
                    {c.startTime} - {c.endTime} &bull; {c.classroom}
                  </div>
                  <div className="mt-1 font-semibold text-sm">{c.subjectCode} - {c.subjectName}</div>
                  <div className="text-xs text-emerald-100/80 mt-0.5">{c.facultyName}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {isAdmin && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-semibold">
              {editingId ? 'Edit Timetable Slot' : 'Schedule Class (Conflict-Checked)'}
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="text-xs text-slate-500 hover:text-slate-900"
              >
                Cancel Edit
              </button>
            )}
          </div>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <select value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg">
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.code} - {s.name}</option>)}
            </select>
            <select value={form.facultyId} onChange={(e) => setForm({ ...form, facultyId: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg">
              {faculty.map((f) => <option key={f.id} value={f.id}>{f.fullName}</option>)}
            </select>
            <select value={form.dayOfWeek} onChange={(e) => setForm({ ...form, dayOfWeek: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg">
              {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <input required placeholder="Room (e.g. LH-301)" value={form.classroom} onChange={(e) => setForm({ ...form, classroom: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg" />
            <input type="number" min={1} max={8} value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} placeholder="Sem" className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg" />
            <input required value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value.toUpperCase() })} placeholder="Section" className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg" />
            <div className="flex items-center gap-2">
              <input type="time" required value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} className="w-full px-2 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg" />
              <input type="time" required value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} className="w-full px-2 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg" />
            </div>
            <button type="submit" className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-forest-900 hover:bg-forest-800 text-white text-sm font-medium rounded-lg">
              <Plus className="w-4 h-4" /> {editingId ? 'Save Changes' : 'Add Slot'}
            </button>
          </form>
        </div>
      )}

      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold">Weekly Schedule</h3>
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden bg-white dark:bg-slate-900">
          <button
            onClick={() => setViewMode('grid')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium ${viewMode === 'grid' ? 'bg-forest-900 text-white' : 'text-slate-600 dark:text-slate-300'}`}
          >
            <LayoutGrid className="w-3.5 h-3.5" /> Matrix
          </button>
          <button
            onClick={() => setViewMode('cards')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium ${viewMode === 'cards' ? 'bg-forest-900 text-white' : 'text-slate-600 dark:text-slate-300'}`}
          >
            <List className="w-3.5 h-3.5" /> Day Cards
          </button>
        </div>
      </div>

      {viewMode === 'grid' && uniqueSlots.length > 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse min-w-[780px]">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-3 font-semibold text-slate-500">Time</th>
                {DAYS.map((d) => (
                  <th key={d} className="py-3 px-3 font-semibold text-emerald-800 dark:text-emerald-400">{d.slice(0, 3)}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {uniqueSlots.map((slot) => (
                <tr key={slot}>
                  <td className="py-3 px-3 font-mono font-semibold text-slate-600 dark:text-slate-400 whitespace-nowrap">{slot}</td>
                  {DAYS.map((day) => {
                    const matches = entries.filter((e) => e.dayOfWeek === day && `${e.startTime}-${e.endTime}` === slot);
                    return (
                      <td key={day} className="py-2 px-2 align-top">
                        {matches.map((m) => (
                          <div key={m.id} className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 mb-1">
                            <div className="font-mono font-bold text-emerald-800 dark:text-emerald-300">{m.subjectCode}</div>
                            <div className="font-medium text-slate-800 dark:text-slate-200 truncate max-w-[130px]">{m.subjectName}</div>
                            <div className="text-[11px] text-slate-500 mt-0.5">{m.classroom} &bull; {m.semester}{m.section}</div>
                          </div>
                        ))}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {DAYS.map((day) => {
            const dayEntries = entries.filter((e) => e.dayOfWeek === day);
            return (
              <div key={day} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-bold tracking-wider text-emerald-800 dark:text-emerald-400">{day}</span>
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                </div>
                {dayEntries.length === 0 ? (
                  <p className="text-xs text-slate-400 py-3">No classes scheduled</p>
                ) : (
                  <div className="space-y-2.5">
                    {dayEntries.map((item) => (
                      <div key={item.id} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                            {item.startTime} - {item.endTime} &bull; {item.classroom}
                          </div>
                          <div className="text-sm font-semibold mt-0.5">{item.subjectCode} &mdash; {item.subjectName}</div>
                          <div className="text-xs text-slate-500 mt-0.5">{item.facultyName} &bull; Sem {item.semester} Sec {item.section}</div>
                        </div>
                        {isAdmin && (
                          <div className="flex items-center gap-1">
                            <button onClick={() => startEdit(item)} className="p-1 text-slate-400 hover:text-emerald-600"><Pencil className="w-3.5 h-3.5" /></button>
                            <button onClick={() => setDeleteTarget(item)} className="p-1 text-slate-400 hover:text-red-600"><Trash2 className="w-3.5 h-3.5" /></button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Timetable Entry"
        message={`Remove ${deleteTarget?.subjectCode} on ${deleteTarget?.dayOfWeek} (${deleteTarget?.startTime} - ${deleteTarget?.endTime})?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
