import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  ClipboardCheck,
  Code2,
  Compass,
  FileText,
  Flame,
  MessageSquare,
  TrendingUp,
  Video,
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner, StatCard } from '../components/ui/BadgesAndCards';

interface StudentOverviewData {
  profile: {
    college: string;
    department: string;
    selectedRoleSlug?: string;
    technicalSkills: string[];
    readinessScore: number;
    streakDays: number;
    totalLearningHours: number;
    initialAssessmentCompleted: boolean;
  };
  stats: {
    assessmentsCompleted: number;
    codingSolved: number;
    codingTotal: number;
    interviewsCompleted: number;
    aptitudeScore: number;
    codingScore: number;
    communicationScore: number;
    interviewScore: number;
    resumeScore: number;
  };
  weakSkills: string[];
  recentAttempts: { _id: string; title: string; type: string; percentage: number; completedAt: string }[];
  recentCodingSubmissions: { _id: string; language: string; status: string; passedCases: number; totalCases: number; problemId?: { title: string } }[];
  recentInterviews: { _id: string; type: string; roleSlug: string; evaluation?: { overallScore: number }; startedAt: string }[];
}

interface RecommendationsData {
  roleRecommendations: { slug: string; title: string; matchPercentage: number; missingSkills: string[] }[];
  companyRecommendations: { slug: string; name: string; tier: string; matchScore: number }[];
}

export const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<StudentOverviewData | null>(null);
  const [recs, setRecs] = useState<RecommendationsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiRequest<StudentOverviewData>('/profile/student'),
      apiRequest<RecommendationsData>('/analytics/recommendations'),
    ])
      .then(([profRes, recRes]) => {
        setData(profRes.data);
        setRecs(recRes.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading your placement intelligence..." />;

  const profile = data?.profile;
  const stats = data?.stats;
  const chartData = (data?.recentAttempts || [])
    .slice()
    .reverse()
    .map((a, idx) => ({
      name: `Test ${idx + 1}`,
      score: a.percentage,
    }));

  const nextActivity = !profile?.initialAssessmentCompleted
    ? { label: 'Complete Initial Skill Assessment', to: '/dashboard/assessments' }
    : (stats?.resumeScore || 0) === 0
      ? { label: 'Upload & Analyze Your Resume', to: '/dashboard/resumes' }
      : (stats?.codingSolved || 0) < 2
        ? { label: 'Solve DSA Problems in Coding Arena', to: '/dashboard/coding' }
        : { label: 'Practice AI Video Interview', to: '/dashboard/interviews' };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#10172A] via-[#1E293B] to-[#312E81] p-6 text-white shadow-elevated">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#22D3EE]">
              CAREERAI Student Intelligence • Real MongoDB Metrics
            </span>
            <h1 className="mt-2 font-display text-2xl font-bold">Welcome back, {user?.fullName}</h1>
            <p className="mt-1 text-xs text-slate-300">
              Target Role: <span className="font-semibold text-white">{profile?.selectedRoleSlug || 'Not selected yet'}</span>
              {profile?.college ? ` • ${profile.college}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              to={nextActivity.to}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:opacity-95"
            >
              Recommended: {nextActivity.label} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              to="/dashboard/interviews"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/15"
            >
              <Video className="h-3.5 w-3.5 text-[#22D3EE]" /> Live AI Interview
            </Link>
          </div>
        </div>
      </div>

      {/* Primary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Placement Readiness"
          value={`${profile?.readinessScore ?? 0}%`}
          sublabel="Overall preparation score"
          icon={<TrendingUp className="h-5 w-5" />}
          accent="indigo"
        />
        <StatCard
          label="Coding Solved"
          value={`${stats?.codingSolved ?? 0} / ${stats?.codingTotal ?? 0}`}
          sublabel={`${stats?.codingScore ?? 0}% acceptance rate`}
          icon={<Code2 className="h-5 w-5" />}
          accent="emerald"
        />
        <StatCard
          label="Interviews Completed"
          value={stats?.interviewsCompleted ?? 0}
          sublabel={`Avg score: ${stats?.interviewScore ?? 0}%`}
          icon={<Award className="h-5 w-5" />}
          accent="cyan"
        />
        <StatCard
          label="Learning Streak"
          value={`${profile?.streakDays ?? 0} days`}
          sublabel={`${profile?.totalLearningHours ?? 0} hrs logged`}
          icon={<Flame className="h-5 w-5" />}
          accent="amber"
        />
      </div>

      {/* Module Breakdown Bar Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: 'Aptitude', val: stats?.aptitudeScore ?? 0, color: 'bg-[#6366F1]', to: '/dashboard/assessments', icon: <ClipboardCheck className="h-3.5 w-3.5 text-[#6366F1]" /> },
          { label: 'Coding', val: stats?.codingScore ?? 0, color: 'bg-[#10B981]', to: '/dashboard/coding', icon: <Code2 className="h-3.5 w-3.5 text-[#10B981]" /> },
          { label: 'Communication', val: stats?.communicationScore ?? 0, color: 'bg-[#06B6D4]', to: '/dashboard/interviews', icon: <MessageSquare className="h-3.5 w-3.5 text-[#06B6D4]" /> },
          { label: 'Interview', val: stats?.interviewScore ?? 0, color: 'bg-[#8B5CF6]', to: '/dashboard/interviews', icon: <Video className="h-3.5 w-3.5 text-[#8B5CF6]" /> },
          { label: 'Resume ATS', val: stats?.resumeScore ?? 0, color: 'bg-[#EC4899]', to: '/dashboard/resumes', icon: <FileText className="h-3.5 w-3.5 text-[#EC4899]" /> },
        ].map((m) => (
          <Link
            key={m.label}
            to={m.to}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 hover:border-[#6366F1] transition-all"
          >
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="flex items-center gap-1.5">{m.icon} {m.label}</span>
              <span>{m.val}%</span>
            </div>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div className={`h-full ${m.color}`} style={{ width: `${m.val}%` }} />
            </div>
          </Link>
        ))}
      </div>

      {/* Charts + Recommendations */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">Assessment Performance Trend</h2>
            <Link to="/dashboard/assessments" className="text-xs font-medium text-[#6366F1] hover:underline">
              Practice More
            </Link>
          </div>
          <div className="mt-4 h-60">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={12} />
                  <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={12} />
                  <Tooltip />
                  <Area type="monotone" dataKey="score" stroke="#6366F1" fill="#6366F1" fillOpacity={0.22} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-center text-sm text-slate-500">
                <p>No assessment attempts recorded yet.</p>
                <Link to="/dashboard/assessments" className="mt-2 text-xs font-semibold text-[#6366F1] hover:underline">
                  Complete your first assessment →
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">Weak Areas & Role Fit</h2>
            <Compass className="h-4 w-4 text-[#6366F1]" />
          </div>
          {data?.weakSkills && data.weakSkills.length > 0 && (
            <div className="rounded-lg bg-rose-500/10 border border-rose-500/20 p-3 text-xs text-rose-500">
              <p className="font-semibold">Detected Weaknesses:</p>
              <p className="mt-1">{data.weakSkills[0]}</p>
            </div>
          )}
          <div className="space-y-2.5">
            {(recs?.roleRecommendations || []).slice(0, 3).map((r) => (
              <Link
                key={r.slug}
                to="/dashboard/careers"
                className="block rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1120] p-3 hover:border-[#6366F1]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">{r.title}</span>
                  <span className="rounded bg-[#6366F1]/10 px-2 py-0.5 text-[11px] font-bold text-[#6366F1]">
                    {r.matchPercentage}% match
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Coding & Interview Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-base font-semibold">Recent Coding Submissions</h2>
            <Link to="/dashboard/coding" className="text-xs text-[#6366F1] hover:underline">Open Arena</Link>
          </div>
          {data?.recentCodingSubmissions && data.recentCodingSubmissions.length > 0 ? (
            <div className="space-y-2 text-xs">
              {data.recentCodingSubmissions.map((c) => (
                <div key={c._id} className="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-[#0B1120] p-3">
                  <span className="font-semibold">{c.problemId?.title || 'Coding Problem'} ({c.language})</span>
                  <span className={`font-bold uppercase ${c.status === 'accepted' ? 'text-emerald-500' : 'text-amber-500'}`}>
                    {c.status} ({c.passedCases}/{c.totalCases})
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">No coding submissions yet. Solve your first problem in the Coding Arena.</p>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-base font-semibold">Recent Interview History</h2>
            <Link to="/dashboard/reports" className="text-xs text-[#6366F1] hover:underline inline-flex items-center gap-1">
              <BookOpen className="h-3.5 w-3.5" /> Full Reports
            </Link>
          </div>
          {data?.recentInterviews && data.recentInterviews.length > 0 ? (
            <div className="space-y-2 text-xs">
              {data.recentInterviews.map((i) => (
                <div key={i._id} className="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-[#0B1120] p-3">
                  <span className="font-semibold capitalize">{i.type.replace(/_/g, ' ')} • {i.roleSlug}</span>
                  <span className="font-bold text-[#06B6D4]">{i.evaluation?.overallScore ?? 0}%</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">No completed interviews yet. Start a session in the Live Interview Studio.</p>
          )}
        </div>
      </div>

      {/* Recommended Companies */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 shadow-card">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-base font-semibold">Company Readiness Matches</h2>
            <p className="text-xs text-slate-500">Based on your recorded skills and documented company skill requirements</p>
          </div>
          <Link to="/dashboard/companies" className="text-xs font-medium text-[#6366F1] hover:underline">
            Explore All 36+ Companies
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {(recs?.companyRecommendations || []).slice(0, 4).map((c) => (
            <Link
              key={c.slug}
              to={`/dashboard/companies?selected=${c.slug}`}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1120] p-3.5 hover:border-[#6366F1] transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">{c.name}</span>
                <span className="text-[11px] font-semibold text-[#06B6D4]">{c.matchScore}%</span>
              </div>
              <p className="mt-1 text-[11px] text-slate-500">{c.tier}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
