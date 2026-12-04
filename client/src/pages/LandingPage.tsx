import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Brain,
  Building2,
  Code2,
  FileText,
  Layers,
  Mic,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  TrendingUp,
  Users,
  Video,
  CheckCircle2,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const DOMAINS_PREVIEW = [
  'Software Development',
  'Full-Stack Development',
  'Frontend & Backend',
  'Artificial Intelligence',
  'Data & Analytics',
  'Cybersecurity',
  'Cloud & DevOps',
  'Software Testing & QA',
  'Database & Systems',
  'Mobile Development',
  'Emerging IT Roles',
];

const COMPANIES_PREVIEW = [
  'TCS', 'Infosys', 'Wipro', 'Cognizant', 'Accenture', 'Zoho', 'Freshworks',
  'Amazon', 'Microsoft', 'Google', 'Flipkart', 'Razorpay', 'PhonePe', 'Oracle',
];

export const LandingPage: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#111827] dark:bg-[#0B1120] dark:text-slate-100">
      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-[#0B1120]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#6366F1] text-white shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <span className="font-display text-lg font-extrabold tracking-tight text-[#111827] dark:text-white">
                CAREER<span className="text-[#6366F1]">AI</span>
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300 md:flex">
            <a href="#features" className="hover:text-[#6366F1] transition-colors">Platform</a>
            <a href="#domains" className="hover:text-[#6366F1] transition-colors">12 IT Domains</a>
            <a href="#companies" className="hover:text-[#6366F1] transition-colors">Companies</a>
            <a href="#workflow" className="hover:text-[#6366F1] transition-colors">Journey</a>
            <a href="#faq" className="hover:text-[#6366F1] transition-colors">FAQ</a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="rounded-lg border border-slate-200 dark:border-slate-800 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg bg-[#6366F1] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4F46E5] transition-colors"
              >
                Open Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/auth"
                  className="hidden sm:inline-flex rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/auth?mode=register"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#6366F1] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4F46E5] transition-colors"
                >
                  Start Free <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-20 sm:pt-24 sm:pb-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 rounded-full border border-[#6366F1]/30 bg-[#6366F1]/10 px-3.5 py-1 text-xs font-semibold text-[#6366F1] dark:text-[#818CF8]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              India’s End-to-End AI Placement & Recruitment Simulation Platform
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05 }}
              className="mt-6 font-display text-4xl font-extrabold tracking-tight text-[#111827] dark:text-white sm:text-6xl"
            >
              Prepare Smarter. Practice Real Interviews.{' '}
              <span className="text-[#6366F1]">Build Your Career.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="mt-6 text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg"
            >
              Simulate real Indian IT recruitment processes across 12 domains and 36+ top service & product companies.
              Practice aptitude, sandboxed coding, ATS resume matching, live AI video interviews, and group discussions in one unified workspace.
            </motion.p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/auth?mode=register"
                className="inline-flex items-center gap-2 rounded-xl bg-[#6366F1] px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#4F46E5] transition-all"
              >
                Launch Placement Journey <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/auth"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] px-6 py-3.5 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:border-[#6366F1] transition-all"
              >
                Explore Demo Accounts
              </Link>
            </div>
          </div>

          {/* Product Dashboard Preview Card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="mx-auto mt-14 max-w-5xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 sm:p-6 shadow-elevated"
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-rose-500/80" />
                <span className="h-3 w-3 rounded-full bg-amber-500/80" />
                <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
                <span className="ml-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                  CAREERAI Student Intelligence Workspace — Preview
                </span>
              </div>
              <span className="rounded-md bg-[#06B6D4]/10 px-2.5 py-1 text-xs font-medium text-[#06B6D4]">
                Live MongoDB + AI Engine
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-4">
              {[
                { label: 'Placement Readiness', val: '78 / 100', note: 'Explainable Score' },
                { label: 'Target Role', val: 'Java Full Stack', note: '71+ IT Roles Supported' },
                { label: 'Est. Indian CTC', val: '5.2 – 9.8 LPA', note: 'Bengaluru Benchmark' },
                { label: 'AI Mock Interviews', val: 'Live Video + Voice', note: '7-Rubric Evaluation' },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1120] p-4">
                  <p className="text-xs text-slate-500 dark:text-slate-400">{item.label}</p>
                  <p className="mt-1.5 font-display text-lg font-bold text-[#111827] dark:text-white">{item.val}</p>
                  <p className="mt-1 text-[11px] text-[#6366F1] dark:text-[#818CF8]">{item.note}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Core Modules */}
      <section id="features" className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]/40 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#111827] dark:text-white">
              Everything required for Indian IT campus & off-campus placements
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-400">
              Built as a measurable training engine—every assessment, coding submission, interview, and GD feeds into your weakness detector.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: <Video className="h-5 w-5 text-[#6366F1]" />,
                title: 'AI Live Video & Voice Interviews',
                desc: 'Browser camera & microphone integration, speech-to-text, adaptive follow-up questions, and 7-rubric scoring with transparent camera-free fallback.',
              },
              {
                icon: <Users className="h-5 w-5 text-[#06B6D4]" />,
                title: 'AI & Real-Student Group Discussions',
                desc: 'Debate with 4 distinct AI personas + 1 AI moderator, or join real-time Socket.IO / WebRTC rooms with fellow students.',
              },
              {
                icon: <Code2 className="h-5 w-5 text-[#10B981]" />,
                title: 'Sandboxed Monaco Coding Arena',
                desc: 'Practice Java, Python, C, C++, and JavaScript with custom & hidden test cases executed safely outside the main server.',
              },
              {
                icon: <FileText className="h-5 w-5 text-[#F59E0B]" />,
                title: 'AI Resume Intelligence & JD Match',
                desc: 'Upload PDF or DOCX resumes for section parsing, explainable ATS scoring, missing keyword detection, and version comparison.',
              },
              {
                icon: <Building2 className="h-5 w-5 text-[#6366F1]" />,
                title: '36+ Indian Company Simulators',
                desc: 'Dedicated tracks for TCS, Infosys, Wipro, Zoho, Amazon, Microsoft, Flipkart, Razorpay, and more with clearly labelled simulated rounds.',
              },
              {
                icon: <TrendingUp className="h-5 w-5 text-[#06B6D4]" />,
                title: 'Indian Salary & Market Intelligence',
                desc: 'City-wise CTC benchmarks (Bengaluru, Hyderabad, Chennai, Pune, NCR) and explainable readiness diagnostics.',
              },
            ].map((f) => (
              <div
                key={f.title}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0B1120] p-6 transition-all hover:border-[#6366F1]/40"
              >
                <div className="inline-flex rounded-lg bg-white dark:bg-[#111827] p-2.5 shadow-card border border-slate-200 dark:border-slate-800">
                  {f.icon}
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-[#111827] dark:text-white">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12 Domains & Companies */}
      <section id="domains" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#6366F1]">
                <Layers className="h-4 w-4" /> 12 Career Domains • 71+ Job Roles
              </div>
              <h2 className="mt-2 font-display text-3xl font-bold text-[#111827] dark:text-white">
                Beyond just MERN or Java
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Explore structured learning roadmaps, required skills, certifications, and salary estimates across every major Indian IT career track.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {DOMAINS_PREVIEW.map((d) => (
                  <span
                    key={d}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    {d}
                  </span>
                ))}
              </div>
            </div>

            <div id="companies">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#06B6D4]">
                <Building2 className="h-4 w-4" /> Service, Consulting & Product Companies
              </div>
              <h2 className="mt-2 font-display text-3xl font-bold text-[#111827] dark:text-white">
                Verified & Transparent Company Intelligence
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Every company profile clearly distinguishes verified career portal details, historical recruitment patterns, and estimated compensation benchmarks.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {COMPANIES_PREVIEW.map((c) => (
                  <span
                    key={c}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] px-3 py-1.5 text-xs font-semibold text-[#111827] dark:text-slate-200"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow & Sample Testimonials */}
      <section id="workflow" className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]/40 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center font-display text-3xl font-bold text-[#111827] dark:text-white">
            Your 4-Step Placement Readiness Workflow
          </h2>
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { step: '01', title: 'Discover & Assess', desc: 'Complete your profile and initial diagnostic across aptitude, coding, and CS fundamentals.' },
              { step: '02', title: 'Train & Build', desc: 'Follow your 30/60/90-day roadmap, solve coding problems, and refine your ATS resume.' },
              { step: '03', title: 'Simulate Real Rounds', desc: 'Attend AI live video interviews, group discussions, and company-specific mock drives.' },
              { step: '04', title: 'Fix Weaknesses & Apply', desc: 'Download PDF mistake reports, track job applications, and target high-match roles.' },
            ].map((w) => (
              <div key={w.step} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0B1120] p-6">
                <span className="font-display text-2xl font-extrabold text-[#6366F1]">{w.step}</span>
                <h3 className="mt-3 font-display text-base font-bold text-[#111827] dark:text-white">{w.title}</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{w.desc}</p>
              </div>
            ))}
          </div>

          {/* Sample Testimonials (Clearly Labelled) */}
          <div className="mt-16">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="font-display text-xl font-bold text-[#111827] dark:text-white">Student & Placement Cell Feedback</h3>
              <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-600 dark:text-amber-300">
                Sample Illustrative Testimonials
              </span>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
              {[
                {
                  quote: 'The AI Video Interview follow-ups and PDF weakness report helped me fix my SQL indexing and OOP explanations before campus drives.',
                  author: 'Sample Student — B.Tech CSE, Chennai',
                },
                {
                  quote: 'Practising Group Discussions with four contrasting AI personas removed my hesitation in speaking with structured points.',
                  author: 'Sample Student — MCA, Bengaluru',
                },
                {
                  quote: 'The faculty dashboard gives our T&P cell clear department-wise readiness visibility without manual spreadsheets.',
                  author: 'Sample Placement Coordinator — Hyderabad',
                },
              ].map((t, i) => (
                <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0B1120] p-5">
                  <p className="text-sm italic text-slate-600 dark:text-slate-300">“{t.quote}”</p>
                  <p className="mt-4 text-xs font-semibold text-slate-500 dark:text-slate-400">— {t.author}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center font-display text-2xl font-bold text-[#111827] dark:text-white">Frequently Asked Questions</h2>
          <div className="mt-8 space-y-4">
            {[
              {
                q: 'Does CAREERAI require paid AI API keys to run?',
                a: 'No. CAREERAI includes a provider abstraction layer with a clearly labelled deterministic Demo Mode out of the box. You can optionally connect Gemini, OpenAI, or Groq keys in .env.',
              },
              {
                q: 'Are company questions and salary ranges guaranteed or fabricated?',
                a: 'Never. Every company profile and salary range clearly labels verified portal links, historical recruitment patterns, simulated practice questions, and estimated benchmarks.',
              },
              {
                q: 'Is my camera or microphone recorded without permission?',
                a: 'No. Camera and microphone access requires explicit browser permission and consent, and a camera-free text/voice mode is always available.',
              },
            ].map((item) => (
              <div key={item.q} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
                <h3 className="font-display text-sm font-semibold text-[#111827] dark:text-white flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#10B981]" /> {item.q}
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#6366F1]" />
            <span className="font-display text-sm font-bold text-[#111827] dark:text-white">CAREERAI</span>
            <span className="text-xs text-slate-500">• Prepare Smarter. Practice Real Interviews. Build Your Career.</span>
          </div>
          <p className="text-xs text-slate-500">© {new Date().getFullYear()} CAREERAI Platform. Built for Indian Students & Fresh Graduates.</p>
        </div>
      </footer>
    </div>
  );
};
