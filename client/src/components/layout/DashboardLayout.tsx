import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  Briefcase,
  Building2,
  ClipboardCheck,
  Code2,
  Compass,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Send,
  Shield,
  Sparkles,
  Sun,
  UserCheck,
  Users,
  Video,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { apiRequest } from '../../lib/api';

interface NotificationItem {
  _id: string;
  title: string;
  message: string;
  isRead: boolean;
  link?: string;
}

export const DashboardLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Floating AI Personal Career Mentor Drawer
  const [mentorOpen, setMentorOpen] = useState(false);
  const [mentorInput, setMentorInput] = useState('');
  const [mentorLoading, setMentorLoading] = useState(false);
  const [mentorMessages, setMentorMessages] = useState<{ sender: 'user' | 'assistant'; content: string; isDemoMode?: boolean }[]>([
    {
      sender: 'assistant',
      content: 'Hi! I am your CAREERAI Personal Career Mentor. Ask me about your next study task, project ideas, SQL/DSA concepts, or company preparation.',
    },
  ]);

  useEffect(() => {
    apiRequest<{ notifications: NotificationItem[]; unreadCount: number }>('/notifications')
      .then((res) => {
        setNotifications(res.data.notifications);
        setUnreadCount(res.data.unreadCount);
      })
      .catch(() => {});

    apiRequest<{ sender: 'user' | 'assistant'; content: string; isDemoMode?: boolean }[]>('/mentor/history')
      .then((res) => {
        if (res.data.length > 0) {
          setMentorMessages(res.data);
        }
      })
      .catch(() => {});
  }, []);

  const markAllRead = async () => {
    try {
      await apiRequest('/notifications/read-all', { method: 'PATCH' });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {}
  };

  const sendMentorMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mentorInput.trim() || mentorLoading) return;
    const text = mentorInput.trim();
    setMentorInput('');
    setMentorMessages((prev) => [...prev, { sender: 'user', content: text }]);
    setMentorLoading(true);
    try {
      const res = await apiRequest<{ reply: string; isDemoMode: boolean }>('/mentor/chat', {
        method: 'POST',
        body: JSON.stringify({ message: text, history: mentorMessages.slice(-6) }),
      });
      setMentorMessages((prev) => [
        ...prev,
        { sender: 'assistant', content: res.data.reply, isDemoMode: res.data.isDemoMode },
      ]);
    } catch (err) {
      setMentorMessages((prev) => [
        ...prev,
        { sender: 'assistant', content: err instanceof Error ? err.message : 'Mentor temporarily unavailable.' },
      ]);
    } finally {
      setMentorLoading(false);
    }
  };

  const studentNav = [
    { to: '/dashboard', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" />, end: true },
    { to: '/dashboard/careers', label: 'Domains & Roles', icon: <Compass className="h-4 w-4" /> },
    { to: '/dashboard/companies', label: 'Indian Companies', icon: <Building2 className="h-4 w-4" /> },
    { to: '/dashboard/assessments', label: 'Assessments & Sim', icon: <ClipboardCheck className="h-4 w-4" /> },
    { to: '/dashboard/coding', label: 'Coding Arena', icon: <Code2 className="h-4 w-4" /> },
    { to: '/dashboard/resumes', label: 'Resume Intelligence', icon: <FileText className="h-4 w-4" /> },
    { to: '/dashboard/interviews', label: 'AI Video Interview', icon: <Video className="h-4 w-4" /> },
    { to: '/dashboard/gd', label: 'Group Discussion', icon: <Users className="h-4 w-4" /> },
    { to: '/dashboard/market', label: 'Market & Salary', icon: <BarChart3 className="h-4 w-4" /> },
    { to: '/dashboard/reports', label: 'Reports & Learning', icon: <BookOpen className="h-4 w-4" /> },
    { to: '/dashboard/jobs', label: 'Job Tracker', icon: <Briefcase className="h-4 w-4" /> },
    { to: '/dashboard/profile', label: 'Career Profile', icon: <UserCheck className="h-4 w-4" /> },
  ];

  const roleNav =
    user?.role === 'admin'
      ? [{ to: '/dashboard/admin', label: 'Admin Console', icon: <Shield className="h-4 w-4" /> }, ...studentNav]
      : user?.role === 'faculty'
        ? [{ to: '/dashboard/faculty', label: 'Faculty Console', icon: <Users className="h-4 w-4" /> }, ...studentNav]
        : studentNav;

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120] text-[#111827] dark:text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-5 py-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#6366F1] text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="font-display text-base font-extrabold tracking-tight text-[#111827] dark:text-white">
              CAREER<span className="text-[#6366F1]">AI</span>
            </span>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {roleNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-[#6366F1]/10 text-[#6366F1] dark:bg-[#6366F1]/15 dark:text-[#818CF8]'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-[#111827] dark:hover:text-white'
                }`
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-200 dark:border-slate-800 p-3">
          <div className="mb-2 rounded-lg bg-slate-100 dark:bg-[#0B1120] px-3 py-2">
            <p className="truncate text-xs font-semibold text-[#111827] dark:text-white">{user?.fullName}</p>
            <p className="truncate text-[11px] capitalize text-slate-500">{user?.role} Account</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-[#0B1120]/85 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 dark:border-slate-800 p-2 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="hidden text-xs font-medium text-slate-500 dark:text-slate-400 sm:inline">
              Prepare Smarter. Practice Real Interviews. Build Your Career.
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setMentorOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#6366F1] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#4F46E5] transition-colors"
            >
              <Bot className="h-3.5 w-3.5" /> AI Mentor
            </button>

            <div className="relative">
              <button
                onClick={() => setNotifOpen((p) => !p)}
                aria-label="Notifications"
                className="relative rounded-lg border border-slate-200 dark:border-slate-800 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#6366F1] text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-3 shadow-elevated z-50">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                    <span className="text-xs font-semibold">Notifications</span>
                    <button onClick={markAllRead} className="text-[11px] text-[#6366F1] hover:underline">
                      Mark all read
                    </button>
                  </div>
                  <div className="mt-2 max-h-60 space-y-2 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="py-4 text-center text-xs text-slate-500">No notifications yet.</p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n._id}
                          className={`rounded-lg p-2.5 text-xs ${
                            n.isRead ? 'bg-slate-50 dark:bg-[#0B1120]' : 'bg-[#6366F1]/10 border border-[#6366F1]/20'
                          }`}
                        >
                          <p className="font-semibold">{n.title}</p>
                          <p className="mt-0.5 text-slate-500 dark:text-slate-400">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="rounded-lg border border-slate-200 dark:border-slate-800 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Persistent AI Career Mentor Drawer */}
      {mentorOpen && (
        <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-elevated">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-4 py-3.5">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-[#6366F1]" />
              <div>
                <h3 className="font-display text-sm font-bold">AI Personal Career Mentor</h3>
                <p className="text-[11px] text-slate-500">Context-aware guidance from your profile & reports</p>
              </div>
            </div>
            <button onClick={() => setMentorOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            <div className="flex flex-wrap gap-1.5">
              {[
                'Which IT role should I prepare for?',
                'What should I learn today?',
                'How can I improve my coding?',
                'How can I improve my resume?',
              ].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setMentorInput(q)}
                  className="rounded-full border border-[#6366F1]/30 bg-[#6366F1]/10 px-2.5 py-1 text-[10px] font-medium text-[#6366F1] hover:bg-[#6366F1]/20"
                >
                  {q}
                </button>
              ))}
            </div>
            {mentorMessages.map((m, idx) => (
              <div
                key={idx}
                className={`rounded-xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                  m.sender === 'user'
                    ? 'ml-8 bg-[#6366F1] text-white'
                    : 'mr-8 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1120] text-slate-700 dark:text-slate-200'
                }`}
              >
                {m.content}
              </div>
            ))}
          </div>

          <form onSubmit={sendMentorMessage} className="border-t border-slate-200 dark:border-slate-800 p-3 flex gap-2">
            <input
              value={mentorInput}
              onChange={(e) => setMentorInput(e.target.value)}
              placeholder="Ask about roadmap, SQL, projects, or interviews..."
              className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3 py-2 text-xs focus:border-[#6366F1] focus:outline-none"
            />
            <button
              type="submit"
              disabled={mentorLoading}
              className="rounded-lg bg-[#6366F1] px-3 py-2 text-white hover:bg-[#4F46E5] disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
