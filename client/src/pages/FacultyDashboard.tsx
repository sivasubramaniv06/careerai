import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { apiRequest } from '../lib/api';
import { LoadingSpinner, StatCard } from '../components/ui/BadgesAndCards';

interface FacultyOverview {
  totalStudents: number;
  totalAssessments: number;
  batchMetrics?: { aptitudeAvg: number; codingPassRate: number; interviewAvg: number };
  weakTopics?: { topic: string; count: number }[];
  departmentPerformance: { department: string; students: number; avgReadiness: number }[];
  students: { id: string; fullName: string; email: string; college: string; department: string; readinessScore: number; selectedRoleSlug: string }[];
}

export const FacultyDashboard: React.FC = () => {
  const [data, setData] = useState<FacultyOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<FacultyOverview>('/faculty/overview')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading Faculty Placement Cell Console..." />;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-[#10172A] to-[#1E293B] p-6 text-white">
        <h1 className="font-display text-2xl font-bold">Faculty & Placement Cell Dashboard</h1>
        <p className="mt-1 text-xs text-slate-300">Monitor batch readiness, weak topics, aptitude, coding, and mock interview performance.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Registered Students" value={data?.totalStudents ?? 0} accent="indigo" />
        <StatCard label="Batch Aptitude Avg" value={`${data?.batchMetrics?.aptitudeAvg ?? 0}%`} sublabel={`${data?.totalAssessments ?? 0} attempts`} accent="cyan" />
        <StatCard label="Coding Pass Rate" value={`${data?.batchMetrics?.codingPassRate ?? 0}%`} accent="emerald" />
        <StatCard label="Mock Interview Avg" value={`${data?.batchMetrics?.interviewAvg ?? 0}%`} accent="amber" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
          <h2 className="font-display text-base font-bold">Department-Wise Average Readiness (%)</h2>
          <div className="mt-4 h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.departmentPerformance || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                <XAxis dataKey="department" stroke="#94A3B8" fontSize={11} />
                <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={11} />
                <Tooltip />
                <Bar dataKey="avgReadiness" fill="#6366F1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
          <h2 className="font-display text-base font-bold mb-3">Batch Weak-Topic Analysis</h2>
          {data?.weakTopics && data.weakTopics.length > 0 ? (
            <div className="space-y-2.5 text-xs">
              {data.weakTopics.map((w) => (
                <div key={w.topic} className="flex items-center justify-between rounded-lg bg-rose-500/10 border border-rose-500/20 p-3">
                  <span className="font-semibold text-rose-500">{w.topic}</span>
                  <span className="font-bold">{w.count} low scores</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">No weak-topic alerts yet across student attempts.</p>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 overflow-x-auto">
        <h2 className="font-display text-base font-bold mb-3">Student Readiness Roster</h2>
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
              <th className="py-2 pr-4">Name</th>
              <th className="py-2 pr-4">Email</th>
              <th className="py-2 pr-4">Department</th>
              <th className="py-2 pr-4">Target Role</th>
              <th className="py-2">Readiness</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {(data?.students || []).map((s) => (
              <tr key={s.id}>
                <td className="py-2.5 pr-4 font-semibold">{s.fullName}</td>
                <td className="py-2.5 pr-4 text-slate-500">{s.email}</td>
                <td className="py-2.5 pr-4">{s.department}</td>
                <td className="py-2.5 pr-4">{s.selectedRoleSlug}</td>
                <td className="py-2.5 font-bold text-[#6366F1]">{s.readinessScore}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
