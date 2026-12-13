import React, { useEffect, useState, useCallback } from 'react';
import { BookOpen, Building2, Plus, Trash2, Loader2 } from 'lucide-react';
import {
  fetchDepartments,
  createDepartment,
  fetchSubjects,
  createSubject,
  deleteSubject,
  fetchFaculty,
} from '../../api/client';
import ConfirmDialog from '../ConfirmDialog';

export default function AcademicsPage({ showToast }) {
  const [departments, setDepartments] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [deptForm, setDeptForm] = useState({ code: '', name: '' });
  const [subjForm, setSubjForm] = useState({ code: '', name: '', semester: 3, credits: 4, departmentId: '', facultyId: '' });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [d, s, f] = await Promise.all([fetchDepartments(), fetchSubjects(), fetchFaculty()]);
      setDepartments(d);
      setSubjects(s);
      setFaculty(f);
      if (d.length > 0 && !subjForm.departmentId) {
        setSubjForm((p) => ({ ...p, departmentId: String(d[0].id) }));
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleAddDept(e) {
    e.preventDefault();
    try {
      await createDepartment(deptForm);
      setDeptForm({ code: '', name: '' });
      showToast('Department created');
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleAddSubj(e) {
    e.preventDefault();
    try {
      await createSubject({
        ...subjForm,
        semester: Number(subjForm.semester),
        credits: Number(subjForm.credits),
        departmentId: Number(subjForm.departmentId),
        facultyId: subjForm.facultyId ? Number(subjForm.facultyId) : null,
      });
      setSubjForm((p) => ({ ...p, code: '', name: '' }));
      showToast('Subject created');
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  if (loading) {
    return <div className="py-16 flex justify-center"><Loader2 className="w-7 h-7 animate-spin text-emerald-700" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <h3 className="text-base font-semibold">Departments</h3>
          </div>
          <form onSubmit={handleAddDept} className="flex flex-wrap gap-2">
            <input required placeholder="Code (e.g. AI)" value={deptForm.code} onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })} className="w-28 px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg" />
            <input required placeholder="Department Name" value={deptForm.name} onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })} className="flex-1 px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg" />
            <button type="submit" className="inline-flex items-center gap-1 px-3.5 py-2 bg-forest-900 text-white text-sm font-medium rounded-lg">
              <Plus className="w-4 h-4" /> Add
            </button>
          </form>
          <div className="space-y-2">
            {departments.map((d) => (
              <div key={d.id} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex justify-between text-sm">
                <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">{d.code}</span>
                <span>{d.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <h3 className="text-base font-semibold">Add Subject</h3>
          </div>
          <form onSubmit={handleAddSubj} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required placeholder="Subject Code (BCS305)" value={subjForm.code} onChange={(e) => setSubjForm({ ...subjForm, code: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg" />
            <input required placeholder="Subject Name" value={subjForm.name} onChange={(e) => setSubjForm({ ...subjForm, name: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg" />
            <input type="number" min={1} max={8} value={subjForm.semester} onChange={(e) => setSubjForm({ ...subjForm, semester: e.target.value })} placeholder="Semester" className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg" />
            <input type="number" min={1} max={6} value={subjForm.credits} onChange={(e) => setSubjForm({ ...subjForm, credits: e.target.value })} placeholder="Credits" className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg" />
            <select value={subjForm.departmentId} onChange={(e) => setSubjForm({ ...subjForm, departmentId: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg">
              {departments.map((d) => <option key={d.id} value={d.id}>{d.code}</option>)}
            </select>
            <select value={subjForm.facultyId} onChange={(e) => setSubjForm({ ...subjForm, facultyId: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg">
              <option value="">Unassigned</option>
              {faculty.map((f) => <option key={f.id} value={f.id}>{f.fullName}</option>)}
            </select>
            <button type="submit" className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-forest-900 text-white text-sm font-medium rounded-lg">
              <Plus className="w-4 h-4" /> Create Subject
            </button>
          </form>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 uppercase border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Subject Name</th>
                <th className="py-3 px-4">Dept / Sem / Cr</th>
                <th className="py-3 px-4">Faculty</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {subjects.map((s) => (
                <tr key={s.id}>
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">{s.code}</td>
                  <td className="py-3 px-4 font-medium">{s.name}</td>
                  <td className="py-3 px-4 text-xs text-slate-500">{s.departmentCode} &bull; Sem {s.semester} &bull; {s.credits} Cr</td>
                  <td className="py-3 px-4 text-xs">{s.facultyName}</td>
                  <td className="py-3 px-4 text-right">
                    <button onClick={() => setDeleteTarget(s)} className="p-1 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Subject"
        message={`Delete ${deleteTarget?.code} - ${deleteTarget?.name} and all linked attendance/marks?`}
        onConfirm={async () => {
          await deleteSubject(deleteTarget.id);
          setDeleteTarget(null);
          showToast('Subject deleted');
          loadData();
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
