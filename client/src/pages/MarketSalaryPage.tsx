import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { apiRequest } from '../lib/api';
import { LoadingSpinner, StatCard } from '../components/ui/BadgesAndCards';

const CITIES = ['all', 'Bengaluru', 'Hyderabad', 'Chennai', 'Pune', 'Mumbai', 'Delhi NCR', 'Gurugram', 'Noida', 'Coimbatore', 'Kochi'];
const EXP_LEVELS = ['all', 'fresher', '0-1', '1-3', '3-5', 'experienced'];

export const MarketSalaryPage: React.FC = () => {
  const [city, setCity] = useState('all');
  const [exp, setExp] = useState('all');
  const [market, setMarket] = useState<{
    metadata: { totalListingsAnalyzed: number; source: string; lastUpdated: string; note: string };
    domainDemand: { domain: string; openings: number }[];
    topSkills: { skill: string; count: number }[];
    salaryByRole: { role: string; city: string; minLPA: number; medianLPA: number; maxLPA: number }[];
  } | null>(null);
  const [salaryEst, setSalaryEst] = useState<{
    roleTitle: string;
    city: string;
    salaryEstimate: { estimatedAnnualCTC: string; fixedRangeLPA: string; variableBonusLPA: string; source: string; confidenceLevel: string };
    readiness: { overallPreparationScore: number; technicalReadiness: number; aptitudeReadiness: number; codingReadiness: number; interviewReadiness: number; resumeReadiness: number; disclaimer: string };
    explainableFactors: string[];
  } | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [mRes, sRes] = await Promise.all([
        apiRequest<typeof market>(`/analytics/market?location=${encodeURIComponent(city)}&experienceLevel=${encodeURIComponent(exp)}`),
        apiRequest<typeof salaryEst>(`/analytics/salary-estimate?city=${encodeURIComponent(city === 'all' ? 'Bengaluru' : city)}`),
      ]);
      setMarket(mRes.data);
      setSalaryEst(sRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city, exp]);

  if (loading && !market) return <LoadingSpinner label="Loading Indian IT Job Market & Salary Intelligence..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Indian Job Market & Salary Intelligence</h1>
          <p className="mt-1 text-xs text-slate-500">
            {market?.metadata.source} • {market?.metadata.note}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] px-3 py-2 text-xs"
          >
            {CITIES.map((c) => <option key={c} value={c}>{c === 'all' ? 'All Indian Cities' : c}</option>)}
          </select>
          <select
            value={exp}
            onChange={(e) => setExp(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] px-3 py-2 text-xs"
          >
            {EXP_LEVELS.map((e) => <option key={e} value={e}>{e === 'all' ? 'All Experience' : e}</option>)}
          </select>
        </div>
      </div>

      {salaryEst && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <StatCard
            label={`Est. Annual CTC (${salaryEst.city})`}
            value={salaryEst.salaryEstimate.estimatedAnnualCTC}
            sublabel={`Fixed: ${salaryEst.salaryEstimate.fixedRangeLPA} • Bonus: ${salaryEst.salaryEstimate.variableBonusLPA}`}
            accent="indigo"
          />
          <StatCard
            label="Placement Readiness Score"
            value={`${salaryEst.readiness.overallPreparationScore}%`}
            sublabel="Not a hiring probability or guarantee"
            accent="cyan"
          />
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 text-xs space-y-1.5">
            <p className="font-semibold text-slate-500 uppercase tracking-wider text-[11px]">Explainable Factors</p>
            {salaryEst.explainableFactors.map((f) => <p key={f}>• {f}</p>)}
            <p className="pt-1 text-[11px] text-amber-500">{salaryEst.readiness.disclaimer}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
          <h2 className="font-display text-base font-bold">Most Requested Technical Skills</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={market?.topSkills || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                <XAxis dataKey="skill" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip />
                <Bar dataKey="count" fill="#6366F1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
          <h2 className="font-display text-base font-bold">Median Salary Benchmarks (LPA)</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={market?.salaryByRole || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                <XAxis dataKey="role" stroke="#94A3B8" fontSize={10} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip />
                <Bar dataKey="medianLPA" fill="#06B6D4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
