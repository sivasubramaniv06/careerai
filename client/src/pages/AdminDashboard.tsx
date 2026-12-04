import React, { useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';
import { LoadingSpinner, StatCard } from '../components/ui/BadgesAndCards';

interface AdminAnalytics {
  counts: {
    users: number;
    students: number;
    faculty: number;
    companies: number;
    roles: number;
    questions: number;
    assessmentAttempts: number;
  };
  aiProvider: { providerName: string; isDemoMode: boolean; label: string };
  recentAuditLogs: { _id: string; action: string; resource: string; createdAt: string }[];
}

export const AdminDashboard: React.FC = () => {
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [users, setUsers] = useState<{ _id: string; fullName: string; email: string; role: string; isActive: boolean }[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  // Quick-add Question form
  const [qPrompt, setQPrompt] = useState('');
  const [qTopic, setQTopic] = useState('Percentages');
  const [qOptA, setQOptA] = useState('');
  const [qOptB, setQOptB] = useState('');
  const [qExp, setQExp] = useState('');

  const loadAll = async () => {
    try {
      const [aRes, uRes] = await Promise.all([
        apiRequest<AdminAnalytics>('/admin/analytics'),
        apiRequest<typeof users>('/admin/users'),
      ]);
      setAnalytics(aRes.data);
      setUsers(uRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const switchProvider = async (provider: 'demo' | 'gemini' | 'openai' | 'groq') => {
    await apiRequest('/admin/ai-provider', {
      method: 'POST',
      body: JSON.stringify({ provider }),
    });
    await loadAll();
  };

  const toggleUserActive = async (id: string, isActive: boolean) => {
    await apiRequest(`/admin/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive: !isActive }),
    });
    await loadAll();
  };

  const addQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qPrompt || !qOptA || !qOptB) return;
    await apiRequest('/admin/questions', {
      method: 'POST',
      body: JSON.stringify({
        type: 'aptitude',
        category: 'Quantitative Aptitude',
        topic: qTopic,
        difficulty: 'medium',
        prompt: qPrompt,
        options: [qOptA, qOptB],
        correctOptionIndex: 0,
        explanation: qExp || 'Verified by Admin.',
      }),
    });
    setQPrompt('');
    setQOptA('');
    setQOptB('');
    setQExp('');
    setNotice('Question added to MongoDB Question Bank.');
    setTimeout(() => setNotice(''), 3000);
    await loadAll();
  };

  if (loading) return <LoadingSpinner label="Loading Admin Control Center..." />;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-[#10172A] to-[#1E293B] p-6 text-white">
        <h1 className="font-display text-2xl font-bold">Platform Admin Console</h1>
        <p className="mt-1 text-xs text-slate-300">Manage users, AI providers, question bank, companies, roles, and security audit logs.</p>
      </div>

      {notice && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-500">{notice}</div>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Total Users" value={analytics?.counts.users ?? 0} sublabel={`${analytics?.counts.students ?? 0} students • ${analytics?.counts.faculty ?? 0} faculty`} accent="indigo" />
        <StatCard label="Companies" value={analytics?.counts.companies ?? 0} accent="cyan" />
        <StatCard label="Job Roles" value={analytics?.counts.roles ?? 0} accent="emerald" />
        <StatCard label="Questions" value={analytics?.counts.questions ?? 0} sublabel={`${analytics?.counts.assessmentAttempts ?? 0} attempts`} accent="amber" />
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold">AI Provider Abstraction Layer</h2>
            <p className="text-xs text-slate-500">Active: {analytics?.aiProvider.label}</p>
          </div>
          <div className="flex gap-2">
            {(['demo', 'gemini', 'openai', 'groq'] as const).map((p) => (
              <button
                key={p}
                onClick={() => switchProvider(p)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase ${
                  analytics?.aiProvider.providerName === p ? 'bg-[#6366F1] text-white' : 'border border-slate-300 dark:border-slate-700'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Add Question Form */}
      <form onSubmit={addQuestion} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-3">
        <h2 className="font-display text-base font-bold">Add Question to Question Bank</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input value={qTopic} onChange={(e) => setQTopic(e.target.value)} placeholder="Topic (e.g. Percentages)" className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3 py-2 text-xs" />
          <input value={qPrompt} onChange={(e) => setQPrompt(e.target.value)} placeholder="Question prompt..." className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3 py-2 text-xs" />
          <input value={qOptA} onChange={(e) => setQOptA(e.target.value)} placeholder="Option A (Correct)" className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3 py-2 text-xs" />
          <input value={qOptB} onChange={(e) => setQOptB(e.target.value)} placeholder="Option B" className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3 py-2 text-xs" />
        </div>
        <input value={qExp} onChange={(e) => setQExp(e.target.value)} placeholder="Explanation..." className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3 py-2 text-xs" />
        <button type="submit" className="rounded-lg bg-[#6366F1] px-4 py-2 text-xs font-semibold text-white">Save Question</button>
      </form>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 overflow-x-auto">
          <h2 className="font-display text-base font-bold mb-3">User Management</h2>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2 pr-3">Name</th>
                <th className="py-2 pr-3">Email</th>
                <th className="py-2 pr-3">Role</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="py-2 pr-3 font-semibold">{u.fullName}</td>
                  <td className="py-2 pr-3 text-slate-500">{u.email}</td>
                  <td className="py-2 pr-3 uppercase">{u.role}</td>
                  <td className="py-2">
                    <button
                      onClick={() => toggleUserActive(u._id, u.isActive)}
                      className={`rounded px-2 py-1 text-[11px] font-semibold ${
                        u.isActive ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Suspended'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
          <h2 className="font-display text-base font-bold mb-3">Recent Security Audit Logs</h2>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {(analytics?.recentAuditLogs || []).map((l) => (
              <div key={l._id} className="rounded-lg bg-slate-50 dark:bg-[#0B1120] p-2.5 text-xs">
                <p className="font-semibold text-[#6366F1]">{l.action} • {l.resource}</p>
                <p className="text-[11px] text-slate-500">{new Date(l.createdAt).toLocaleString('en-IN')}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
