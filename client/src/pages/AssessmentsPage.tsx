import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, Flag, Play, XCircle } from 'lucide-react';
import { apiRequest } from '../lib/api';

interface QuestionItem {
  _id: string;
  type: string;
  category: string;
  topic: string;
  difficulty: string;
  prompt: string;
  codeSnippet?: string;
  options: string[];
  isSimulated: boolean;
}

interface ReviewItem {
  questionId: string;
  prompt: string;
  options: string[];
  selectedOptionIndex: number;
  correctOptionIndex: number;
  isCorrect: boolean;
  explanation: string;
  topic: string;
}

const APTITUDE_TOPICS = [
  'all',
  'Percentages',
  'Profit and Loss',
  'Time and Work',
  'Time, Speed and Distance',
  'Probability',
  'Permutations and Combinations',
  'Number Systems',
  'Averages',
  'Ratios and Proportions',
  'Data Interpretation',
  'Number Series',
  'Syllogisms',
  'Analytical Reasoning',
  'Sentence Correction',
];

export const AssessmentsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialCompany = searchParams.get('company') || '';

  const [mode, setMode] = useState<'setup' | 'active' | 'result'>('setup');
  const [testType, setTestType] = useState<'initial' | 'aptitude' | 'technical' | 'company_sim'>(
    initialCompany ? 'company_sim' : 'aptitude'
  );
  const [selectedTopic, setSelectedTopic] = useState('all');
  const [companySlug, setCompanySlug] = useState(initialCompany);
  const [difficulty, setDifficulty] = useState<'all' | 'easy' | 'medium' | 'hard'>('all');
  const [negativeMarking, setNegativeMarking] = useState(0);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);

  const [testTitle, setTestTitle] = useState('');
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(600);
  const [totalSeconds, setTotalSeconds] = useState(600);
  const [tabSwitches, setTabSwitches] = useState(0);

  const [resultData, setResultData] = useState<{
    attempt: {
      score: number;
      maxScore: number;
      percentage: number;
      topicBreakdown: Record<string, { percentage: number; correct: number; total: number }>;
    };
    reviewItems: ReviewItem[];
    analysis: {
      strongestTopics: string[];
      weakestTopics: string[];
      avgSecondsPerQuestion?: number;
      recommendedQuestions?: { _id: string; prompt: string; topic: string; difficulty: string }[];
      updatedReadinessScore: number;
    };
  } | null>(null);
  const [history, setHistory] = useState<{ _id: string; title: string; percentage: number; completedAt: string }[]>([]);

  useEffect(() => {
    apiRequest<{ _id: string; title: string; percentage: number; completedAt: string }[]>('/assessments/attempts')
      .then((res) => setHistory(res.data))
      .catch(() => {});
  }, [mode]);

  useEffect(() => {
    if (mode !== 'active') return;
    const onVisibility = () => {
      if (document.hidden) setTabSwitches((t) => t + 1);
    };
    document.addEventListener('visibilitychange', onVisibility);
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          submitTest();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const startTest = async () => {
    const res = await apiRequest<{
      title: string;
      durationMinutes: number;
      questions: QuestionItem[];
    }>('/assessments/start', {
      method: 'POST',
      body: JSON.stringify({
        type: testType,
        topic: testType === 'aptitude' && selectedTopic !== 'all' ? selectedTopic : undefined,
        companySlug: testType === 'company_sim' && companySlug ? companySlug : undefined,
        difficulty: difficulty === 'all' ? undefined : difficulty,
        count: 10,
      }),
    });
    setTestTitle(res.data.title);
    setQuestions(res.data.questions);
    const secs = Math.round(res.data.durationMinutes * 60);
    setSecondsLeft(secs);
    setTotalSeconds(secs);
    setAnswers({});
    setMarked({});
    setTabSwitches(0);
    setCurrentIdx(0);
    setConfirmSubmitOpen(false);
    setMode('active');
  };

  const submitTest = async () => {
    setConfirmSubmitOpen(false);
    const payload = {
      type: testType,
      title: testTitle,
      answers: questions.map((q) => ({
        questionId: q._id,
        selectedOptionIndex: answers[q._id] ?? -1,
      })),
      negativeMarking,
      timeSpentSeconds: Math.max(1, totalSeconds - secondsLeft),
      tabSwitches,
    };

    const res = await apiRequest<typeof resultData>('/assessments/submit', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setResultData(res.data);
    setMode('result');
  };

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  if (mode === 'active' && questions.length > 0) {
    const q = questions[currentIdx];
    const answeredCount = Object.keys(answers).length;
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] px-5 py-3.5">
          <div>
            <h1 className="font-display text-base font-bold">{testTitle}</h1>
            <p className="text-xs text-slate-500">
              Question {currentIdx + 1} of {questions.length} • {q.category} ({q.topic})
              {q.isSimulated && ' • Simulated Practice Question'}
            </p>
          </div>
          <div className="flex items-center gap-4">
            {tabSwitches > 0 && (
              <span className="rounded bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-500">
                Tab switches: {tabSwitches}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#6366F1]/10 px-3 py-1.5 text-sm font-bold text-[#6366F1]">
              <Clock className="h-4 w-4" /> {formatTime(secondsLeft)}
            </span>
          </div>
        </div>

        {confirmSubmitOpen && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-medium">
              Confirm submission? You have answered <b>{answeredCount}</b> of <b>{questions.length}</b> questions.
            </p>
            <div className="flex gap-2">
              <button onClick={() => setConfirmSubmitOpen(false)} className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs">
                Cancel
              </button>
              <button onClick={submitTest} className="rounded-lg bg-[#10B981] px-4 py-1.5 text-xs font-semibold text-white">
                Confirm & Submit
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="rounded bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-semibold uppercase">
                {q.difficulty}
              </span>
              <button
                onClick={() => setMarked((m) => ({ ...m, [q._id]: !m[q._id] }))}
                className={`inline-flex items-center gap-1 text-xs font-medium ${
                  marked[q._id] ? 'text-[#F59E0B]' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Flag className="h-3.5 w-3.5" /> {marked[q._id] ? 'Marked for Review' : 'Mark for Review'}
              </button>
            </div>

            <p className="text-sm font-medium leading-relaxed">{q.prompt}</p>

            {q.codeSnippet && (
              <pre className="overflow-x-auto rounded-lg bg-[#0B1120] p-4 text-xs text-slate-200 border border-slate-800">
                <code>{q.codeSnippet}</code>
              </pre>
            )}

            <div className="space-y-2.5 pt-2">
              {q.options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setAnswers((a) => ({ ...a, [q._id]: idx }))}
                  className={`flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-xs transition-all ${
                    answers[q._id] === idx
                      ? 'border-[#6366F1] bg-[#6366F1]/10 font-semibold text-[#6366F1] dark:text-[#818CF8]'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-400'
                  }`}
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-[11px]">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
              <button
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => i - 1)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-medium disabled:opacity-40"
              >
                Previous
              </button>
              {currentIdx < questions.length - 1 ? (
                <button
                  onClick={() => setCurrentIdx((i) => i + 1)}
                  className="rounded-lg bg-[#6366F1] px-4 py-2 text-xs font-semibold text-white"
                >
                  Next Question
                </button>
              ) : (
                <button
                  onClick={() => setConfirmSubmitOpen(true)}
                  className="rounded-lg bg-[#10B981] px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-600"
                >
                  Submit Assessment
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Question Palette</h3>
            <div className="grid grid-cols-5 gap-2">
              {questions.map((item, idx) => {
                const isAns = answers[item._id] !== undefined;
                const isMark = marked[item._id];
                return (
                  <button
                    key={item._id}
                    onClick={() => setCurrentIdx(idx)}
                    className={`rounded-lg py-2 text-xs font-bold border ${
                      currentIdx === idx
                        ? 'border-[#6366F1] ring-2 ring-[#6366F1]/30'
                        : isMark
                          ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]'
                          : isAns
                            ? 'border-[#10B981] bg-[#10B981]/15 text-[#10B981]'
                            : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <button
              onClick={() => setConfirmSubmitOpen(true)}
              className="w-full rounded-lg bg-[#10B981] py-2.5 text-xs font-semibold text-white hover:bg-emerald-600"
            >
              Finish & Submit Now
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'result' && resultData) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6">
          <div>
            <h1 className="font-display text-2xl font-bold">Assessment Result: {resultData.attempt.percentage}%</h1>
            <p className="mt-1 text-sm text-slate-500">
              Score: {resultData.attempt.score} / {resultData.attempt.maxScore}
              {resultData.analysis.avgSecondsPerQuestion !== undefined &&
                ` • Avg ${resultData.analysis.avgSecondsPerQuestion}s/question`}
              {' • '}Updated Readiness: <span className="font-bold text-[#6366F1]">{resultData.analysis.updatedReadinessScore}%</span>
            </p>
          </div>
          <button
            onClick={() => setMode('setup')}
            className="rounded-lg bg-[#6366F1] px-4 py-2 text-xs font-semibold text-white"
          >
            Take Another Assessment
          </button>
        </div>

        {/* Topic-wise Performance */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-3">
          <h2 className="font-display text-base font-bold">Topic-Wise Performance & Weak Topics</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs">
            {Object.entries(resultData.attempt.topicBreakdown || {}).map(([topic, stats]) => (
              <div key={topic} className="rounded-lg bg-slate-50 dark:bg-[#0B1120] p-3">
                <div className="flex justify-between font-semibold">
                  <span>{topic}</span>
                  <span className={stats.percentage < 60 ? 'text-rose-500' : 'text-emerald-500'}>
                    {stats.percentage}% ({stats.correct}/{stats.total})
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className={`h-full ${stats.percentage < 60 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                    style={{ width: `${stats.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          {resultData.analysis.weakestTopics.length > 0 && (
            <p className="text-xs text-rose-500 font-medium">
              Weak Topics Identified: {resultData.analysis.weakestTopics.join(', ')}
            </p>
          )}
        </div>

        <div className="space-y-3">
          <h2 className="font-display text-base font-bold">Detailed Answer Explanations</h2>
          {resultData.reviewItems.map((item, idx) => (
            <div key={item.questionId} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-semibold">
                  {idx + 1}. {item.prompt}
                </p>
                {item.isCorrect ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#10B981]">
                    <CheckCircle2 className="h-4 w-4" /> Correct
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#EF4444]">
                    <XCircle className="h-4 w-4" /> Incorrect
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500">
                Correct Answer: <span className="font-semibold text-[#10B981]">{item.options[item.correctOptionIndex]}</span>
              </p>
              <p className="rounded-lg bg-slate-50 dark:bg-[#0B1120] p-3 text-xs text-slate-600 dark:text-slate-300">
                Explanation: {item.explanation}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Aptitude, Technical & Company Placement Assessments</h1>
        <p className="mt-1 text-sm text-slate-500">
          Practice timed Quantitative Aptitude, Logical Reasoning, Verbal, Data Interpretation, Technical MCQs, and Company Simulations.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
          <h2 className="font-display text-base font-bold">Configure Assessment</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { id: 'initial', label: 'Initial Skill Discovery' },
              { id: 'aptitude', label: 'Aptitude & Reasoning (14 Topics)' },
              { id: 'technical', label: 'Technical CS & Coding MCQs' },
              { id: 'company_sim', label: 'Company-Specific Simulator' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTestType(t.id as typeof testType)}
                className={`rounded-xl border p-3.5 text-left text-xs font-semibold transition-all ${
                  testType === t.id ? 'border-[#6366F1] bg-[#6366F1]/10 text-[#6366F1]' : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {testType === 'aptitude' && (
            <div>
              <label className="block text-xs font-medium text-slate-500">Select Topic</label>
              <select
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3 py-2 text-xs"
              >
                {APTITUDE_TOPICS.map((top) => (
                  <option key={top} value={top}>{top === 'all' ? 'All Aptitude & Reasoning Topics' : top}</option>
                ))}
              </select>
            </div>
          )}

          {testType === 'company_sim' && (
            <div>
              <label className="block text-xs font-medium text-slate-500">Select Target Company</label>
              <select
                value={companySlug}
                onChange={(e) => setCompanySlug(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3 py-2 text-xs"
              >
                <option value="">General Multi-Company Mix</option>
                {['tcs', 'infosys', 'wipro', 'cognizant', 'accenture', 'zoho', 'amazon', 'microsoft', 'deloitte', 'oracle'].map((c) => (
                  <option key={c} value={c}>{c.toUpperCase()}</option>
                ))}
              </select>
              <p className="mt-1 text-[11px] text-amber-500">
                Note: Practice questions are clearly labelled simulated questions, not confidential company test papers.
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-500">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as typeof difficulty)}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3 py-2 text-xs"
              >
                <option value="all">Mixed Difficulty</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500">Negative Marking</label>
              <select
                value={negativeMarking}
                onChange={(e) => setNegativeMarking(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3 py-2 text-xs"
              >
                <option value={0}>No Negative Marking</option>
                <option value={0.25}>-0.25 per wrong answer</option>
              </select>
            </div>
          </div>

          <button
            onClick={startTest}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] py-2.5 text-xs font-semibold text-white hover:opacity-95"
          >
            <Play className="h-4 w-4" /> Start Timed Assessment
          </button>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6">
          <h2 className="font-display text-base font-bold">Recent Assessment History</h2>
          <div className="mt-4 space-y-2.5">
            {history.length === 0 ? (
              <p className="text-xs text-slate-500">No attempts yet. Start your first test on the left.</p>
            ) : (
              history.map((h) => (
                <div key={h._id} className="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-[#0B1120] p-3 text-xs">
                  <div>
                    <p className="font-semibold">{h.title}</p>
                    <p className="text-[11px] text-slate-500">{new Date(h.completedAt).toLocaleString('en-IN')}</p>
                  </div>
                  <span className="font-bold text-[#6366F1]">{h.percentage}%</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
