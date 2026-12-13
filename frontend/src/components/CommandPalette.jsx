import React, { useEffect, useState } from 'react';
import { Search, ArrowRight, Code2, X } from 'lucide-react';
import { JAVA_LAB_EXPERIMENTS } from '../data/javaLabExperiments';

export default function CommandPalette({ open, onClose, navItems, onNavigate, onOpenExperiment, role }) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape' && open) onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const matchedNav = navItems.filter(
    (item) => item.label.toLowerCase().includes(q) || item.id.toLowerCase().includes(q)
  );
  const matchedLabs =
    role === 'STUDENT' || role === 'FACULTY'
      ? JAVA_LAB_EXPERIMENTS.filter(
          (exp) =>
            exp.title.toLowerCase().includes(q) ||
            exp.category.toLowerCase().includes(q) ||
            `exp ${exp.number}`.includes(q)
        ).slice(0, 6)
      : [];

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-start justify-center pt-16 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to module, Java Lab experiment, or action..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-slate-100 focus:outline-none"
          />
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-3">
          {matchedNav.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Portal Pages
              </div>
              {matchedNav.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onNavigate(item.id);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-800"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                      {item.label}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                );
              })}
            </div>
          )}

          {matchedLabs.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Java Lab Experiments (1BAIL306)
              </div>
              {matchedLabs.map((exp) => (
                <button
                  key={exp.number}
                  onClick={() => {
                    onOpenExperiment(exp.number);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-800"
                >
                  <span className="flex items-center gap-2.5 text-left">
                    <Code2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    <span>
                      <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400 mr-1.5">
                        EXP {exp.number}
                      </span>
                      {exp.title}
                    </span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          )}

          {matchedNav.length === 0 && matchedLabs.length === 0 && (
            <div className="py-8 text-center text-sm text-slate-500">No matching modules or experiments.</div>
          )}
        </div>
      </div>
    </div>
  );
}
