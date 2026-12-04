import React, { useEffect, useState } from 'react';
import { Check, Compass, GitCompare, Search } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { LoadingSpinner } from '../components/ui/BadgesAndCards';

interface DomainItem {
  slug: string;
  name: string;
  description: string;
}

interface RoleItem {
  slug: string;
  domainSlug: string;
  title: string;
  description: string;
  requiredSkills: string[];
  preferredSkills: string[];
  programmingLanguages: string[];
  interviewTopics: string[];
  recruitmentStages: string[];
  certifications: string[];
  relatedCompanySlugs: string[];
  salaryEstimates: { experienceLevel: string; location: string; minLPA: number; maxLPA: number; medianLPA: number }[];
  roadmap: { level: string; topics: string[]; estimatedWeeks: number }[];
}

export const CareerExplorerPage: React.FC = () => {
  const [domains, setDomains] = useState<DomainItem[]>([]);
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [selectedDomain, setSelectedDomain] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [activeRole, setActiveRole] = useState<RoleItem | null>(null);
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([apiRequest<DomainItem[]>('/careers/domains'), apiRequest<RoleItem[]>('/careers/roles')])
      .then(([dRes, rRes]) => {
        setDomains(dRes.data);
        setRoles(rRes.data);
        if (rRes.data.length > 0) setActiveRole(rRes.data[0]);
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredRoles = roles.filter((r) => {
    const matchDomain = selectedDomain === 'all' || r.domainSlug === selectedDomain;
    const matchSearch =
      !search ||
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.requiredSkills.some((s) => s.toLowerCase().includes(search.toLowerCase()));
    return matchDomain && matchSearch;
  });

  const toggleCompare = (slug: string) => {
    setCompareSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : prev.length < 3 ? [...prev, slug] : prev
    );
  };

  const setAsTargetRole = async (role: RoleItem) => {
    await apiRequest('/profile/student', {
      method: 'PUT',
      body: JSON.stringify({ selectedDomainSlug: role.domainSlug, selectedRoleSlug: role.slug }),
    });
    setSavedNotice(`Target role updated to ${role.title}`);
    setTimeout(() => setSavedNotice(''), 3000);
  };

  if (loading) return <LoadingSpinner label="Loading 12 IT domains and 70+ job roles..." />;

  const comparedRoles = roles.filter((r) => compareSlugs.includes(r.slug));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">India-Focused IT Domains & Career Explorer</h1>
          <p className="mt-1 text-sm text-slate-500">
            Explore {domains.length} IT domains and {roles.length} structured job roles with learning roadmaps & salary benchmarks.
          </p>
        </div>
        {compareSlugs.length >= 2 && (
          <button
            onClick={() => setCompareOpen((p) => !p)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#06B6D4] px-4 py-2 text-xs font-semibold text-white"
          >
            <GitCompare className="h-4 w-4" /> Compare ({compareSlugs.length})
          </button>
        )}
      </div>

      {savedNotice && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-600 dark:text-emerald-300">
          {savedNotice}
        </div>
      )}

      {/* Compare Modal/Panel */}
      {compareOpen && comparedRoles.length >= 2 && (
        <div className="rounded-xl border border-[#06B6D4]/40 bg-white dark:bg-[#111827] p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-bold">Side-by-Side Career Path Comparison</h2>
            <button onClick={() => setCompareOpen(false)} className="text-xs text-slate-500 hover:underline">Close</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800">
                  <th className="py-2 pr-4 text-slate-500">Criteria</th>
                  {comparedRoles.map((r) => (
                    <th key={r.slug} className="py-2 pr-4 font-bold">{r.title}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                <tr>
                  <td className="py-2.5 pr-4 font-medium text-slate-500">Languages</td>
                  {comparedRoles.map((r) => <td key={r.slug} className="py-2.5 pr-4">{r.programmingLanguages.join(', ')}</td>)}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-medium text-slate-500">Required Skills</td>
                  {comparedRoles.map((r) => <td key={r.slug} className="py-2.5 pr-4">{r.requiredSkills.join(', ')}</td>)}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-medium text-slate-500">Fresher Est. CTC</td>
                  {comparedRoles.map((r) => (
                    <td key={r.slug} className="py-2.5 pr-4">
                      {r.salaryEstimates[0] ? `${r.salaryEstimates[0].minLPA}–${r.salaryEstimates[0].maxLPA} LPA` : 'N/A'}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Domain Filter Pills + Search */}
      <div className="flex flex-col gap-3">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search roles or skills (e.g. React, DevOps, Cyber, Java)..."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] pl-9 pr-3 py-2 text-xs focus:border-[#6366F1] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedDomain('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
              selectedDomain === 'all' ? 'bg-[#6366F1] text-white' : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]'
            }`}
          >
            All Domains ({roles.length})
          </button>
          {domains.map((d) => (
            <button
              key={d.slug}
              onClick={() => setSelectedDomain(d.slug)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                selectedDomain === d.slug ? 'bg-[#6366F1] text-white' : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]'
              }`}
            >
              {d.name}
            </button>
          ))}
        </div>
      </div>

      {/* Role List + Detail View */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
          {filteredRoles.map((r) => (
            <div
              key={r.slug}
              onClick={() => setActiveRole(r)}
              className={`cursor-pointer rounded-xl border p-4 transition-all ${
                activeRole?.slug === r.slug
                  ? 'border-[#6366F1] bg-[#6366F1]/5 dark:bg-[#6366F1]/10'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-sm font-bold">{r.title}</h3>
                  <p className="mt-1 text-[11px] text-slate-500">{r.requiredSkills.slice(0, 4).join(' • ')}</p>
                </div>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); toggleCompare(r.slug); }}
                  className={`rounded px-2 py-1 text-[11px] font-medium border ${
                    compareSlugs.includes(r.slug)
                      ? 'border-[#06B6D4] bg-[#06B6D4]/10 text-[#06B6D4]'
                      : 'border-slate-200 dark:border-slate-700 text-slate-500'
                  }`}
                >
                  {compareSlugs.includes(r.slug) ? 'Selected' : 'Compare'}
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-7">
          {activeRole && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 shadow-card space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6366F1]">
                    {activeRole.domainSlug.replace(/-/g, ' ')}
                  </span>
                  <h2 className="mt-1 font-display text-xl font-bold">{activeRole.title}</h2>
                </div>
                <button
                  onClick={() => setAsTargetRole(activeRole)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#6366F1] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#4F46E5]"
                >
                  <Check className="h-3.5 w-3.5" /> Set as Target Role
                </button>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300">{activeRole.description}</p>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-lg bg-slate-50 dark:bg-[#0B1120] p-3.5">
                  <p className="text-xs font-semibold text-slate-500">Required Technical Skills</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {activeRole.requiredSkills.map((s) => (
                      <span key={s} className="rounded bg-[#6366F1]/10 px-2 py-0.5 text-xs font-medium text-[#6366F1]">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 dark:bg-[#0B1120] p-3.5">
                  <p className="text-xs font-semibold text-slate-500">Estimated Salary (Bengaluru)</p>
                  <div className="mt-2 space-y-1 text-xs">
                    {activeRole.salaryEstimates.map((se) => (
                      <p key={se.experienceLevel}>
                        <span className="font-medium">{se.experienceLevel}:</span> {se.minLPA}–{se.maxLPA} LPA (Median {se.medianLPA})
                      </p>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Beginner-to-Advanced Roadmap</h3>
                <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {activeRole.roadmap.map((stage) => (
                    <div key={stage.level} className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
                      <p className="text-xs font-bold text-[#06B6D4]">{stage.level} ({stage.estimatedWeeks} wks)</p>
                      <ul className="mt-1.5 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                        {stage.topics.map((t) => <li key={t}>• {t}</li>)}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Typical Recruitment Stages</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {activeRole.recruitmentStages.map((st, i) => (
                    <span key={st} className="rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1 text-xs">
                      {i + 1}. {st}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
