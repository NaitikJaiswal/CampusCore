import React, { useEffect, useState, useCallback } from 'react';
import { Award, Save, Loader2, SlidersHorizontal, Download } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import {
  fetchStudentMarks,
  fetchFaculty,
  fetchSubjects,
  fetchSubjectMarks,
  saveSubjectMarks,
} from '../../api/client';

function computeGrade(total) {
  if (total >= 90) return 'O';
  if (total >= 80) return 'A+';
  if (total >= 70) return 'A';
  if (total >= 60) return 'B+';
  if (total >= 50) return 'B';
  if (total >= 40) return 'C';
  return 'F';
}

function computePoints(grade) {
  return { O: 10, 'A+': 9, A: 8, 'B+': 7, B: 6, C: 5 }[grade] || 0;
}

function previewTotal(r) {
  const avgIa = ((Number(r.ia1) || 0) + (Number(r.ia2) || 0) + (Number(r.ia3) || 0)) / 3;
  const internal = Math.round(((avgIa / 30) * 50) * 10) / 10;
  return Math.round((internal + (Number(r.assignmentMarks) || 0) + (Number(r.practicalMarks) || 0)) * 10) / 10;
}

export default function MarksPage({ user, showToast }) {
  if (user.role === 'STUDENT') {
    return <StudentMarksView showToast={showToast} />;
  }
  return <FacultyMarksView user={user} showToast={showToast} />;
}

function StudentMarksView({ showToast }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [simSubjectCode, setSimSubjectCode] = useState('');
  const [simScores, setSimScores] = useState({ ia1: 24, ia2: 24, ia3: 24, assignmentMarks: 20, practicalMarks: 20 });

  useEffect(() => {
    fetchStudentMarks()
      .then((res) => {
        setData(res);
        if (res.subjects?.length > 0) {
          const first = res.subjects[0];
          setSimSubjectCode(first.subjectCode);
          setSimScores({
            ia1: first.ia1,
            ia2: first.ia2,
            ia3: first.ia3,
            assignmentMarks: first.assignmentMarks,
            practicalMarks: first.practicalMarks,
          });
        }
      })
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

  const simTotal = previewTotal(simScores);
  const simGrade = computeGrade(simTotal);
  const simPoints = computePoints(simGrade);

  const projectedSgpa = (() => {
    if (!data.subjects.length) return 0;
    let totalCr = 0;
    let weighted = 0;
    for (const s of data.subjects) {
      const cr = s.credits || 3;
      totalCr += cr;
      weighted += (s.subjectCode === simSubjectCode ? simPoints : s.gradePoints) * cr;
    }
    return totalCr === 0 ? 0 : Math.round((weighted * 100) / totalCr) / 100;
  })();

  function downloadMarksheetCsv() {
    const headers = ['Code', 'Subject', 'Credits', 'IA-1', 'IA-2', 'IA-3', 'Internal(50)', 'Assign(25)', 'Lab(25)', 'Total(100)', 'Grade'];
    const rows = data.subjects.map((m) => [
      m.subjectCode, m.subjectName, m.credits, m.ia1, m.ia2, m.ia3, m.internalMarks, m.assignmentMarks, m.practicalMarks, m.totalMarks, m.grade,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.map((v) => `"${v}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'campuscore-marksheet.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4">
          <div className="text-xs font-medium text-slate-500 uppercase">Current SGPA</div>
          <div className="mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-400">{data.sgpa} / 10</div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4">
          <div className="text-xs font-medium text-slate-500 uppercase">Average Marks</div>
          <div className="mt-1 text-2xl font-bold">{data.averageMarks} / 100</div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4">
          <div className="text-xs font-medium text-slate-500 uppercase">Overall %</div>
          <div className="mt-1 text-2xl font-bold">{data.overallPercentage}%</div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4">
          <div className="text-xs font-medium text-slate-500 uppercase">Failed Subjects</div>
          <div className={`mt-1 text-2xl font-bold ${data.failedSubjects > 0 ? 'text-red-600' : ''}`}>
            {data.failedSubjects}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <h3 className="text-base font-semibold">Internal Assessment &amp; Subject Marks</h3>
          </div>
          <button
            onClick={downloadMarksheetCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 uppercase border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-2 text-center">Cr</th>
                <th className="py-3 px-3 text-center">IA-1 (30)</th>
                <th className="py-3 px-3 text-center">IA-2 (30)</th>
                <th className="py-3 px-3 text-center">IA-3 (30)</th>
                <th className="py-3 px-3 text-center">Int (50)</th>
                <th className="py-3 px-3 text-center">Assign (25)</th>
                <th className="py-3 px-3 text-center">Lab (25)</th>
                <th className="py-3 px-3 text-center">Total (100)</th>
                <th className="py-3 px-4 text-right">Grade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.subjects.map((m) => (
                <tr key={m.id}>
                  <td className="py-3 px-4">
                    <div className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">{m.subjectCode}</div>
                    <div className="font-medium">{m.subjectName}</div>
                  </td>
                  <td className="py-3 px-2 text-center text-slate-500">{m.credits}</td>
                  <td className="py-3 px-3 text-center">{m.ia1}</td>
                  <td className="py-3 px-3 text-center">{m.ia2}</td>
                  <td className="py-3 px-3 text-center">{m.ia3}</td>
                  <td className="py-3 px-3 text-center font-medium">{m.internalMarks}</td>
                  <td className="py-3 px-3 text-center">{m.assignmentMarks}</td>
                  <td className="py-3 px-3 text-center">{m.practicalMarks}</td>
                  <td className="py-3 px-3 text-center font-bold">{m.totalMarks}</td>
                  <td className="py-3 px-4 text-right">
                    <span className={`px-2 py-0.5 rounded text-xs font-bold ${m.grade === 'F' ? 'bg-red-100 text-red-700' : 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400'}`}>
                      {m.grade}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interactive What-If Grade & SGPA Simulator */}
      {data.subjects.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <div>
                <h3 className="text-base font-semibold">Interactive What-If Grade &amp; SGPA Simulator</h3>
                <p className="text-xs text-slate-500">Adjust upcoming assessment scores to preview your projected grade &amp; SGPA</p>
              </div>
            </div>
            <select
              value={simSubjectCode}
              onChange={(e) => {
                const code = e.target.value;
                setSimSubjectCode(code);
                const found = data.subjects.find((s) => s.subjectCode === code);
                if (found) {
                  setSimScores({
                    ia1: found.ia1,
                    ia2: found.ia2,
                    ia3: found.ia3,
                    assignmentMarks: found.assignmentMarks,
                    practicalMarks: found.practicalMarks,
                  });
                }
              }}
              className="px-3 py-1.5 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg"
            >
              {data.subjects.map((s) => (
                <option key={s.subjectCode} value={s.subjectCode}>{s.subjectCode} - {s.subjectName}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
            {[
              { key: 'ia1', label: 'IA-1', max: 30 },
              { key: 'ia2', label: 'IA-2', max: 30 },
              { key: 'ia3', label: 'IA-3', max: 30 },
              { key: 'assignmentMarks', label: 'Assignment', max: 25 },
              { key: 'practicalMarks', label: 'Practical', max: 25 },
            ].map((item) => (
              <div key={item.key} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <div className="flex justify-between text-xs font-medium mb-1">
                  <span>{item.label}</span>
                  <span className="font-mono font-bold">{simScores[item.key]} / {item.max}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={item.max}
                  step={0.5}
                  value={simScores[item.key]}
                  onChange={(e) => setSimScores((p) => ({ ...p, [item.key]: Number(e.target.value) }))}
                  className="w-full accent-emerald-700"
                />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-sm">
            <div>Projected Subject Total: <b className="text-lg">{simTotal} / 100</b></div>
            <div>Projected Grade: <b className="text-lg text-emerald-700 dark:text-emerald-400">{simGrade}</b></div>
            <div>Projected Semester SGPA: <b className="text-lg text-emerald-700 dark:text-emerald-400">{projectedSgpa} / 10</b></div>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
        <h3 className="text-base font-semibold mb-4">Performance Comparison</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.subjects} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="subjectCode" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="totalMarks" name="Total Marks" fill="#047857" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function FacultyMarksView({ user, showToast }) {
  const [subjects, setSubjects] = useState([]);
  const [subjectId, setSubjectId] = useState('');
  const [semester, setSemester] = useState(3);
  const [section, setSection] = useState('A');
  const [rows, setRows] = useState([]);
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

  const loadMarks = useCallback(async () => {
    if (!subjectId) return;
    setLoading(true);
    try {
      const list = await fetchSubjectMarks(subjectId, semester, section);
      setRows(list);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [subjectId, semester, section, showToast]);

  useEffect(() => {
    loadMarks();
  }, [loadMarks]);

  function updateField(studentId, field, value) {
    setRows((prev) =>
      prev.map((r) => {
        if (r.studentId !== studentId) return r;
        const next = { ...r, [field]: Number(value) };
        const tot = previewTotal(next);
        return { ...next, totalMarks: tot, grade: computeGrade(tot) };
      })
    );
  }

  async function handleSave() {
    setSaving(true);
    try {
      const res = await saveSubjectMarks({
        subjectId: Number(subjectId),
        entries: rows.map((r) => ({
          studentId: r.studentId,
          ia1: r.ia1,
          ia2: r.ia2,
          ia3: r.ia3,
          assignmentMarks: r.assignmentMarks,
          practicalMarks: r.practicalMarks,
        })),
      });
      showToast(`Saved marks for ${res.saved} students (${res.subjectCode})`);
      loadMarks();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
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
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold">Marks &amp; Live Grade Preview</h3>
            <p className="text-xs text-slate-500">IA-1/2/3 max 30 &bull; Assignment max 25 &bull; Practical max 25</p>
          </div>
          <button
            onClick={handleSave}
            disabled={saving || rows.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white text-sm font-medium rounded-lg"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Marks'}
          </button>
        </div>

        {loading ? (
          <div className="py-12 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-emerald-700" /></div>
        ) : rows.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">No students enrolled for Semester {semester} Section {section}.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 uppercase border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-2 text-center">IA-1 (30)</th>
                  <th className="py-3 px-2 text-center">IA-2 (30)</th>
                  <th className="py-3 px-2 text-center">IA-3 (30)</th>
                  <th className="py-3 px-2 text-center">Assign (25)</th>
                  <th className="py-3 px-2 text-center">Lab (25)</th>
                  <th className="py-3 px-3 text-center">Total</th>
                  <th className="py-3 px-4 text-right">Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.map((r) => (
                  <tr key={r.studentId}>
                    <td className="py-3 px-4">
                      <div className="font-medium">{r.fullName}</div>
                      <div className="text-xs font-mono text-slate-500">{r.usn}</div>
                    </td>
                    {['ia1', 'ia2', 'ia3'].map((f) => (
                      <td key={f} className="py-2 px-2 text-center">
                        <input
                          type="number"
                          min={0}
                          max={30}
                          step={0.5}
                          value={r[f]}
                          onChange={(e) => updateField(r.studentId, f, e.target.value)}
                          className="w-16 px-2 py-1 text-center text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded"
                        />
                      </td>
                    ))}
                    <td className="py-2 px-2 text-center">
                      <input type="number" min={0} max={25} step={0.5} value={r.assignmentMarks} onChange={(e) => updateField(r.studentId, 'assignmentMarks', e.target.value)} className="w-16 px-2 py-1 text-center text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded" />
                    </td>
                    <td className="py-2 px-2 text-center">
                      <input type="number" min={0} max={25} step={0.5} value={r.practicalMarks} onChange={(e) => updateField(r.studentId, 'practicalMarks', e.target.value)} className="w-16 px-2 py-1 text-center text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded" />
                    </td>
                    <td className="py-3 px-3 text-center font-bold">{r.totalMarks}</td>
                    <td className="py-3 px-4 text-right font-semibold text-emerald-700 dark:text-emerald-400">{r.grade}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
