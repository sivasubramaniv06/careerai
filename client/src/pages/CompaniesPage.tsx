import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, ExternalLink, Play, Search } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { LoadingSpinner, ProvenanceBadge } from '../components/ui/BadgesAndCards';

interface CompanyItem {
  slug: string;
  name: string;
  industry: string;
  website: string;
  businessCategory: 'service' | 'product' | 'consulting';
  mainHiringRoles: string[];
  requiredTechnicalSkills: string[];
  eligibilityRequirements: { summary: string; provenance: 'verified' | 'historical' | 'estimated' };
  recruitmentStages: { stages: string[]; provenance: 'verified' | 'historical' | 'estimated' };
  technicalInterviewTopics: string[];
  codingAssessmentInfo: string;
  hrInterviewPrep: string;
  locations: string[];
  salaryInfo: {
    fresherRangeLPA: string;
    experiencedRangeLPA: string;
    provenance: 'verified' | 'historical' | 'estimated';
    note: string;
  };
  historicalHiringInfo: string;
  sourceLinks: { label: string; url: string }[];
  lastUpdated: string;
}

export const CompaniesPage: React.FC = () => {
  const [companies, setCompanies] = useState<CompanyItem[]>([]);
  const [category, setCategory] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<CompanyItem | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    apiRequest<CompanyItem[]>('/companies')
      .then((res) => {
        setCompanies(res.data);
        if (res.data.length > 0) setSelected(res.data[0]);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = companies.filter((c) => {
    const matchCat = category === 'all' || c.businessCategory === category;
    const matchSearch =
      !search ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.requiredTechnicalSkills.some((s) => s.toLowerCase().includes(search.toLowerCase()));
    return matchCat && matchSearch;
  });

  if (loading) return <LoadingSpinner label="Loading Indian IT Company Intelligence..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Indian IT Company Intelligence</h1>
        <p className="mt-1 text-sm text-slate-500">
          Transparent recruitment insights across {companies.length} Indian service, consulting, and product companies.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search TCS, Zoho, Amazon, Razorpay, or skills..."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] pl-9 pr-3 py-2 text-xs focus:border-[#6366F1] focus:outline-none"
          />
        </div>
        {['all', 'service', 'consulting', 'product'].map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`rounded-lg px-3.5 py-2 text-xs font-medium capitalize ${
              category === cat ? 'bg-[#6366F1] text-white' : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]'
            }`}
          >
            {cat === 'all' ? `All (${companies.length})` : cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
          {filtered.map((c) => (
            <div
              key={c.slug}
              onClick={() => setSelected(c)}
              className={`cursor-pointer rounded-xl border p-4 transition-all ${
                selected?.slug === c.slug
                  ? 'border-[#6366F1] bg-[#6366F1]/5 dark:bg-[#6366F1]/10'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold">{c.name}</h3>
                <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] uppercase font-semibold">
                  {c.businessCategory}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">{c.locations.slice(0, 4).join(', ')}</p>
            </div>
          ))}
        </div>

        <div className="lg:col-span-7">
          {selected && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 shadow-card space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
                <div>
                  <h2 className="font-display text-xl font-bold flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-[#6366F1]" /> {selected.name}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">{selected.industry} • {selected.locations.join(', ')}</p>
                </div>
                <div className="flex gap-2">
                  <a
                    href={selected.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium hover:border-[#6366F1]"
                  >
                    Official Careers <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <button
                    onClick={() => navigate(`/dashboard/assessments?company=${selected.slug}`)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#6366F1] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#4F46E5]"
                  >
                    <Play className="h-3.5 w-3.5" /> Launch Simulation
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Recruitment Stages</h3>
                  <ProvenanceBadge type={selected.recruitmentStages.provenance} />
                </div>
                <div className="flex flex-wrap gap-2">
                  {selected.recruitmentStages.stages.map((st, idx) => (
                    <span key={st} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1120] px-3 py-1.5 text-xs">
                      {idx + 1}. {st}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-lg bg-slate-50 dark:bg-[#0B1120] p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">Compensation Benchmarks</span>
                    <ProvenanceBadge type={selected.salaryInfo.provenance} />
                  </div>
                  <p className="mt-2 text-xs"><span className="font-semibold">Fresher:</span> {selected.salaryInfo.fresherRangeLPA}</p>
                  <p className="mt-1 text-xs"><span className="font-semibold">Experienced:</span> {selected.salaryInfo.experiencedRangeLPA}</p>
                  <p className="mt-2 text-[11px] text-slate-500">{selected.salaryInfo.note}</p>
                </div>

                <div className="rounded-lg bg-slate-50 dark:bg-[#0B1120] p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">Eligibility Guidance</span>
                    <ProvenanceBadge type={selected.eligibilityRequirements.provenance} />
                  </div>
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{selected.eligibilityRequirements.summary}</p>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <p><span className="font-semibold">Main Hiring Roles:</span> {selected.mainHiringRoles.join(', ')}</p>
                <p><span className="font-semibold">Required Skills:</span> {selected.requiredTechnicalSkills.join(', ')}</p>
                <p><span className="font-semibold">Coding Assessment:</span> {selected.codingAssessmentInfo}</p>
                <p><span className="font-semibold">HR Prep Focus:</span> {selected.hrInterviewPrep}</p>
                <p className="text-[11px] text-slate-500 pt-2">
                  Last Updated: {new Date(selected.lastUpdated).toLocaleDateString('en-IN')}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
