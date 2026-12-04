import React, { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import { CheckCircle2, Cpu, Play, RotateCcw, Send, ShieldAlert, Sparkles, XCircle } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useTheme } from '../context/ThemeContext';
import { LoadingSpinner } from '../components/ui/BadgesAndCards';

interface CodingProblemItem {
  _id: string;
  slug: string;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  topic: string;
  description: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string[];
  timeLimitMs: number;
  memoryLimitMb: number;
  examples: { input: string; output: string; explanation?: string }[];
  starterCode: Record<'java' | 'python' | 'c' | 'cpp' | 'javascript', string>;
}

interface CodeReviewData {
  correctnessSummary: string;
  whatWasDoneRight: string[];
  issuesFound: string[];
  whyItFailed?: string;
  timeComplexity: string;
  spaceComplexity: string;
  readabilityAndNaming: string;
  edgeCasesToCheck: string[];
  optimizedApproach: string;
  improvedCodeExample: string;
  isDemoMode: boolean;
}

export const CodingArenaPage: React.FC = () => {
  const { theme } = useTheme();
  const [problems, setProblems] = useState<CodingProblemItem[]>([]);
  const [selected, setSelected] = useState<CodingProblemItem | null>(null);
  const [language, setLanguage] = useState<'python' | 'javascript' | 'java' | 'c' | 'cpp'>('python');
  const [code, setCode] = useState('');
  const [customInput, setCustomInput] = useState('');
  const [outputBox, setOutputBox] = useState<{
    status: string;
    stdout?: string;
    stderr?: string;
    executionTimeMs?: number;
    passedCases?: number;
    totalCases?: number;
    caseResults?: { caseNumber: number; status: string; executionTimeMs: number }[];
  } | null>(null);
  const [codeReview, setCodeReview] = useState<CodeReviewData | null>(null);
  const [running, setRunning] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<CodingProblemItem[]>('/coding/problems')
      .then((res) => {
        setProblems(res.data);
        if (res.data.length > 0) {
          setSelected(res.data[0]);
          setCode(res.data[0].starterCode.python || '');
          setCustomInput(res.data[0].examples[0]?.input || '');
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const selectProblem = (p: CodingProblemItem) => {
    setSelected(p);
    setCode(p.starterCode[language] || '');
    setCustomInput(p.examples[0]?.input || '');
    setOutputBox(null);
    setCodeReview(null);
  };

  const changeLanguage = (lang: typeof language) => {
    setLanguage(lang);
    if (selected) setCode(selected.starterCode[lang] || '');
  };

  const resetCode = () => {
    if (selected) {
      setCode(selected.starterCode[language] || '');
      setOutputBox(null);
      setCodeReview(null);
    }
  };

  const runCode = async () => {
    if (!selected) return;
    setRunning(true);
    setCodeReview(null);
    try {
      const res = await apiRequest<{ status: string; stdout: string; stderr: string; executionTimeMs: number }>('/coding/run', {
        method: 'POST',
        body: JSON.stringify({ problemSlug: selected.slug, language, code, customInput }),
      });
      setOutputBox(res.data);
    } catch (err) {
      setOutputBox({ status: 'error', stderr: err instanceof Error ? err.message : 'Execution failed' });
    } finally {
      setRunning(false);
    }
  };

  const submitCode = async () => {
    if (!selected) return;
    setRunning(true);
    try {
      const res = await apiRequest<{
        submission: { status: string; output: string; errorMessage?: string; passedCases: number; totalCases: number; executionTimeMs: number };
        caseResults: { caseNumber: number; status: string; executionTimeMs: number }[];
        codeReview: CodeReviewData;
      }>('/coding/submit', {
        method: 'POST',
        body: JSON.stringify({ problemSlug: selected.slug, language, code }),
      });
      setOutputBox({
        status: res.data.submission.status,
        stdout: res.data.submission.output,
        stderr: res.data.submission.errorMessage,
        passedCases: res.data.submission.passedCases,
        totalCases: res.data.submission.totalCases,
        executionTimeMs: res.data.submission.executionTimeMs,
        caseResults: res.data.caseResults,
      });
      setCodeReview(res.data.codeReview);
    } catch (err) {
      setOutputBox({ status: 'error', stderr: err instanceof Error ? err.message : 'Submission failed' });
    } finally {
      setRunning(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading Coding Arena & Monaco Editor..." />;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Coding Practice Arena & AI Code Review</h1>
          <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1">
            <ShieldAlert className="h-3.5 w-3.5 text-[#06B6D4]" />
            Sandboxed execution via external Piston runtime — untrusted code is never executed inside the main Node.js server.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {problems.map((p) => (
            <button
              key={p.slug}
              onClick={() => selectProblem(p)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                selected?.slug === p.slug
                  ? 'bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white'
                  : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]'
              }`}
            >
              {p.title}
            </button>
          ))}
        </div>
      </div>

      {selected && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-4 max-h-[760px] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">{selected.title}</h2>
              <span className="rounded bg-[#6366F1]/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-[#6366F1]">
                {selected.difficulty} • {selected.topic}
              </span>
            </div>
            <div className="flex gap-3 text-[11px] text-slate-500">
              <span>Time Limit: {selected.timeLimitMs} ms</span>
              <span>•</span>
              <span>Memory Limit: {selected.memoryLimitMb} MB</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{selected.description}</p>
            <div className="text-xs space-y-1">
              <p className="font-semibold">Input Format:</p>
              <p className="text-slate-500 whitespace-pre-line">{selected.inputFormat}</p>
              <p className="font-semibold pt-2">Output Format:</p>
              <p className="text-slate-500">{selected.outputFormat}</p>
              {selected.constraints.length > 0 && (
                <>
                  <p className="font-semibold pt-2">Constraints:</p>
                  <ul className="list-disc pl-4 text-slate-500">
                    {selected.constraints.map((c) => <li key={c}>{c}</li>)}
                  </ul>
                </>
              )}
            </div>
            <div className="space-y-2">
              {selected.examples.map((ex, i) => (
                <div key={i} className="rounded-lg bg-slate-50 dark:bg-[#0B1120] p-3 text-xs">
                  <p className="font-semibold">Example {i + 1}</p>
                  <pre className="mt-1 text-slate-500">Input:\n{ex.input}</pre>
                  <pre className="mt-1 text-[#10B981]">Output:\n{ex.output}</pre>
                  {ex.explanation && <p className="mt-1 text-[11px] text-slate-500">{ex.explanation}</p>}
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] px-4 py-2.5">
              <select
                value={language}
                onChange={(e) => changeLanguage(e.target.value as typeof language)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3 py-1.5 text-xs font-medium"
              >
                <option value="python">Python 3</option>
                <option value="javascript">JavaScript (Node)</option>
                <option value="java">Java 15</option>
                <option value="cpp">C++</option>
                <option value="c">C</option>
              </select>

              <div className="flex gap-2">
                <button
                  onClick={resetCode}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium hover:border-slate-400"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset
                </button>
                <button
                  onClick={runCode}
                  disabled={running}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-1.5 text-xs font-semibold hover:border-[#6366F1] disabled:opacity-50"
                >
                  <Play className="h-3.5 w-3.5 text-[#06B6D4]" /> Run Code
                </button>
                <button
                  onClick={submitCode}
                  disabled={running}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#10B981] px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-600 disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" /> Submit & Review
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
              <Editor
                height="320px"
                language={language === 'cpp' || language === 'c' ? 'cpp' : language}
                theme={theme === 'dark' ? 'vs-dark' : 'light'}
                value={code}
                onChange={(v) => setCode(v || '')}
                options={{ minimap: { enabled: false }, fontSize: 13, scrollBeyondLastLine: false }}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-3">
                <p className="text-xs font-semibold text-slate-500">Custom Stdin Input</p>
                <textarea
                  rows={3}
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1120] p-2 text-xs font-mono"
                />
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-3">
                <p className="text-xs font-semibold text-slate-500">Test Execution Verdict</p>
                {outputBox ? (
                  <div className="mt-1.5 space-y-1.5 text-xs font-mono">
                    <div className="flex items-center justify-between">
                      <span className="font-bold uppercase text-[#6366F1]">
                        {outputBox.status}
                        {outputBox.totalCases !== undefined && ` (${outputBox.passedCases}/${outputBox.totalCases})`}
                      </span>
                      {outputBox.executionTimeMs !== undefined && (
                        <span className="text-[11px] text-slate-500 flex items-center gap-1">
                          <Cpu className="h-3 w-3" /> {outputBox.executionTimeMs} ms
                        </span>
                      )}
                    </div>
                    {outputBox.caseResults && (
                      <div className="flex flex-wrap gap-1.5">
                        {outputBox.caseResults.map((c) => (
                          <span
                            key={c.caseNumber}
                            className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] ${
                              c.status === 'passed' ? 'bg-emerald-500/15 text-emerald-500' : 'bg-rose-500/15 text-rose-500'
                            }`}
                          >
                            {c.status === 'passed' ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                            Case {c.caseNumber}
                          </span>
                        ))}
                      </div>
                    )}
                    {outputBox.stdout && <pre className="text-emerald-500 whitespace-pre-wrap">{outputBox.stdout}</pre>}
                    {outputBox.stderr && <pre className="text-rose-400 whitespace-pre-wrap">{outputBox.stderr}</pre>}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-slate-500">Click Run or Submit to execute in sandbox.</p>
                )}
              </div>
            </div>

            {codeReview && (
              <div className="rounded-xl border border-[#6366F1]/30 bg-white dark:bg-[#111827] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold flex items-center gap-1.5 text-[#6366F1]">
                    <Sparkles className="h-4 w-4" /> AI Code Review (Separate from Test Execution)
                  </h3>
                  {codeReview.isDemoMode && (
                    <span className="rounded bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-500">
                      Demo Mode Review
                    </span>
                  )}
                </div>
                <p className="text-xs font-medium">{codeReview.correctnessSummary}</p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
                  <div className="rounded-lg bg-emerald-500/5 border border-emerald-500/20 p-3">
                    <p className="font-semibold text-emerald-500">What You Did Right</p>
                    <ul className="mt-1 space-y-0.5">
                      {codeReview.whatWasDoneRight.map((w, i) => <li key={i}>• {w}</li>)}
                    </ul>
                  </div>
                  <div className="rounded-lg bg-amber-500/5 border border-amber-500/20 p-3">
                    <p className="font-semibold text-amber-500">Issues & Improvements</p>
                    <ul className="mt-1 space-y-0.5">
                      {codeReview.issuesFound.map((iss, i) => <li key={i}>• {iss}</li>)}
                    </ul>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <p><span className="font-semibold">Time Complexity:</span> {codeReview.timeComplexity}</p>
                  <p><span className="font-semibold">Space Complexity:</span> {codeReview.spaceComplexity}</p>
                </div>
                <p className="text-xs"><span className="font-semibold">Optimized Approach:</span> {codeReview.optimizedApproach}</p>
                <pre className="overflow-x-auto rounded-lg bg-[#0B1120] p-3 text-[11px] text-slate-200 border border-slate-800">
                  <code>{codeReview.improvedCodeExample}</code>
                </pre>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
