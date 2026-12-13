import React from 'react';
import { Users, UserCheck, BookOpen, Building2, CalendarCheck, Megaphone } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function AdminDashboard({ data }) {
  const { profile, stats, departmentStats, academicAnalytics, announcements } = data;

  return (
    <div className="space-y-6">
      <div className="bg-forest-900 text-white rounded-xl p-5 sm:p-6">
        <div className="text-xs font-medium text-emerald-300 uppercase tracking-wider">Institutional Administration</div>
        <h2 className="mt-1 text-xl sm:text-2xl font-bold">{profile.fullName}</h2>
        <p className="mt-1 text-sm text-emerald-100/80">
          CampusCore Central ERP &bull; Overall Attendance: <span className="font-semibold text-white">{stats.overallAttendance}%</span> &bull; Pending Leaves: <span className="font-semibold text-white">{stats.pendingLeaveRequests}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Total Students</p>
            <p className="mt-2 text-2xl font-bold">{stats.totalStudents}</p>
            <p className="mt-1 text-xs text-slate-500">Enrolled across departments</p>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Total Faculty</p>
            <p className="mt-2 text-2xl font-bold">{stats.totalFaculty}</p>
            <p className="mt-1 text-xs text-slate-500">Active teaching staff</p>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Active Subjects</p>
            <p className="mt-2 text-2xl font-bold">{stats.totalSubjects}</p>
            <p className="mt-1 text-xs text-slate-500">{stats.totalDepartments} Departments</p>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
            <BookOpen className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Overall Attendance</p>
            <p className="mt-2 text-2xl font-bold">{stats.overallAttendance}%</p>
            <p className="mt-1 text-xs text-slate-500">Institution average</p>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
            <CalendarCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
          <h3 className="text-base font-semibold">Academic Performance Analytics</h3>
          <p className="text-xs text-slate-500 mb-4">Average marks per subject across all students</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={academicAnalytics} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="subjectCode" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="averageMarks" name="Avg Marks" fill="#064e3b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Building2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <h3 className="text-base font-semibold">Department Statistics</h3>
          </div>
          <div className="space-y-3">
            {departmentStats.map((dept) => (
              <div key={dept.code} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">{dept.code}</div>
                  <div className="text-sm font-medium">{dept.name}</div>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold">
                  {dept.students} Students
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
        <div className="flex items-center gap-2 mb-4">
          <Megaphone className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          <h3 className="text-base font-semibold">Recent Institutional Announcements</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {announcements.map((an) => (
            <div key={an.id} className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/50">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">{an.category}</span>
                {an.important && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300">
                    IMPORTANT
                  </span>
                )}
              </div>
              <div className="mt-1.5 text-sm font-semibold">{an.title}</div>
              <div className="mt-1 text-xs text-slate-500">By {an.authorName}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
