import React, { useEffect, useState, useCallback } from 'react';
import { Code2, Search, CheckCircle2, Circle, ArrowRight, Loader2, Sparkles } from 'lucide-react';
import { JAVA_LAB_EXPERIMENTS } from '../../data/javaLabExperiments';
import { fetchJavaLabExperiments, toggleJavaLabExperiment } from '../../api/client';
import ExperimentDetailView from './ExperimentDetailView';

export default function JavaLabHubPage({ user, showToast, initialExperiment, onClearInitialExperiment }) {
  const [hubData, setHubData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedNumber, setSelectedNumber] = useState(initialExperiment || null);

  useEffect(() => {
    if (initialExperiment != null) {
      setSelectedNumber(initialExperiment);
      onClearInitialExperiment?.();
    }
  }, [initialExperiment, onClearInitialExperiment]);

  const isStudent = user.role === 'STUDENT';

  const loadHub = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchJavaLabExperiments();
      setHubData(data);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadHub();
  }, [loadHub]);

  async function handleToggleComplete(number) {
    try {
      const res = await toggleJavaLabExperiment(number);
      setHubData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          completedExperiments: res.completedExperiments,
          pendingExperiments: res.pendingExperiments,
          progressPercentage: res.progressPercentage,
          experiments: prev.experiments.map((e) =>
            e.number === number ? { ...e, completed: res.completed, completedAt: res.completedAt } : e
          ),
        };
      });
      showToast(res.completed ? `Experiment ${number} marked completed` : `Experiment ${number} marked pending`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-emerald-700" />
      </div>
    );
  }

  if (selectedNumber != null) {
    const exp = JAVA_LAB_EXPERIMENTS.find((e) => e.number === selectedNumber);
    const statusRow = hubData?.experiments?.find((e) => e.number === selectedNumber);
    return (
      <ExperimentDetailView
        experiment={exp}
        completed={Boolean(statusRow?.completed)}
        onToggleComplete={handleToggleComplete}
        onBack={() => setSelectedNumber(null)}
        onSelectExperiment={(num) => setSelectedNumber(num)}
        isStudent={isStudent}
        showToast={showToast}
      />
    );
  }

  const statusMap = {};
  (hubData?.experiments || []).forEach((e) => {
    statusMap[e.number] = e.completed;
  });

  const filtered = JAVA_LAB_EXPERIMENTS.filter((exp) => {
    const done = Boolean(statusMap[exp.number]);
    if (statusFilter === 'COMPLETED' && !done) return false;
    if (statusFilter === 'PENDING' && done) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      exp.title.toLowerCase().includes(q) ||
      exp.shortDesc.toLowerCase().includes(q) ||
      exp.category.toLowerCase().includes(q) ||
      exp.concepts.some((c) => c.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      <div className="bg-forest-900 text-white rounded-xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-emerald-300 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Course {hubData?.courseCode || '1BAIL306'} &bull; {hubData?.scheme || '2025'} Scheme &bull; Java 27 Live Sandbox
            </div>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold">
              {hubData?.courseName || 'OOPs with Java Programming'} — Interactive Lab Hub
            </h2>
            <p className="mt-1 text-sm text-emerald-100/80">
              All 12 syllabus experiments with an in-browser Java 27 compiler &amp; runner, interactive viva quizzes, and live ERP H2 demos.
            </p>
          </div>

          {isStudent && hubData && (
            <div className="bg-forest-950/60 border border-forest-700 rounded-xl p-4 min-w-[230px]">
              <div className="flex items-center justify-between text-xs text-emerald-200">
                <span>Lab Progress</span>
                <span className="font-bold text-white">{hubData.progressPercentage}%</span>
              </div>
              <div className="mt-2 h-2 bg-forest-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-400 transition-all" style={{ width: `${hubData.progressPercentage}%` }} />
              </div>
              <div className="mt-2 flex justify-between text-[11px] text-emerald-200/80">
                <span>{hubData.completedExperiments} Completed</span>
                <span>{hubData.pendingExperiments} Pending</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search experiments, concepts (e.g. Streams, Socket, JDBC, Swing)..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>
        {isStudent && (
          <div className="flex gap-1.5">
            {['ALL', 'COMPLETED', 'PENDING'].map((f) => (
              <button
                key={f}
                onClick={() => setStatusFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                  statusFilter === f
                    ? 'bg-forest-900 text-white border-forest-900'
                    : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((exp) => {
          const done = Boolean(statusMap[exp.number]);
          return (
            <div
              key={exp.number}
              className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4 hover:border-emerald-600/60 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 text-xs font-mono font-semibold">
                    <Code2 className="w-3.5 h-3.5" />
                    EXP {exp.number}
                  </span>
                  {isStudent && (
                    <span className={`inline-flex items-center gap-1 text-xs font-semibold ${done ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-400'}`}>
                      {done ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                      {done ? 'Done' : 'Pending'}
                    </span>
                  )}
                </div>
                <h3 className="mt-3 text-base font-semibold">{exp.title}</h3>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{exp.shortDesc}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {exp.concepts.slice(0, 3).map((c) => (
                    <span key={c} className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-medium">
                      {c}
                    </span>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setSelectedNumber(exp.number)}
                className="w-full py-2 px-3 bg-forest-900 hover:bg-forest-800 text-white text-xs font-semibold rounded-lg inline-flex items-center justify-center gap-1.5"
              >
                Open Experiment &amp; Sandbox
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
