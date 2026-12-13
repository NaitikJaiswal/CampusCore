import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Copy,
  Download,
  BookOpen,
  GitBranch,
  Code2,
  Terminal,
  HelpCircle,
  Play,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Layers,
  Database,
  Check,
  X,
} from 'lucide-react';
import { runStreamsErpDemo, runJdbcSchemaDemo, runJavaSandbox } from '../../api/client';
import { JAVA_LAB_QUIZZES } from '../../data/javaLabQuizzes';

const TABS = [
  { id: 'sandbox', label: 'Live Java Sandbox', icon: Terminal },
  { id: 'theory', label: 'Aim & Theory', icon: BookOpen },
  { id: 'flowchart', label: 'Flowchart', icon: GitBranch },
  { id: 'code', label: 'Code Walkthrough', icon: Code2 },
  { id: 'viva', label: 'Viva & Quiz', icon: HelpCircle },
];

export default function ExperimentDetailView({
  experiment,
  completed,
  onToggleComplete,
  onBack,
  onSelectExperiment,
  isStudent,
  showToast,
}) {
  const [activeTab, setActiveTab] = useState('sandbox');
  const [editableCode, setEditableCode] = useState(experiment.code);
  const [stdinInput, setStdinInput] = useState('');
  const [runResult, setRunResult] = useState(null);
  const [runningSandbox, setRunningSandbox] = useState(false);

  const [expandedBlocks, setExpandedBlocks] = useState({ 0: true });
  const [erpStreamsResult, setErpStreamsResult] = useState(null);
  const [jdbcSchemaResult, setJdbcSchemaResult] = useState(null);
  const [runningErpDemo, setRunningErpDemo] = useState(false);

  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(() => {
    setEditableCode(experiment.code);
    setRunResult(null);
    setStdinInput('');
    setQuizAnswers({});
    setQuizSubmitted(false);
    setErpStreamsResult(null);
    setJdbcSchemaResult(null);
  }, [experiment]);

  function copyCode() {
    navigator.clipboard.writeText(editableCode);
    showToast(`Copied ${experiment.fileName} to clipboard`);
  }

  function downloadCode() {
    const blob = new Blob([editableCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = experiment.fileName;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${experiment.fileName}`);
  }

  async function handleRunSandbox() {
    setRunningSandbox(true);
    try {
      const res = await runJavaSandbox(editableCode, stdinInput);
      setRunResult(res);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setRunningSandbox(false);
    }
  }

  async function handleRunLiveStreams() {
    setRunningErpDemo(true);
    try {
      const res = await runStreamsErpDemo();
      setErpStreamsResult(res);
      showToast('Executed Java Streams analysis on live H2 marks');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setRunningErpDemo(false);
    }
  }

  async function handleRunJdbcInspector() {
    setRunningErpDemo(true);
    try {
      const res = await runJdbcSchemaDemo();
      setJdbcSchemaResult(res);
      showToast('Queried live H2 schema via JdbcTemplate');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setRunningErpDemo(false);
    }
  }

  const quizzes = JAVA_LAB_QUIZZES[experiment.number] || [];
  const quizScore = quizzes.reduce((acc, q, idx) => (quizAnswers[idx] === q.answer ? acc + 1 : acc), 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-forest-900 dark:hover:text-emerald-400"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Java Lab Hub
        </button>

        <div className="flex items-center gap-2">
          {experiment.number > 1 && (
            <button
              onClick={() => onSelectExperiment(experiment.number - 1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Prev
            </button>
          )}
          {experiment.number < 12 && (
            <button
              onClick={() => onSelectExperiment(experiment.number + 1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Next <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          {isStudent && (
            <button
              onClick={() => onToggleComplete(experiment.number)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                completed
                  ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                  : 'bg-forest-900 text-white hover:bg-forest-800'
              }`}
            >
              {completed ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
              {completed ? 'Completed' : 'Mark as Completed'}
            </button>
          )}
        </div>
      </div>

      <div className="bg-forest-900 text-white rounded-xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-emerald-200">
          <span className="px-2 py-0.5 rounded bg-forest-800 border border-forest-700">
            Experiment {experiment.number} of 12
          </span>
          <span>{experiment.category}</span>
          <span>&bull;</span>
          <span>{experiment.executionMode}</span>
        </div>
        <h2 className="mt-2 text-xl sm:text-2xl font-bold">{experiment.title}</h2>
        <p className="mt-1.5 text-sm text-emerald-100/85">{experiment.aim}</p>
      </div>

      <div className="flex overflow-x-auto gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                active
                  ? 'bg-forest-900 text-white'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'sandbox' && (
        <div className="space-y-5">
          {experiment.number === 7 && (
            <div className="bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-xl p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold flex items-center gap-2">
                    <Layers className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                    Interactive Live ERP Streams Demo
                  </h3>
                  <p className="text-xs text-emerald-900 dark:text-emerald-200">
                    Runs Java Streams (filter, mapToDouble, average, max, min, count) directly on CampusCore&apos;s H2 marks table.
                  </p>
                </div>
                <button
                  onClick={handleRunLiveStreams}
                  disabled={runningErpDemo}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-forest-900 hover:bg-forest-800 text-white text-xs font-semibold rounded-lg"
                >
                  <Play className="w-3.5 h-3.5" />
                  {runningErpDemo ? 'Running...' : 'Run Live ERP Streams Analysis'}
                </button>
              </div>
              {erpStreamsResult && (
                <div className="bg-white dark:bg-slate-900 rounded-lg border border-emerald-200 dark:border-emerald-800 p-4 text-xs sm:text-sm space-y-2">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div><span className="text-slate-500">Total Records:</span> <b>{erpStreamsResult.totalRecords}</b></div>
                    <div><span className="text-slate-500">Average:</span> <b>{erpStreamsResult.averageMarks}</b></div>
                    <div><span className="text-slate-500">Passed:</span> <b className="text-emerald-700">{erpStreamsResult.passedCount}</b></div>
                    <div><span className="text-slate-500">Failed:</span> <b className="text-red-600">{erpStreamsResult.failedCount}</b></div>
                  </div>
                  {erpStreamsResult.topScorer?.studentName && (
                    <div>
                      <span className="text-slate-500">Top Scorer: </span>
                      <b>{erpStreamsResult.topScorer.studentName}</b> ({erpStreamsResult.topScorer.subjectCode}: {erpStreamsResult.topScorer.totalMarks})
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {experiment.number === 11 && (
            <div className="bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-xl p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold flex items-center gap-2">
                    <Database className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                    Live H2 JDBC Table Inspector
                  </h3>
                  <p className="text-xs text-emerald-900 dark:text-emerald-200">
                    Queries CampusCore&apos;s live H2 tables via Spring JdbcTemplate to inspect live row counts.
                  </p>
                </div>
                <button
                  onClick={handleRunJdbcInspector}
                  disabled={runningErpDemo}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-forest-900 hover:bg-forest-800 text-white text-xs font-semibold rounded-lg"
                >
                  <Play className="w-3.5 h-3.5" />
                  {runningErpDemo ? 'Inspecting...' : 'Inspect Live H2 Schema'}
                </button>
              </div>
              {jdbcSchemaResult && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {jdbcSchemaResult.tables.map((t) => (
                    <div key={t.tableName} className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 text-xs flex justify-between">
                      <span className="font-mono font-semibold">{t.tableName}</span>
                      <span className="font-bold text-emerald-700 dark:text-emerald-400">{t.rowCount}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-slate-950 rounded-xl overflow-hidden border border-slate-800 flex flex-col">
              <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs text-emerald-300">{experiment.fileName} (Editable)</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setEditableCode(experiment.code);
                      setRunResult(null);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-200"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                  <button
                    onClick={copyCode}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-200"
                  >
                    <Copy className="w-3 h-3" /> Copy
                  </button>
                  <button
                    onClick={downloadCode}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-200"
                  >
                    <Download className="w-3 h-3" /> .java
                  </button>
                  <button
                    onClick={handleRunSandbox}
                    disabled={runningSandbox}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-xs font-semibold text-white"
                  >
                    <Play className="w-3.5 h-3.5" />
                    {runningSandbox ? 'Running...' : 'Compile & Run'}
                  </button>
                </div>
              </div>
              <textarea
                value={editableCode}
                onChange={(e) => setEditableCode(e.target.value)}
                spellCheck={false}
                rows={18}
                className="w-full flex-1 p-4 bg-slate-950 text-slate-100 font-mono text-xs leading-relaxed focus:outline-none resize-y"
              />
              <div className="px-4 py-2.5 bg-slate-900 border-t border-slate-800">
                <label className="block text-[11px] font-mono text-slate-400 mb-1">Optional Program Stdin (for Scanner input)</label>
                <input
                  value={stdinInput}
                  onChange={(e) => setStdinInput(e.target.value)}
                  placeholder="Enter stdin lines if program uses Scanner..."
                  className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200 focus:outline-none focus:border-emerald-600"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold">Live Execution Console</h3>
                  {runResult && (
                    <span className={`px-2 py-0.5 rounded text-xs font-mono font-semibold ${runResult.compiled && runResult.exitCode === 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'}`}>
                      {runResult.compiled ? `Exit ${runResult.exitCode}` : 'Compile/Policy Error'} &bull; {runResult.durationMs}ms
                    </span>
                  )}
                </div>
                {runResult ? (
                  <div className="space-y-2">
                    {runResult.stdout && (
                      <pre className="p-3.5 rounded-lg bg-slate-950 text-emerald-300 text-xs font-mono overflow-x-auto max-h-72 whitespace-pre-wrap">
                        {runResult.stdout}
                      </pre>
                    )}
                    {runResult.stderr && (
                      <pre className="p-3.5 rounded-lg bg-red-950 text-red-200 text-xs font-mono overflow-x-auto max-h-56 whitespace-pre-wrap">
                        {runResult.stderr}
                      </pre>
                    )}
                    {!runResult.stdout && !runResult.stderr && (
                      <p className="text-xs text-slate-500">Program exited with no console output.</p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs text-slate-500">Click <b>Compile &amp; Run</b> to execute on Java 27, or review expected output below:</p>
                    <pre className="p-3.5 rounded-lg bg-slate-950 text-emerald-300/80 text-xs font-mono overflow-x-auto max-h-60">
                      {experiment.expectedOutput}
                    </pre>
                  </div>
                )}
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-2.5">
                <h3 className="text-sm font-semibold">Local CLI Commands</h3>
                <pre className="p-3 rounded-lg bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto">
                  {experiment.compileRun}
                </pre>
                <div className="space-y-2 pt-1">
                  {experiment.commonErrors.map((err, idx) => (
                    <div key={idx} className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs">
                      <div className="font-mono font-semibold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" /> {err.error}
                      </div>
                      <div className="mt-1 text-amber-800 dark:text-amber-200">{err.fix}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'theory' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
              <h3 className="text-base font-semibold">Concept Explanation</h3>
              <p className="mt-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{experiment.explanation}</p>
              <h4 className="mt-5 text-sm font-semibold">Why This Concept Is Useful</h4>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{experiment.whyUseful}</p>
              <h4 className="mt-5 text-sm font-semibold">Step-by-Step Working</h4>
              <ol className="mt-2 space-y-1.5 list-decimal list-inside text-sm text-slate-700 dark:text-slate-300">
                {experiment.steps.map((s, idx) => <li key={idx}>{s}</li>)}
              </ol>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
              <h3 className="text-base font-semibold">Real-World &amp; CampusCore ERP Connection</h3>
              <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
                <span className="font-semibold">Real-World Use: </span>{experiment.realWorld}
              </p>
              <div className="mt-3 p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-sm text-emerald-950 dark:text-emerald-200">
                <span className="font-semibold">CampusCore Connection: </span>{experiment.erpConnection}
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 h-fit">
            <h3 className="text-base font-semibold mb-3">Key Java Terminology</h3>
            <div className="space-y-3">
              {experiment.terminology.map((item, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
                  <div className="font-mono text-xs font-bold text-emerald-800 dark:text-emerald-400">{item.term}</div>
                  <div className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{item.def}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'flowchart' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
          <h3 className="text-base font-semibold mb-4">Execution Flowchart</h3>
          <div className="flex flex-col items-center space-y-2 max-w-md mx-auto">
            {experiment.flowchart.map((node, idx) => (
              <React.Fragment key={idx}>
                <div className="w-full px-4 py-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 text-center text-sm font-medium">
                  {node}
                </div>
                {idx < experiment.flowchart.length - 1 && (
                  <div className="text-emerald-700 dark:text-emerald-400 font-bold text-sm">&darr;</div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'code' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-2.5">
          <h3 className="text-base font-semibold">Code Explanation (Block by Block)</h3>
          {experiment.codeBlocks.map((b, idx) => {
            const open = Boolean(expandedBlocks[idx]);
            return (
              <div key={idx} className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                <button
                  type="button"
                  onClick={() => setExpandedBlocks((p) => ({ ...p, [idx]: !p[idx] }))}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between text-left text-sm font-medium"
                >
                  <span>{b.title}</span>
                  {open ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                </button>
                {open && <div className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300">{b.detail}</div>}
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'viva' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h3 className="text-base font-semibold">Viva Questions &amp; Answers</h3>
            {experiment.viva.map((v, idx) => (
              <div key={idx} className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <div className="text-sm font-semibold">Q{idx + 1}. {v.q}</div>
                <div className="mt-1 text-sm text-slate-700 dark:text-slate-300">{v.a}</div>
              </div>
            ))}
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">Interactive Self-Test Quiz</h3>
              {quizSubmitted && (
                <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-bold">
                  Score: {quizScore} / {quizzes.length}
                </span>
              )}
            </div>
            {quizzes.map((q, qIdx) => (
              <div key={qIdx} className="space-y-2 p-3.5 rounded-lg border border-slate-200 dark:border-slate-800">
                <div className="text-sm font-medium">{qIdx + 1}. {q.q}</div>
                <div className="space-y-1.5">
                  {q.options.map((opt, oIdx) => {
                    const chosen = quizAnswers[qIdx] === oIdx;
                    const isCorrect = q.answer === oIdx;
                    let cls = 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800';
                    if (quizSubmitted) {
                      if (isCorrect) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200';
                      else if (chosen && !isCorrect) cls = 'border-red-500 bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300';
                    } else if (chosen) {
                      cls = 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/40';
                    }
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        disabled={quizSubmitted}
                        onClick={() => setQuizAnswers((p) => ({ ...p, [qIdx]: oIdx }))}
                        className={`w-full text-left px-3 py-2 rounded-lg border text-xs flex items-center justify-between ${cls}`}
                      >
                        <span>{opt}</span>
                        {quizSubmitted && isCorrect && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                        {quizSubmitted && chosen && !isCorrect && <X className="w-3.5 h-3.5 text-red-600" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            <div className="flex gap-2">
              {!quizSubmitted ? (
                <button
                  onClick={() => setQuizSubmitted(true)}
                  className="px-4 py-2 bg-forest-900 hover:bg-forest-800 text-white text-xs font-semibold rounded-lg"
                >
                  Check Quiz Answers
                </button>
              ) : (
                <button
                  onClick={() => {
                    setQuizAnswers({});
                    setQuizSubmitted(false);
                  }}
                  className="px-4 py-2 border border-slate-300 dark:border-slate-700 text-xs font-semibold rounded-lg"
                >
                  Retake Quiz
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
