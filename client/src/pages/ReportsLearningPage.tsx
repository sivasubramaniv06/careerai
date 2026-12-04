import React, { useEffect, useState } from 'react';
import { BookOpen, Download, Sparkles } from 'lucide-react';
import { apiRequest, downloadPdf } from '../lib/api';
import { LoadingSpinner } from '../components/ui/BadgesAndCards';

interface ReportDoc {
  _id: string;
  generatedAt: string;
  scores: {
    aptitude: number;
    programming: number;
    technicalInterview: number;
    groupDiscussion: number;
    hrInterview: number;
    resume: number;
    overallReadiness: number;
  };
  detectedWeaknesses: string[];
  repeatedMistakes: string[];
  recommendations: string[];
  summary: string;
}

interface RoadmapDoc {
  _id: string;
  roleSlug: string;
  planDurationDays: number;
  milestones: { week: number; title: string; topics: string[]; tasks: { title: string; completed: boolean }[] }[];
}

export const ReportsLearningPage: React.FC = () => {
  const [reports, setReports] = useState<ReportDoc[]>([]);
  const [roadmap, setRoadmap] = useState<RoadmapDoc | null>(null);
  const [planDays, setPlanDays] = useState<30 | 60 | 90>(60);
  const [generating, setGenerating] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [repRes, learnRes] = await Promise.all([
        apiRequest<ReportDoc[]>('/reports'),
        apiRequest<{ roadmap: RoadmapDoc | null }>('/tracker/learning'),
      ]);
      setReports(repRes.data);
      setRoadmap(learnRes.data.roadmap);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const generateReport = async () => {
    setGenerating(true);
    try {
      await apiRequest('/reports/generate', { method: 'POST' });
      await loadData();
    } finally {
      setGenerating(false);
    }
  };

  const generateRoadmap = async () => {
    const res = await apiRequest<RoadmapDoc>('/tracker/learning/roadmap', {
      method: 'POST',
      body: JSON.stringify({ planDurationDays: planDays }),
    });
    setRoadmap(res.data);
  };

  if (loading) return <LoadingSpinner label="Loading Performance Reports & Learning Centre..." />;

  const latest = reports[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">AI Mistake Detection & Learning Centre</h1>
          <p className="mt-1 text-sm text-slate-500">
            Centralized diagnostics across aptitude, coding, interviews, GD, and resume—plus your 30/60/90-day roadmap.
          </p>
        </div>
        <button
          onClick={generateReport}
          disabled={generating}
          className="inline-flex items-center gap-2 rounded-lg bg-[#6366F1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4F46E5]"
        >
          <Sparkles className="h-4 w-4" /> {generating ? 'Generating...' : 'Generate New Performance Report'}
        </button>
      </div>

      {latest && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <h2 className="font-display text-lg font-bold">Latest Student Performance Report</h2>
              <p className="text-xs text-slate-500">{latest.summary}</p>
            </div>
            <button
              onClick={() => downloadPdf(`/reports/${latest._id}/pdf`, `CAREERAI-Report-${latest._id}.pdf`)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold hover:border-[#6366F1]"
            >
              <Download className="h-4 w-4 text-[#06B6D4]" /> Download PDF
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7 text-center text-xs">
            {[
              ['Overall', latest.scores.overallReadiness],
              ['Aptitude', latest.scores.aptitude],
              ['Coding', latest.scores.programming],
              ['Tech Interview', latest.scores.technicalInterview],
              ['GD', latest.scores.groupDiscussion],
              ['HR', latest.scores.hrInterview],
              ['Resume', latest.scores.resume],
            ].map(([label, val]) => (
              <div key={String(label)} className="rounded-lg bg-slate-50 dark:bg-[#0B1120] p-3">
                <p className="text-slate-500">{label}</p>
                <p className="mt-1 font-display text-lg font-bold text-[#6366F1]">{val}%</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
            <div className="rounded-lg bg-rose-500/5 border border-rose-500/20 p-4">
              <h3 className="font-bold text-rose-500">Detected Weaknesses</h3>
              <ul className="mt-2 space-y-1">
                {latest.detectedWeaknesses.map((w, i) => <li key={i}>• {w}</li>)}
              </ul>
            </div>
            <div className="rounded-lg bg-emerald-500/5 border border-emerald-500/20 p-4">
              <h3 className="font-bold text-emerald-500">Personalized Recommendations</h3>
              <ul className="mt-2 space-y-1">
                {latest.recommendations.map((r, i) => <li key={i}>✓ {r}</li>)}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* 30/60/90 Day Roadmap */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-base font-bold flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#06B6D4]" /> Personalized Placement Roadmap
          </h2>
          <div className="flex items-center gap-2">
            {([30, 60, 90] as const).map((d) => (
              <button
                key={d}
                onClick={() => setPlanDays(d)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                  planDays === d ? 'bg-[#6366F1] text-white' : 'border border-slate-200 dark:border-slate-700'
                }`}
              >
                {d}-Day Plan
              </button>
            ))}
            <button onClick={generateRoadmap} className="rounded-lg bg-[#06B6D4] px-3.5 py-1.5 text-xs font-semibold text-white">
              Generate Roadmap
            </button>
          </div>
        </div>

        {roadmap ? (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {roadmap.milestones.map((m) => (
              <div key={m.week} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1120] p-4 text-xs space-y-2">
                <p className="font-bold text-[#6366F1]">Week {m.week}: {m.title}</p>
                <p className="text-slate-500">Topics: {m.topics.join(', ')}</p>
                <ul className="space-y-1">
                  {m.tasks.map((t, i) => <li key={i}>• {t.title}</li>)}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500">Select 30, 60, or 90 days and click Generate Roadmap.</p>
        )}
      </div>
    </div>
  );
};
