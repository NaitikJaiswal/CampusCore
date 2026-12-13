import React, { useEffect, useState, useCallback } from 'react';
import { BookOpen, Plus, Upload, Download, Trash2, CheckCircle2, Clock, Loader2 } from 'lucide-react';
import {
  fetchAssignments,
  createAssignment,
  deleteAssignment,
  submitAssignment,
  fetchAssignmentSubmissions,
  evaluateSubmission,
  downloadSubmissionFile,
  fetchSubjects,
  fetchFaculty,
} from '../../api/client';
import ConfirmDialog from '../ConfirmDialog';

export default function AssignmentsPage({ user, showToast }) {
  const [assignments, setAssignments] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    title: '',
    description: '',
    subjectId: '',
    dueDate: new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10),
    semester: 3,
    section: 'A',
    maxScore: 25,
  });

  const [answerMap, setAnswerMap] = useState({});
  const [fileMap, setFileMap] = useState({});
  const [subsByAssign, setSubsByAssign] = useState({});
  const [evalScore, setEvalScore] = useState({});
  const [evalFeedback, setEvalFeedback] = useState({});

  const isStudent = user.role === 'STUDENT';

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchAssignments();
      setAssignments(list);
      if (!isStudent) {
        if (user.role === 'FACULTY') {
          const fList = await fetchFaculty();
          const me = fList.find((f) => f.username === user.username);
          const mySubjs = me?.assignedSubjects || [];
          setSubjects(mySubjs);
          if (mySubjs.length > 0 && !form.subjectId) {
            setForm((p) => ({ ...p, subjectId: String(mySubjs[0].id), semester: mySubjs[0].semester }));
          }
        } else {
          const all = await fetchSubjects();
          setSubjects(all);
          if (all.length > 0 && !form.subjectId) {
            setForm((p) => ({ ...p, subjectId: String(all[0].id), semester: all[0].semester }));
          }
        }
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [isStudent, user, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleCreate(e) {
    e.preventDefault();
    try {
      await createAssignment({
        ...form,
        subjectId: Number(form.subjectId),
        semester: Number(form.semester),
        maxScore: Number(form.maxScore),
      });
      setForm((p) => ({ ...p, title: '', description: '' }));
      showToast('Assignment published');
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleSubmit(id) {
    try {
      const fd = new FormData();
      if (answerMap[id]) fd.append('answerText', answerMap[id]);
      if (fileMap[id]) fd.append('file', fileMap[id]);
      await submitAssignment(id, fd);
      showToast('Assignment submitted');
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function toggleSubmissions(id) {
    if (subsByAssign[id]) {
      setSubsByAssign((p) => {
        const next = { ...p };
        delete next[id];
        return next;
      });
      return;
    }
    try {
      const list = await fetchAssignmentSubmissions(id);
      setSubsByAssign((p) => ({ ...p, [id]: list }));
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleEvaluate(assignId, subId) {
    try {
      await evaluateSubmission(subId, {
        score: Number(evalScore[subId] ?? 0),
        feedback: evalFeedback[subId] || '',
      });
      showToast('Submission evaluated');
      const list = await fetchAssignmentSubmissions(assignId);
      setSubsByAssign((p) => ({ ...p, [assignId]: list }));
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

  return (
    <div className="space-y-6">
      {!isStudent && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center gap-2 mb-3">
            <BookOpen className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <h3 className="text-base font-semibold">Create Assignment</h3>
          </div>
          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              required
              placeholder="Assignment title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="sm:col-span-2 px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg"
            />
            <select
              value={form.subjectId}
              onChange={(e) => setForm({ ...form, subjectId: e.target.value })}
              className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.code} - {s.name}</option>
              ))}
            </select>
            <input
              type="date"
              required
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg"
            />
            <input
              type="number"
              min={1}
              max={8}
              value={form.semester}
              onChange={(e) => setForm({ ...form, semester: e.target.value })}
              placeholder="Sem"
              className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg"
            />
            <input
              required
              value={form.section}
              onChange={(e) => setForm({ ...form, section: e.target.value.toUpperCase() })}
              placeholder="Section"
              className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg"
            />
            <input
              type="number"
              min={5}
              max={100}
              value={form.maxScore}
              onChange={(e) => setForm({ ...form, maxScore: e.target.value })}
              placeholder="Max Score"
              className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-forest-900 hover:bg-forest-800 text-white text-sm font-medium rounded-lg"
            >
              <Plus className="w-4 h-4" /> Publish
            </button>
            <textarea
              required
              rows={2}
              placeholder="Instructions & evaluation rubric..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="sm:col-span-4 px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg"
            />
          </form>
        </div>
      )}

      <div className="space-y-4">
        {assignments.map((a) => {
          const daysLeft = Math.ceil((new Date(a.dueDate) - new Date()) / 86400000);
          return (
            <div key={a.id} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-mono font-semibold">
                      {a.subjectCode}
                    </span>
                    <span className="text-slate-500">Sem {a.semester} Sec {a.section}</span>
                    <span className="text-slate-500">&bull; Max {a.maxScore} marks</span>
                  </div>
                  <h4 className="mt-1.5 text-base font-semibold">{a.title}</h4>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{a.description}</p>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                      daysLeft < 0
                        ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-300'
                        : 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950 dark:text-amber-300'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    {daysLeft < 0 ? `Overdue (${a.dueDate})` : `Due ${a.dueDate}`}
                  </span>
                  {!isStudent && (
                    <button
                      onClick={() => setDeleteTarget(a)}
                      className="p-1.5 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {isStudent ? (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  {a.submitted && (
                    <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-medium text-emerald-900 dark:text-emerald-200">
                        <CheckCircle2 className="w-4 h-4" />
                        Status: {a.submissionStatus}
                        {a.score != null && ` • Score: ${a.score} / ${a.maxScore}`}
                        {a.feedback && ` • Feedback: "${a.feedback}"`}
                      </div>
                      {a.fileName && a.submissionId && (
                        <button
                          onClick={() => downloadSubmissionFile(a.submissionId, a.fileName)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700 font-semibold"
                        >
                          <Download className="w-3.5 h-3.5" /> {a.fileName}
                        </button>
                      )}
                    </div>
                  )}
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      value={answerMap[a.id] ?? a.answerText ?? ''}
                      onChange={(e) => setAnswerMap((p) => ({ ...p, [a.id]: e.target.value }))}
                      placeholder="Write summary or paste notes..."
                      className="flex-1 px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg"
                    />
                    <input
                      type="file"
                      onChange={(e) => setFileMap((p) => ({ ...p, [a.id]: e.target.files?.[0] || null }))}
                      className="text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:text-emerald-800"
                    />
                    <button
                      onClick={() => handleSubmit(a.id)}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-forest-900 hover:bg-forest-800 text-white text-xs font-semibold rounded-lg"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      {a.submitted ? 'Resubmit' : 'Submit'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <button
                    onClick={() => toggleSubmissions(a.id)}
                    className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
                  >
                    {subsByAssign[a.id] ? 'Hide Submissions' : `View Submissions (${a.submissionCount})`}
                  </button>
                  {subsByAssign[a.id] && (
                    <div className="space-y-2.5">
                      {subsByAssign[a.id].length === 0 ? (
                        <p className="text-xs text-slate-500">No submissions yet.</p>
                      ) : (
                        subsByAssign[a.id].map((s) => (
                          <div key={s.id} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <div>
                                <b>{s.studentName}</b> <span className="font-mono text-slate-500">({s.usn})</span>
                              </div>
                              <div className="flex items-center gap-2">
                                {s.hasFile && (
                                  <button
                                    onClick={() => downloadSubmissionFile(s.id, s.fileName)}
                                    className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-medium"
                                  >
                                    <Download className="w-3 h-3" /> {s.fileName}
                                  </button>
                                )}
                                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                                  {s.status} {s.score != null ? `(${s.score}/${a.maxScore})` : ''}
                                </span>
                              </div>
                            </div>
                            {s.answerText && <p className="text-xs text-slate-600 dark:text-slate-300">{s.answerText}</p>}
                            <div className="flex flex-wrap gap-2">
                              <input
                                type="number"
                                min={0}
                                max={a.maxScore}
                                placeholder={`Score / ${a.maxScore}`}
                                value={evalScore[s.id] ?? s.score ?? ''}
                                onChange={(e) => setEvalScore((p) => ({ ...p, [s.id]: e.target.value }))}
                                className="w-28 px-2.5 py-1 text-xs border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded"
                              />
                              <input
                                placeholder="Evaluation feedback..."
                                value={evalFeedback[s.id] ?? s.feedback ?? ''}
                                onChange={(e) => setEvalFeedback((p) => ({ ...p, [s.id]: e.target.value }))}
                                className="flex-1 px-2.5 py-1 text-xs border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded"
                              />
                              <button
                                onClick={() => handleEvaluate(a.id, s.id)}
                                className="px-3 py-1 bg-forest-900 text-white text-xs font-semibold rounded hover:bg-forest-800"
                              >
                                Grade
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Assignment"
        message={`Delete "${deleteTarget?.title}" and all student submissions?`}
        onConfirm={async () => {
          await deleteAssignment(deleteTarget.id);
          setDeleteTarget(null);
          showToast('Assignment deleted');
          loadData();
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
