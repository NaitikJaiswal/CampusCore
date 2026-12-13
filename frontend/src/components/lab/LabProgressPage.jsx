import React, { useEffect, useState } from 'react';
import { Code2, Loader2 } from 'lucide-react';
import { fetchAggregateLabProgress } from '../../api/client';

export default function LabProgressPage({ showToast }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAggregateLabProgress()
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

  return (
    <div className="space-y-6">
      <div className="bg-forest-900 text-white rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-emerald-300 uppercase tracking-wider">1BAIL306 Cohort Tracker</div>
          <h2 className="mt-1 text-xl font-bold">Java Lab Aggregate Progress</h2>
          <p className="mt-1 text-sm text-emerald-100/80">
            {data.totalStudents} Students &bull; Average Completion: <b>{data.averageCompletionPercentage}%</b>
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
          <Code2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          <h3 className="text-base font-semibold">Student Completion Matrix</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 uppercase border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">USN</th>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Completed</th>
                <th className="py-3 px-4">Progress</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.students.map((st) => (
                <tr key={st.usn}>
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">{st.usn}</td>
                  <td className="py-3 px-4 font-medium">{st.fullName}</td>
                  <td className="py-3 px-4 text-xs">{st.completed} / {st.total}</td>
                  <td className="py-3 px-4 w-56">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-600" style={{ width: `${st.percentage}%` }} />
                      </div>
                      <span className="text-xs font-semibold w-10 text-right">{st.percentage}%</span>
                    </div>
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
