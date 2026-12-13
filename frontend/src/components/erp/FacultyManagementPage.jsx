import React, { useEffect, useState, useCallback } from 'react';
import { UserCheck, Plus, Search, Trash2, Loader2 } from 'lucide-react';
import { fetchFaculty, createFaculty, deleteFaculty, fetchDepartments } from '../../api/client';
import ConfirmDialog from '../ConfirmDialog';

export default function FacultyManagementPage({ showToast }) {
  const [faculty, setFaculty] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    username: '', password: '', fullName: '', email: '', facultyCode: '', phone: '', departmentId: '', designation: 'Assistant Professor',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [fList, dList] = await Promise.all([fetchFaculty({ search }), fetchDepartments()]);
      setFaculty(fList);
      setDepartments(dList);
      if (dList.length > 0 && !form.departmentId) {
        setForm((p) => ({ ...p, departmentId: String(dList[0].id) }));
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [search, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleCreate(e) {
    e.preventDefault();
    try {
      await createFaculty({ ...form, departmentId: Number(form.departmentId) });
      setForm((p) => ({ ...p, username: '', password: '', fullName: '', email: '', facultyCode: '', phone: '' }));
      showToast('Faculty member added');
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
        <div className="flex items-center gap-2 mb-3">
          <UserCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          <h3 className="text-base font-semibold">Add Faculty Member</h3>
        </div>
        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input required placeholder="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg" />
          <input required placeholder="Faculty Code (FAC-CSE-03)" value={form.facultyCode} onChange={(e) => setForm({ ...form, facultyCode: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg" />
          <input required placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg" />
          <input required type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg" />
          <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg" />
          <select value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg">
            {departments.map((d) => <option key={d.id} value={d.id}>{d.code} - {d.name}</option>)}
          </select>
          <input required placeholder="Designation" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg" />
          <button type="submit" className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-forest-900 hover:bg-forest-800 text-white text-sm font-medium rounded-lg">
            <Plus className="w-4 h-4" /> Add Faculty
          </button>
        </form>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
          <Search className="w-4 h-4 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search faculty by name, code, or email..." className="flex-1 bg-transparent text-sm focus:outline-none" />
        </div>
        {loading ? (
          <div className="py-12 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-emerald-700" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 uppercase border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Subjects</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {faculty.map((f) => (
                  <tr key={f.id}>
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">{f.facultyCode}</td>
                    <td className="py-3 px-4">
                      <div className="font-medium">{f.fullName}</div>
                      <div className="text-xs text-slate-500">{f.designation}</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500">{f.departmentCode}</td>
                    <td className="py-3 px-4 text-xs">
                      {f.assignedSubjects?.length ? f.assignedSubjects.map((s) => s.code).join(', ') : 'None'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button onClick={() => setDeleteTarget(f)} className="p-1 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Faculty"
        message={`Remove ${deleteTarget?.fullName} (${deleteTarget?.facultyCode})?`}
        onConfirm={async () => {
          await deleteFaculty(deleteTarget.id);
          setDeleteTarget(null);
          showToast('Faculty member removed');
          loadData();
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
