import React, { useEffect, useState } from 'react';
import {
  GraduationCap,
  LayoutDashboard,
  CalendarCheck,
  Award,
  Clock,
  BookOpen,
  Megaphone,
  Code2,
  LogOut,
  Users,
  UserCheck,
  UserCircle,
  RefreshCw,
  Sun,
  Moon,
  Search,
  CalendarOff,
  FolderOpen,
  Shield,
} from 'lucide-react';
import CommandPalette from './CommandPalette';
import { getStoredToken } from '../api/client';

export const NAV_BY_ROLE = {
  STUDENT: [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'attendance', label: 'My Attendance', icon: CalendarCheck },
    { id: 'marks', label: 'Marks & SGPA', icon: Award },
    { id: 'timetable', label: 'Timetable', icon: Clock },
    { id: 'assignments', label: 'Assignments', icon: BookOpen },
    { id: 'leaves', label: 'Leave / OD', icon: CalendarOff },
    { id: 'resources', label: 'Study Vault', icon: FolderOpen },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'javalab', label: 'Java Lab Hub', icon: Code2 },
    { id: 'profile', label: 'Profile & Security', icon: UserCircle },
  ],
  FACULTY: [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'attendance', label: 'Manage Attendance', icon: CalendarCheck },
    { id: 'marks', label: 'Manage Marks', icon: Award },
    { id: 'assignments', label: 'Assignments', icon: BookOpen },
    { id: 'leaves', label: 'Leave Approvals', icon: CalendarOff },
    { id: 'resources', label: 'Study Vault', icon: FolderOpen },
    { id: 'timetable', label: 'My Timetable', icon: Clock },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'lab-progress', label: 'Lab Progress', icon: Code2 },
    { id: 'javalab', label: 'Java Sandbox', icon: Code2 },
    { id: 'account', label: 'Account Security', icon: Shield },
  ],
  ADMIN: [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'students', label: 'Students', icon: Users },
    { id: 'faculty', label: 'Faculty', icon: UserCheck },
    { id: 'academics', label: 'Subjects & Depts', icon: BookOpen },
    { id: 'timetable', label: 'Timetable', icon: Clock },
    { id: 'leaves', label: 'Leave Approvals', icon: CalendarOff },
    { id: 'resources', label: 'Study Vault', icon: FolderOpen },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'lab-progress', label: 'Lab Progress', icon: Code2 },
    { id: 'account', label: 'Account Security', icon: Shield },
  ],
};

export default function Layout({
  user,
  activeTab,
  onTabChange,
  onOpenExperiment,
  onLogout,
  onRefresh,
  refreshing,
  theme,
  onToggleTheme,
  children,
}) {
  const navItems = NAV_BY_ROLE[user.role] || NAV_BY_ROLE.STUDENT;
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-forest-950 text-white border-r border-forest-900">
        <div className="h-16 px-5 flex items-center gap-3 border-b border-forest-900">
          <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="text-base font-bold tracking-tight">CampusCore</div>
            <div className="text-[11px] text-emerald-300 font-medium">{user.role} PORTAL</div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-emerald-700/60 text-white border border-emerald-600/50'
                    : 'text-emerald-100/80 hover:bg-forest-900 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-forest-900">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-sm font-medium text-white truncate">{user.fullName}</div>
              <div className="text-xs text-emerald-300/80 truncate">{user.username}</div>
            </div>
            <button
              onClick={onLogout}
              title="Sign Out"
              className="p-2 rounded-lg text-emerald-200 hover:bg-forest-900 hover:text-white transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex-1 md:pl-64 flex flex-col min-w-0 pb-16 md:pb-0">
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <div className="md:hidden w-8 h-8 rounded-lg bg-forest-900 flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100">
                {navItems.find((n) => n.id === activeTab)?.label || 'Dashboard'}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
                Welcome back, {user.fullName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {getStoredToken()?.startsWith('local:') && (
              <span className="hidden md:inline-flex items-center px-2 py-1 rounded-md text-[11px] font-medium bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                Standalone Mode
              </span>
            )}
            <button
              onClick={() => setPaletteOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Quick Jump</span>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-mono">
                Ctrl+K
              </kbd>
            </button>

            <button
              onClick={onToggleTheme}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {onRefresh && (
              <button
                onClick={onRefresh}
                disabled={refreshing}
                title="Refresh data"
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
            )}

            <button
              onClick={onLogout}
              className="md:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 z-30 flex overflow-x-auto py-1.5 px-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`flex-1 min-w-[68px] flex flex-col items-center gap-0.5 px-2 py-1 rounded-md text-[11px] font-medium ${
                active ? 'text-forest-900 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="truncate max-w-[68px]">
                {item.label.replace('My ', '').replace('Manage ', '')}
              </span>
            </button>
          );
        })}
      </nav>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        navItems={navItems}
        onNavigate={onTabChange}
        onOpenExperiment={(num) => {
          onOpenExperiment(num);
          onTabChange('javalab');
        }}
        role={user.role}
      />
    </div>
  );
}
