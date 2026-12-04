import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Loader2, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

const registerSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['student', 'faculty']),
  college: z.string().optional(),
  department: z.string().optional(),
  graduationYear: z.coerce.number().min(2020).max(2032).optional(),
  cgpaOrPercentage: z.coerce.number().min(0).max(100).optional(),
});

type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

export const AuthPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState<'login' | 'register'>(searchParams.get('mode') === 'register' ? 'register' : 'login');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login, register: registerUser } = useAuth();
  const navigate = useNavigate();

  const loginForm = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });
  const regForm = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: 'student', graduationYear: 2027, department: 'Computer Science & Engineering' },
  });

  const handleLogin = async (data: LoginForm) => {
    setErrorMsg('');
    setSubmitting(true);
    try {
      const user = await login(data.email, data.password);
      if (user.role === 'admin') navigate('/dashboard/admin');
      else if (user.role === 'faculty') navigate('/dashboard/faculty');
      else navigate('/dashboard');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (data: RegisterForm) => {
    setErrorMsg('');
    setSubmitting(true);
    try {
      const user = await registerUser(data);
      if (user.role === 'faculty') navigate('/dashboard/faculty');
      else navigate('/dashboard');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (email: string) => {
    setMode('login');
    loginForm.setValue('email', email);
    loginForm.setValue('password', 'Password@123');
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#F8FAFC] dark:bg-[#0B1120] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#6366F1]">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
        </Link>

        <div className="mt-4 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#6366F1] text-white">
            <Sparkles className="h-5 w-5" />
          </div>
          <span className="font-display text-xl font-extrabold text-[#111827] dark:text-white">
            CAREER<span className="text-[#6366F1]">AI</span>
          </span>
        </div>

        <div className="mt-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 sm:p-8 shadow-elevated">
          <div className="flex rounded-lg bg-slate-100 dark:bg-[#0B1120] p-1">
            <button
              type="button"
              onClick={() => { setMode('login'); setErrorMsg(''); }}
              className={`flex-1 rounded-md py-2 text-xs font-semibold transition-all ${
                mode === 'login' ? 'bg-white dark:bg-[#1E293B] text-[#111827] dark:text-white shadow-sm' : 'text-slate-500'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setErrorMsg(''); }}
              className={`flex-1 rounded-md py-2 text-xs font-semibold transition-all ${
                mode === 'register' ? 'bg-white dark:bg-[#1E293B] text-[#111827] dark:text-white shadow-sm' : 'text-slate-500'
              }`}
            >
              Create Account
            </button>
          </div>

          {errorMsg && (
            <div className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-600 dark:text-rose-300">
              {errorMsg}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={loginForm.handleSubmit(handleLogin)} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Email</label>
                <input
                  type="email"
                  {...loginForm.register('email')}
                  placeholder="you@college.edu.in"
                  className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3.5 py-2 text-sm text-[#111827] dark:text-white focus:border-[#6366F1] focus:outline-none"
                />
                {loginForm.formState.errors.email && (
                  <p className="mt-1 text-xs text-rose-500">{loginForm.formState.errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Password</label>
                <input
                  type="password"
                  {...loginForm.register('password')}
                  placeholder="••••••••"
                  className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3.5 py-2 text-sm text-[#111827] dark:text-white focus:border-[#6366F1] focus:outline-none"
                />
                {loginForm.formState.errors.password && (
                  <p className="mt-1 text-xs text-rose-500">{loginForm.formState.errors.password.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#6366F1] py-2.5 text-sm font-semibold text-white hover:bg-[#4F46E5] disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Sign In to CAREERAI
              </button>

              <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">Quick Demo Credentials</p>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {[
                    { label: 'Student', email: 'student@careerai.in' },
                    { label: 'Faculty', email: 'faculty@careerai.in' },
                    { label: 'Admin', email: 'admin@careerai.in' },
                  ].map((d) => (
                    <button
                      key={d.label}
                      type="button"
                      onClick={() => fillDemo(d.email)}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 px-2 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-[#6366F1]"
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={regForm.handleSubmit(handleRegister)} className="mt-6 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Full Name</label>
                <input
                  {...regForm.register('fullName')}
                  placeholder="Priya Nair"
                  className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3.5 py-2 text-sm text-[#111827] dark:text-white focus:border-[#6366F1] focus:outline-none"
                />
                {regForm.formState.errors.fullName && (
                  <p className="mt-1 text-xs text-rose-500">{regForm.formState.errors.fullName.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Role</label>
                  <select
                    {...regForm.register('role')}
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3 py-2 text-sm text-[#111827] dark:text-white focus:border-[#6366F1] focus:outline-none"
                  >
                    <option value="student">Student / Job Seeker</option>
                    <option value="faculty">Faculty / T&P Officer</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Grad Year</label>
                  <input
                    type="number"
                    {...regForm.register('graduationYear')}
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3 py-2 text-sm text-[#111827] dark:text-white focus:border-[#6366F1] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Email</label>
                <input
                  type="email"
                  {...regForm.register('email')}
                  placeholder="priya@college.edu.in"
                  className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3.5 py-2 text-sm text-[#111827] dark:text-white focus:border-[#6366F1] focus:outline-none"
                />
                {regForm.formState.errors.email && (
                  <p className="mt-1 text-xs text-rose-500">{regForm.formState.errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">College / Institution</label>
                <input
                  {...regForm.register('college')}
                  placeholder="Anna University / NIT / VIT"
                  className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3.5 py-2 text-sm text-[#111827] dark:text-white focus:border-[#6366F1] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Password (min 8 chars)</label>
                <input
                  type="password"
                  {...regForm.register('password')}
                  placeholder="••••••••"
                  className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3.5 py-2 text-sm text-[#111827] dark:text-white focus:border-[#6366F1] focus:outline-none"
                />
                {regForm.formState.errors.password && (
                  <p className="mt-1 text-xs text-rose-500">{regForm.formState.errors.password.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#6366F1] py-2.5 text-sm font-semibold text-white hover:bg-[#4F46E5] disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Create CAREERAI Account
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
