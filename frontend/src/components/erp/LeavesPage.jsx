import React, { useEffect, useState, useCallback } from 'react';
import { CalendarOff, Plus, CheckCircle2, XCircle, Trash2, Loader2 } from 'lucide-react';
import { fetchLeaves, applyLeave, reviewLeave, cancelLeave } from '../../api/client';

export default function LeavesPage({ user, showToast }) {
  const [leaves, setLeaves] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [remarksMap, setRemarksMap] = useState({});

  const [form, setForm] = useState({
    type: 'MEDICAL',
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date().toISOString().slice(0, 10),
    reason: '',
  });

  const isStudent = user.role === 'STUDENT';

  const loadLeaves = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchLeaves(statusFilter);
      setLeaves(list);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, showToast]);

  useEffect(() => {
    loadLeaves();
  }, [loadLeaves]);

  async function handleApply(e) {
    e.preventDefault();
    try {
      await applyLeave(form);
      setForm((p) => ({ ...p, reason: '' }));
      showToast('Leave / OD request submitted');
      loadLeaves();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleReview(id, status) {
    try {
      await reviewLeave(id, { status, remarks: remarksMap[id] || '' });
      showToast(`Leave request ${status.toLowerCase()}`);
      loadLeaves();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleWithdraw(id) {
    try {
      await cancelLeave(id);
      showToast('Leave request withdrawn');
      loadLeaves();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  return (
    <div className="space-y-6">
      {isStudent && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center gap-2 mb-3">
            <CalendarOff className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <h3 className="text-base font-semibold">Apply for Leave / On-Duty (OD)</h3>
          </div>
          <form onSubmit={handleApply} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg"
            >
              <option value="MEDICAL">Medical Leave</option>
              <option value="ON_DUTY">On-Duty (OD / Event)</option>
              <option value="PERSONAL">Personal Leave</option>
            </select>
            <input
              type="date"
              required
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg"
            />
            <input
              type="date"
              required
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-forest-900 hover:bg-forest-800 text-white text-sm font-medium rounded-lg"
            >
              <Plus className="w-4 h-4" /> Submit Request
            </button>
            <textarea
              required
              rows={2}
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              placeholder="Reason or supporting event details..."
              className="sm:col-span-4 px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg"
            />
          </form>
        </div>
      )}

      <div className="flex items-center justify-between flex-wrap gap-3">
        <h3 className="text-base font-semibold">
          {isStudent ? 'My Leave & OD History' : 'Student Leave & OD Approvals'}
        </h3>
        <div className="flex gap-1.5">
          {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                statusFilter === st
                  ? 'bg-forest-900 text-white border-forest-900'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-12 flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-emerald-700" />
        </div>
      ) : leaves.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500">
          No leave requests found.
        </div>
      ) : (
        <div className="space-y-3">
          {leaves.map((l) => (
            <div key={l.id} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="px-2.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-xs font-semibold">{l.type}</span>
                  {!isStudent && (
                    <span className="text-sm font-semibold">
                      {l.studentName} <span className="font-mono text-xs text-slate-500">({l.usn})</span>
                    </span>
                  )}
                  <span className="text-xs font-mono text-slate-500">
                    {l.startDate} &rarr; {l.endDate}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded text-xs font-bold ${
                      l.status === 'APPROVED'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                        : l.status === 'REJECTED'
                          ? 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300'
                          : 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                    }`}
                  >
                    {l.status}
                  </span>
                  {isStudent && l.status === 'PENDING' && (
                    <button
                      onClick={() => handleWithdraw(l.id)}
                      title="Withdraw request"
                      className="p-1 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300">{l.reason}</p>
              {l.reviewerName && (
                <div className="text-xs text-slate-500 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-lg">
                  Reviewed by <b>{l.reviewerName}</b>{l.reviewerRemarks ? `: "${l.reviewerRemarks}"` : ''}
                </div>
              )}
              {!isStudent && l.status === 'PENDING' && (
                <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <input
                    value={remarksMap[l.id] || ''}
                    onChange={(e) => setRemarksMap((p) => ({ ...p, [l.id]: e.target.value }))}
                    placeholder="Optional reviewer remarks..."
                    className="flex-1 px-3 py-1.5 text-xs border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleReview(l.id, 'APPROVED')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      onClick={() => handleReview(l.id, 'REJECTED')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
