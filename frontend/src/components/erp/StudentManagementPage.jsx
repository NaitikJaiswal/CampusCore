import React, { useEffect, useState, useCallback } from 'react';
import { Users, Plus, Search, Trash2, Loader2 } from 'lucide-react';
import { fetchStudents, createStudent, deleteStudent, fetchDepartments } from '../../api/client';
import ConfirmDialog from '../ConfirmDialog';

export default function StudentManagementPage({ showToast }) {
  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    username: '', password: '', fullName: '', email: '', usn: '', phone: '', departmentId: '', semester: 3, section: 'A', academicYear: '2025-26',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [sList, dList] = await Promise.all([fetchStudents({ search }), fetchDepartments()]);
      setStudents(sList);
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
      await createStudent({ ...form, departmentId: Number(form.departmentId), semester: Number(form.semester) });
      setForm((p) => ({ ...p, username: '', password: '', fullName: '', email: '', usn: '', phone: '' }));
      showToast('Student enrolled');
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
        <div className="flex items-center gap-2 mb-3">
          <Users className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          <h3 className="text-base font-semibold">Enroll New Student</h3>
        </div>
        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input required placeholder="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg" />
          <input required placeholder="USN (e.g. 1BG25CS010)" value={form.usn} onChange={(e) => setForm({ ...form, usn: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg" />
          <input required placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg" />
          <input required type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg" />
          <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg" />
          <select value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })} className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg">
            {departments.map((d) => <option key={d.id} value={d.id}>{d.code} - {d.name}</option>)}
          </select>
          <div className="flex gap-2">
            <input type="number" min={1} max={8} value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} className="w-1/2 px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg" />
            <input required value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value.toUpperCase() })} placeholder="Sec" className="w-1/2 px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg" />
          </div>
          <button type="submit" className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-forest-900 hover:bg-forest-800 text-white text-sm font-medium rounded-lg">
            <Plus className="w-4 h-4" /> Add Student
          </button>
        </form>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
          <Search className="w-4 h-4 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, USN, email, or department..." className="flex-1 bg-transparent text-sm focus:outline-none" />
        </div>
        {loading ? (
          <div className="py-12 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-emerald-700" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 uppercase border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4">USN</th>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Dept / Sem / Sec</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {students.map((st) => (
                  <tr key={st.id}>
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">{st.usn}</td>
                    <td className="py-3 px-4 font-medium">{st.fullName}</td>
                    <td className="py-3 px-4 text-xs text-slate-500">{st.departmentCode} &bull; Sem {st.semester} &bull; Sec {st.section}</td>
                    <td className="py-3 px-4 text-xs text-slate-500">{st.email}</td>
                    <td className="py-3 px-4 text-right">
                      <button onClick={() => setDeleteTarget(st)} className="p-1 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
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
        title="Remove Student"
        message={`Delete ${deleteTarget?.fullName} (${deleteTarget?.usn}) and all linked records?`}
        onConfirm={async () => {
          await deleteStudent(deleteTarget.id);
          setDeleteTarget(null);
          showToast('Student removed');
          loadData();
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
