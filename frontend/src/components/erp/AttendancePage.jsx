import React, { useEffect, useState, useCallback } from 'react';
import { CalendarCheck, AlertTriangle, Save, Loader2, Download, CheckCheck } from 'lucide-react';
import {
  fetchStudentAttendance,
  fetchFaculty,
  fetchSubjects,
  fetchAttendanceSession,
  saveAttendanceSession,
  fetchAttendanceHistory,
} from '../../api/client';

function exportCsv(filename, headers, rows) {
  const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AttendancePage({ user, showToast }) {
  if (user.role === 'STUDENT') {
    return <StudentAttendanceView showToast={showToast} />;
  }
  return <FacultyAttendanceView user={user} showToast={showToast} />;
}

function StudentAttendanceView({ showToast }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [subjectFilter, setSubjectFilter] = useState('ALL');

  useEffect(() => {
    fetchStudentAttendance()
      .then(setData)
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-emerald-700" />
      </div>
    );
  }
  if (!data) return null;

  const filteredHistory =
    subjectFilter === 'ALL'
      ? data.history
      : data.history.filter((h) => h.subjectCode === subjectFilter);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4">
          <div className="text-xs font-medium text-slate-500 uppercase">Overall %</div>
          <div className={`mt-1 text-2xl font-bold ${data.belowThreshold ? 'text-red-600' : 'text-emerald-700 dark:text-emerald-400'}`}>
            {data.overallPercentage}%
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4">
          <div className="text-xs font-medium text-slate-500 uppercase">Attended</div>
          <div className="mt-1 text-2xl font-bold">
            {data.presentClasses} <span className="text-sm font-normal text-slate-500">/ {data.totalClasses}</span>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4">
          <div className="text-xs font-medium text-slate-500 uppercase">Absent</div>
          <div className="mt-1 text-2xl font-bold text-red-600">{data.absentClasses}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4">
          <div className="text-xs font-medium text-slate-500 uppercase">Excused (OD/Med)</div>
          <div className="mt-1 text-2xl font-bold text-sky-600">{data.excusedClasses || 0}</div>
        </div>
      </div>

      {data.belowThreshold && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 flex items-center gap-3 text-sm text-red-800 dark:text-red-200">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>Your overall attendance is below the mandatory 75% threshold. Check subject targets below.</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.subjectSummary.map((s) => (
          <div key={s.subjectId} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">{s.subjectCode}</div>
                <div className="font-semibold text-sm mt-0.5">{s.subjectName}</div>
              </div>
              <span className={`px-2 py-0.5 rounded text-xs font-bold ${s.belowThreshold ? 'bg-red-100 text-red-700' : 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400'}`}>
                {s.percentage}%
              </span>
            </div>
            <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full ${s.belowThreshold ? 'bg-red-500' : 'bg-emerald-600'}`}
                style={{ width: `${Math.min(100, s.percentage)}%` }}
              />
            </div>
            <div className="text-xs text-slate-500 flex justify-between">
              <span>Attended: {s.presentClasses}/{s.totalClasses}</span>
              <span>Absent: {s.absentClasses}</span>
            </div>
            <div className={`p-2.5 rounded-lg text-xs font-medium ${s.belowThreshold ? 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300' : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'}`}>
              {s.belowThreshold
                ? `Attend next ${s.classesNeededFor75} consecutive class(es) to reach 75%`
                : `Safe cushion: can miss ${s.safeBunks} class(es) and stay >= 75%`}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CalendarCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <h3 className="text-base font-semibold">Date-wise Attendance Log</h3>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg"
            >
              <option value="ALL">All Subjects</option>
              {data.subjectSummary.map((s) => (
                <option key={s.subjectCode} value={s.subjectCode}>{s.subjectCode}</option>
              ))}
            </select>
            <button
              onClick={() =>
                exportCsv(
                  'attendance-history.csv',
                  ['Date', 'Subject Code', 'Subject Name', 'Status'],
                  filteredHistory.map((h) => [h.date, h.subjectCode, h.subjectName, h.status])
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Download className="w-3.5 h-3.5" /> CSV
            </button>
          </div>
        </div>
        <div className="overflow-x-auto max-h-96">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 uppercase border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-2.5 px-4">Date</th>
                <th className="py-2.5 px-4">Subject</th>
                <th className="py-2.5 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredHistory.map((h) => (
                <tr key={h.id}>
                  <td className="py-2.5 px-4 font-mono text-xs">{h.date}</td>
                  <td className="py-2.5 px-4">
                    <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400 mr-2">{h.subjectCode}</span>
                    <span>{h.subjectName}</span>
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <StatusPill status={h.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatusPill({ status }) {
  const styles = {
    PRESENT: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800',
    LATE: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800',
    EXCUSED: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950 dark:text-sky-300 dark:border-sky-800',
    ABSENT: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-800',
  };
  return (
    <span className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${styles[status] || styles.ABSENT}`}>
      {status}
    </span>
  );
}

function FacultyAttendanceView({ user, showToast }) {
  const [subjects, setSubjects] = useState([]);
  const [subjectId, setSubjectId] = useState('');
  const [semester, setSemester] = useState(3);
  const [section, setSection] = useState('A');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [entries, setEntries] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function init() {
      try {
        if (user.role === 'FACULTY') {
          const fList = await fetchFaculty();
          const me = fList.find((f) => f.username === user.username);
          const mySubjs = me?.assignedSubjects || [];
          setSubjects(mySubjs);
          if (mySubjs.length > 0) {
            setSubjectId(String(mySubjs[0].id));
            setSemester(mySubjs[0].semester);
          }
        } else {
          const all = await fetchSubjects();
          setSubjects(all);
          if (all.length > 0) {
            setSubjectId(String(all[0].id));
            setSemester(all[0].semester);
          }
        }
      } catch (err) {
        showToast(err.message, 'error');
      }
    }
    init();
  }, [user, showToast]);

  const loadSession = useCallback(async () => {
    if (!subjectId) return;
    setLoading(true);
    try {
      const [sess, hist] = await Promise.all([
        fetchAttendanceSession(subjectId, semester, section, date),
        fetchAttendanceHistory(subjectId),
      ]);
      setEntries(sess);
      setHistory(hist.slice(0, 30));
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [subjectId, semester, section, date, showToast]);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  function setAllStatus(status) {
    setEntries((prev) => prev.map((e) => ({ ...e, status })));
  }

  async function handleSave() {
    setSaving(true);
    try {
      const res = await saveAttendanceSession({
        subjectId: Number(subjectId),
        date,
        entries: entries.map((e) => ({ studentId: e.studentId, status: e.status })),
      });
      showToast(`Saved attendance for ${res.saved} students (${res.subjectCode})`);
      loadSession();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Subject</label>
          <select
            value={subjectId}
            onChange={(e) => {
              setSubjectId(e.target.value);
              const found = subjects.find((s) => String(s.id) === e.target.value);
              if (found) setSemester(found.semester);
            }}
            className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg"
          >
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>{s.code} - {s.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Semester</label>
          <input type="number" min={1} max={8} value={semester} onChange={(e) => setSemester(Number(e.target.value))} className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Section</label>
          <input value={section} onChange={(e) => setSection(e.target.value.toUpperCase())} className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Session Date</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg" />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold">Mark Attendance Session</h3>
            <p className="text-xs text-slate-500">Supports Present, Late, Absent, and Excused (OD/Medical)</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => setAllStatus('PRESENT')} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-300 text-xs font-medium text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/40">
              <CheckCheck className="w-3.5 h-3.5" /> All Present
            </button>
            <button type="button" onClick={() => setAllStatus('ABSENT')} className="px-2.5 py-1.5 rounded-lg border border-red-300 text-xs font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40">
              All Absent
            </button>
            <button
              onClick={handleSave}
              disabled={saving || entries.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2 bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white text-sm font-medium rounded-lg"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Attendance'}
            </button>
          </div>
        </div>

        {loading ? (
          <div className="py-12 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-emerald-700" /></div>
        ) : entries.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">No students enrolled for Sem {semester} Sec {section}.</div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {entries.map((st) => (
              <div key={st.studentId} className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="font-medium text-sm">{st.fullName}</div>
                  <div className="text-xs font-mono text-slate-500">{st.usn}</div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {['PRESENT', 'LATE', 'ABSENT', 'EXCUSED'].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() =>
                        setEntries((prev) =>
                          prev.map((row) => (row.studentId === st.studentId ? { ...row, status: opt } : row))
                        )
                      }
                      className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                        st.status === opt
                          ? opt === 'ABSENT'
                            ? 'bg-red-600 text-white border-red-600'
                            : opt === 'LATE'
                              ? 'bg-amber-600 text-white border-amber-600'
                              : opt === 'EXCUSED'
                                ? 'bg-sky-600 text-white border-sky-600'
                                : 'bg-emerald-700 text-white border-emerald-700'
                          : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {history.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold">Recent Subject Attendance History</h3>
            <button
              onClick={() =>
                exportCsv(
                  'subject-attendance.csv',
                  ['Date', 'USN', 'Student', 'Section', 'Status'],
                  history.map((h) => [h.date, h.usn, h.studentName, h.section, h.status])
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
          </div>
          <div className="overflow-x-auto max-h-64">
            <table className="w-full text-xs text-left">
              <thead className="text-slate-500 uppercase border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3">USN</th>
                  <th className="py-2 pr-3">Student</th>
                  <th className="py-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {history.map((h) => (
                  <tr key={h.id}>
                    <td className="py-2 pr-3 font-mono">{h.date}</td>
                    <td className="py-2 pr-3 font-mono">{h.usn}</td>
                    <td className="py-2 pr-3">{h.studentName}</td>
                    <td className="py-2 text-right"><StatusPill status={h.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
