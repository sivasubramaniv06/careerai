import React, { useEffect, useState } from 'react';
import { Briefcase, ExternalLink, Plus } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { LoadingSpinner } from '../components/ui/BadgesAndCards';

interface JobItem {
  _id: string;
  companyName: string;
  title: string;
  location: string;
  experienceLevel: string;
  salaryMinLPA: number;
  salaryMaxLPA: number;
  requiredSkills: string[];
  applyUrl: string;
  isSampleListing: boolean;
}

interface ApplicationItem {
  _id: string;
  companyName: string;
  roleTitle: string;
  location: string;
  packageLPA?: number;
  stage: string;
  updatedAt: string;
}

const STAGES = [
  'interested',
  'applied',
  'assessment',
  'technical_interview',
  'hr_interview',
  'selected',
  'rejected',
  'offer_received',
];

export const JobTrackerPage: React.FC = () => {
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [apps, setApps] = useState<ApplicationItem[]>([]);
  const [locationFilter, setLocationFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    try {
      const [jRes, aRes] = await Promise.all([
        apiRequest<JobItem[]>(`/tracker/jobs?location=${encodeURIComponent(locationFilter)}`),
        apiRequest<ApplicationItem[]>('/tracker/applications'),
      ]);
      setJobs(jRes.data);
      setApps(aRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locationFilter]);

  const trackJob = async (job: JobItem) => {
    await apiRequest('/tracker/applications', {
      method: 'POST',
      body: JSON.stringify({
        jobListingId: job._id,
        companyName: job.companyName,
        roleTitle: job.title,
        location: job.location,
        packageLPA: job.salaryMaxLPA,
        stage: 'interested',
      }),
    });
    await loadAll();
  };

  const updateStage = async (id: string, stage: string) => {
    await apiRequest(`/tracker/applications/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ stage }),
    });
    await loadAll();
  };

  if (loading) return <LoadingSpinner label="Loading Jobs & Placement Application Tracker..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Placement Tracker & Job Board</h1>
          <p className="mt-1 text-sm text-slate-500">
            Browse active reference openings and track every application from Interested to Offer Received.
          </p>
        </div>
        <select
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] px-3 py-2 text-xs"
        >
          {['all', 'Bengaluru', 'Hyderabad', 'Chennai', 'Pune'].map((l) => (
            <option key={l} value={l}>{l === 'all' ? 'All Locations' : l}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-3">
          <h2 className="font-display text-base font-bold">Available Job Openings</h2>
          {jobs.map((j) => (
            <div key={j._id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-sm font-bold">{j.title}</h3>
                  <p className="text-xs text-slate-500">
                    {j.companyName} • {j.location} • {j.salaryMinLPA}–{j.salaryMaxLPA} LPA
                  </p>
                </div>
                {j.isSampleListing && (
                  <span className="rounded bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-500">Sample Ref</span>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {j.requiredSkills.map((s) => (
                  <span key={s} className="rounded bg-slate-100 dark:bg-[#0B1120] px-2 py-0.5 text-[11px]">{s}</span>
                ))}
              </div>
              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => trackJob(j)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#6366F1] px-3 py-1.5 text-xs font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Track Application
                </button>
                <a
                  href={j.applyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium"
                >
                  Official Portal <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-6 space-y-3">
          <h2 className="font-display text-base font-bold flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-[#06B6D4]" /> My Application Pipeline ({apps.length})
          </h2>
          {apps.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-xs text-slate-500">
              Click "Track Application" on any job to start tracking interview stages.
            </div>
          ) : (
            apps.map((a) => (
              <div key={a._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4">
                <div>
                  <p className="text-xs font-bold">{a.roleTitle}</p>
                  <p className="text-[11px] text-slate-500">{a.companyName} • {a.location}</p>
                </div>
                <select
                  value={a.stage}
                  onChange={(e) => updateStage(a._id, e.target.value)}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] px-2.5 py-1.5 text-xs font-medium"
                >
                  {STAGES.map((st) => (
                    <option key={st} value={st}>{st.replace(/_/g, ' ')}</option>
                  ))}
                </select>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
