import React, { useEffect, useState } from 'react';
import { Download, FileText, Sparkles, Upload } from 'lucide-react';
import { apiRequest, downloadPdf } from '../lib/api';
import { DemoModeBanner, LoadingSpinner } from '../components/ui/BadgesAndCards';

interface ResumeDoc {
  _id: string;
  versionName: string;
  fileName: string;
  parsedData: {
    education: string[];
    skills: string[];
    projects: string[];
    internships: string[];
    certifications: string[];
  };
  createdAt: string;
}

interface AnalysisDoc {
  _id: string;
  targetRoleSlug: string;
  atsScore: number;
  formattingScore: number;
  keywordScore: number;
  relevanceScore: number;
  missingSections: string[];
  matchingSkills: string[];
  missingSkills: string[];
  missingKeywords: string[];
  improvements: string[];
  isDemoMode: boolean;
  createdAt: string;
}

export const ResumeCentrePage: React.FC = () => {
  const [resumes, setResumes] = useState<ResumeDoc[]>([]);
  const [analyses, setAnalyses] = useState<AnalysisDoc[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [targetRoleSlug, setTargetRoleSlug] = useState('java-full-stack-developer');
  const [jdText, setJdText] = useState('');
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    try {
      const [rRes, aRes] = await Promise.all([
        apiRequest<ResumeDoc[]>('/resumes'),
        apiRequest<AnalysisDoc[]>('/resumes/analyses'),
      ]);
      setResumes(rRes.data);
      setAnalyses(aRes.data);
      if (rRes.data.length > 0 && !selectedResumeId) {
        setSelectedResumeId(rRes.data[0]._id);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const form = new FormData();
      form.append('resume', file);
      form.append('versionName', `Version ${resumes.length + 1} (${file.name})`);
      const res = await apiRequest<ResumeDoc>('/resumes/upload', { method: 'POST', body: form });
      setSelectedResumeId(res.data._id);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const runAnalysis = async () => {
    if (!selectedResumeId) return;
    setError('');
    setAnalyzing(true);
    try {
      await apiRequest('/resumes/analyze', {
        method: 'POST',
        body: JSON.stringify({
          resumeId: selectedResumeId,
          targetRoleSlug,
          jobDescriptionText: jdText || undefined,
        }),
      });
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading Resume Intelligence Centre..." />;

  const latestAnalysis = analyses[0];
  const selectedResume = resumes.find((r) => r._id === selectedResumeId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">AI Resume Intelligence & ATS Centre</h1>
        <p className="mt-1 text-sm text-slate-500">
          Upload PDF or DOCX resumes, inspect extracted skills & sections, and compare against target Indian IT job descriptions.
        </p>
      </div>

      <DemoModeBanner message="Resume ATS scoring uses explainable keyword, formatting, and section heuristics. No claim is made of universal compatibility with all proprietary ATS vendors." />

      {error && (
        <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-500">{error}</div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-4">
            <h2 className="font-display text-base font-bold">Upload Resume (PDF / DOCX / TXT)</h2>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 p-6 text-center hover:border-[#6366F1]">
              <Upload className="h-6 w-6 text-[#6366F1]" />
              <span className="mt-2 text-xs font-semibold">{uploading ? 'Parsing resume...' : 'Click to upload PDF or DOCX'}</span>
              <span className="mt-1 text-[11px] text-slate-500">Max 5 MB • Stored securely</span>
              <input type="file" accept=".pdf,.docx,.txt" onChange={handleUpload} className="hidden" />
            </label>

            {resumes.length > 0 && (
              <div>
                <label className="block text-xs font-medium text-slate-500">Select Resume Version</label>
                <select
                  value={selectedResumeId}
                  onChange={(e) => setSelectedResumeId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3 py-2 text-xs"
                >
                  {resumes.map((r) => (
                    <option key={r._id} value={r._id}>{r.versionName}</option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-500">Target Role</label>
              <select
                value={targetRoleSlug}
                onChange={(e) => setTargetRoleSlug(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3 py-2 text-xs"
              >
                <option value="java-full-stack-developer">Java Full Stack Developer</option>
                <option value="mern-stack-developer">MERN Stack Developer</option>
                <option value="software-engineer">Software Engineer</option>
                <option value="data-analyst">Data Analyst</option>
                <option value="ai-engineer">AI Engineer</option>
                <option value="devops-engineer">DevOps Engineer</option>
                <option value="security-analyst">Security Analyst</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500">Paste Job Description (Optional)</label>
              <textarea
                rows={4}
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                placeholder="Paste target company JD to compute keyword & skill alignment..."
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] p-2.5 text-xs"
              />
            </div>

            <button
              onClick={runAnalysis}
              disabled={!selectedResumeId || analyzing}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#6366F1] py-2.5 text-xs font-semibold text-white hover:bg-[#4F46E5] disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" /> {analyzing ? 'Analyzing...' : 'Run ATS & JD Match Analysis'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {selectedResume && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-3">
              <h3 className="font-display text-sm font-bold flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#06B6D4]" /> Extracted Resume Intelligence ({selectedResume.fileName})
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {selectedResume.parsedData.skills.map((s) => (
                  <span key={s} className="rounded bg-[#6366F1]/10 px-2 py-0.5 text-xs font-medium text-[#6366F1]">{s}</span>
                ))}
              </div>
              <p className="text-xs text-slate-500">
                Education lines: {selectedResume.parsedData.education.length} • Projects detected: {selectedResume.parsedData.projects.length} • Certifications: {selectedResume.parsedData.certifications.length}
              </p>
            </div>
          )}

          {latestAnalysis && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold">Latest Explainable ATS Report</h3>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => downloadPdf(`/resumes/analyses/${latestAnalysis._id}/pdf`, `CAREERAI-Resume-Report-${latestAnalysis._id}.pdf`)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold hover:border-[#6366F1]"
                  >
                    <Download className="h-3.5 w-3.5 text-[#06B6D4]" /> Download PDF
                  </button>
                  <span className="font-display text-2xl font-extrabold text-[#6366F1]">{latestAnalysis.atsScore}%</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center text-xs">
                <div className="rounded-lg bg-slate-50 dark:bg-[#0B1120] p-3">
                  <p className="text-slate-500">Formatting</p>
                  <p className="mt-1 font-bold">{latestAnalysis.formattingScore}%</p>
                </div>
                <div className="rounded-lg bg-slate-50 dark:bg-[#0B1120] p-3">
                  <p className="text-slate-500">Skills Match</p>
                  <p className="mt-1 font-bold">{latestAnalysis.keywordScore}%</p>
                </div>
                <div className="rounded-lg bg-slate-50 dark:bg-[#0B1120] p-3">
                  <p className="text-slate-500">JD Relevance</p>
                  <p className="mt-1 font-bold">{latestAnalysis.relevanceScore}%</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
                <div>
                  <p className="font-semibold text-[#10B981]">Matching Skills</p>
                  <p className="mt-1 text-slate-500">{latestAnalysis.matchingSkills.join(', ') || 'None detected'}</p>
                </div>
                <div>
                  <p className="font-semibold text-[#EF4444]">Missing Role Skills</p>
                  <p className="mt-1 text-slate-500">{latestAnalysis.missingSkills.join(', ') || 'None'}</p>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold">Recommended Improvements</p>
                <ul className="mt-1.5 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                  {latestAnalysis.improvements.map((imp, i) => <li key={i}>• {imp}</li>)}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
