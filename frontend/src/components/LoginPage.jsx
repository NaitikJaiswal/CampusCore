import React, { useState } from 'react';
import {
  GraduationCap,
  Lock,
  User,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Server,
  Terminal,
  Smartphone,
  CheckCircle2,
} from 'lucide-react';
import {
  loginApi,
  setAuthSession,
  getApiBaseUrl,
  setApiBaseUrl,
  getConnectionMode,
  setConnectionMode,
  testServerConnection,
} from '../api/client';

const DEMO_ACCOUNTS = [
  { label: 'Student', username: 'student1', password: 'student123', desc: 'Aarav Sharma (1BG25CS001)' },
  { label: 'Faculty', username: 'faculty1', password: 'faculty123', desc: 'Prof. Ananya Deshmukh' },
  { label: 'Admin', username: 'admin', password: 'admin123', desc: 'Dr. Rajesh Kulkarni' },
];

export default function LoginPage({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState(() => getConnectionMode());
  const [apiBaseInput, setApiBaseInput] = useState(() => getApiBaseUrl());
  const [connStatus, setConnStatus] = useState(null);
  const [testingConn, setTestingConn] = useState(false);

  function switchMode(nextMode) {
    setMode(nextMode);
    setConnectionMode(nextMode);
    setError('');
    setConnStatus(null);
  }

  async function handleSaveAndTest() {
    const normalized = setApiBaseUrl(apiBaseInput);
    setApiBaseInput(normalized);
    setTestingConn(true);
    setConnStatus(null);
    try {
      const info = await testServerConnection(normalized);
      setConnStatus({ ok: true, msg: `Connected to ${info.application || 'CampusCore'} (Java ${info.javaVersion || '27'})` });
    } catch (err) {
      setConnStatus({ ok: false, msg: err.message });
    } finally {
      setTestingConn(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'live' && apiBaseInput.trim()) {
        setApiBaseUrl(apiBaseInput);
      }
      const data = await loginApi(username, password);
      setAuthSession(data);
      onLoginSuccess(data);
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(account) {
    setUsername(account.username);
    setPassword(account.password);
    setError('');
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex flex-col lg:flex-row">
      <div className="bg-forest-900 text-white lg:w-5/12 p-8 lg:p-12 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center shadow-lg">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">CampusCore</h1>
              <p className="text-xs text-emerald-200">Next-Gen College ERP &amp; Interactive Java 27 Lab</p>
            </div>
          </div>

          <div className="mt-12 lg:mt-20">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-forest-800 text-emerald-200 text-xs font-medium border border-forest-700">
              <ShieldCheck className="w-3.5 h-3.5" />
              Spring Boot 4.2 &bull; Java 27 &bull; 1BAIL306
            </span>
            <h2 className="mt-4 text-3xl lg:text-4xl font-bold leading-tight">
              Smart Campus Operations &amp; Live Java Sandbox
            </h2>
            <p className="mt-4 text-sm text-emerald-100/80 leading-relaxed max-w-md">
              Track attendance with 75% bunk/recovery intelligence, compute credit-weighted SGPA with What-If simulations, manage OD/medical leaves, share study resources, and compile real Java 27 code directly in your browser.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3 max-w-md text-xs">
              <div className="p-3 rounded-lg bg-forest-800/70 border border-forest-700/80">
                <div className="font-semibold text-emerald-300 flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5" /> Live Java Runner
                </div>
                <div className="mt-1 text-emerald-100/75">Compile &amp; run Java 27 in-browser</div>
              </div>
              <div className="p-3 rounded-lg bg-forest-800/70 border border-forest-700/80">
                <div className="font-semibold text-emerald-300">Mobile Ready</div>
                <div className="mt-1 text-emerald-100/75">Works standalone or with PC server</div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-forest-800 text-xs text-emerald-200/70 flex flex-wrap gap-x-6 gap-y-2">
          <span>Spring Boot 4.2 &bull; Java 27</span>
          <span>H2 Persistent Storage</span>
          <span>Persistent JWT Revocation</span>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8">
          <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Sign in to CampusCore</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Tap a demo role below or enter your credentials.
          </p>

          {/* Connection Mode Switcher */}
          <div className="mt-4 grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => switchMode('standalone')}
              className={`inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-xs font-semibold transition-colors ${
                mode === 'standalone'
                  ? 'bg-white dark:bg-slate-900 text-forest-900 dark:text-emerald-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              Standalone Mobile
            </button>
            <button
              type="button"
              onClick={() => switchMode('live')}
              className={`inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-xs font-semibold transition-colors ${
                mode === 'live'
                  ? 'bg-white dark:bg-slate-900 text-forest-900 dark:text-emerald-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Server className="w-3.5 h-3.5" />
              Live Server
            </button>
          </div>

          {mode === 'standalone' && (
            <div className="mt-3 p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200">
              Standalone mode runs completely offline inside your phone with persistent local storage — no PC server needed.
            </div>
          )}

          {mode === 'live' && (
            <div className="mt-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="text-[11px] font-medium text-slate-500">
                Backend Server URL (leave blank on desktop browser; on phone enter e.g. <code className="font-mono">http://192.168.1.188:8080</code>)
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={apiBaseInput}
                  onChange={(e) => {
                    setApiBaseInput(e.target.value);
                    setConnStatus(null);
                  }}
                  placeholder="http://192.168.1.188:8080"
                  className="flex-1 px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg"
                />
                <button
                  type="button"
                  onClick={handleSaveAndTest}
                  disabled={testingConn}
                  className="px-3 py-1.5 bg-forest-900 text-white text-xs font-medium rounded-lg hover:bg-forest-800 whitespace-nowrap"
                >
                  {testingConn ? 'Testing...' : 'Save & Test'}
                </button>
              </div>
              {connStatus && (
                <div className={`text-xs flex items-start gap-1.5 ${connStatus.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                  {connStatus.ok ? <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0" /> : <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />}
                  <span>{connStatus.msg}</span>
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="mt-4 p-3 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 flex items-start gap-2.5 text-sm text-red-700 dark:text-red-300">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Username
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. student1, faculty1, admin"
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-forest-900 hover:bg-forest-800 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2.5">
              Demo Role Accounts
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.username}
                  type="button"
                  onClick={() => fillDemo(acc)}
                  title={acc.desc}
                  className="px-3 py-2 text-left rounded-lg border border-slate-200 dark:border-slate-700 hover:border-emerald-600 hover:bg-emerald-50/50 dark:hover:bg-slate-800 transition-colors"
                >
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">{acc.label}</div>
                  <div className="text-[11px] text-slate-500 truncate">{acc.username}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
