import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { LoadingSpinner } from '../components/ui/BadgesAndCards';

export const ProfilePage: React.FC = () => {
  const [college, setCollege] = useState('');
  const [degree, setDegree] = useState('');
  const [department, setDepartment] = useState('');
  const [graduationYear, setGraduationYear] = useState(2027);
  const [cgpa, setCgpa] = useState(0);
  const [languages, setLanguages] = useState('');
  const [skills, setSkills] = useState('');
  const [locations, setLocations] = useState('');
  const [expectedSalary, setExpectedSalary] = useState(6);
  const [savedMsg, setSavedMsg] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{
      profile: {
        college: string;
        degree: string;
        department: string;
        graduationYear: number;
        cgpaOrPercentage: number;
        programmingLanguages: string[];
        technicalSkills: string[];
        preferredLocations: string[];
        expectedSalaryLPA: number;
      };
    }>('/profile/student')
      .then((res) => {
        const p = res.data.profile;
        setCollege(p.college || '');
        setDegree(p.degree || '');
        setDepartment(p.department || '');
        setGraduationYear(p.graduationYear || 2027);
        setCgpa(p.cgpaOrPercentage || 0);
        setLanguages((p.programmingLanguages || []).join(', '));
        setSkills((p.technicalSkills || []).join(', '));
        setLocations((p.preferredLocations || []).join(', '));
        setExpectedSalary(p.expectedSalaryLPA || 6);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMsg('');
    await apiRequest('/profile/student', {
      method: 'PUT',
      body: JSON.stringify({
        college,
        degree,
        department,
        graduationYear: Number(graduationYear),
        cgpaOrPercentage: Number(cgpa),
        programmingLanguages: languages.split(',').map((s) => s.trim()).filter(Boolean),
        technicalSkills: skills.split(',').map((s) => s.trim()).filter(Boolean),
        preferredLocations: locations.split(',').map((s) => s.trim()).filter(Boolean),
        expectedSalaryLPA: Number(expectedSalary),
      }),
    });
    setSavedMsg('Career profile saved to MongoDB.');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  if (loading) return <LoadingSpinner label="Loading your career profile..." />;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Student Career Profile</h1>
        <p className="mt-1 text-sm text-slate-500">
          Keep your academic details, technical skills, and location preferences updated for accurate AI recommendations.
        </p>
      </div>

      {savedMsg && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-500">
          {savedMsg}
        </div>
      )}

      <form onSubmit={handleSave} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-500">College / University</label>
            <input value={college} onChange={(e) => setCollege(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500">Degree</label>
            <input value={degree} onChange={(e) => setDegree(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500">Department</label>
            <input value={department} onChange={(e) => setDepartment(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3 py-2 text-xs" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-500">Grad Year</label>
              <input type="number" value={graduationYear} onChange={(e) => setGraduationYear(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500">CGPA / %</label>
              <input type="number" step="0.1" value={cgpa} onChange={(e) => setCgpa(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3 py-2 text-xs" />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-500">Programming Languages (comma-separated)</label>
          <input value={languages} onChange={(e) => setLanguages(e.target.value)} placeholder="Java, Python, TypeScript" className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3 py-2 text-xs" />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-500">Technical Skills (comma-separated)</label>
          <input value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="React, Node.js, Spring Boot, SQL, Docker" className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3 py-2 text-xs" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-500">Preferred Indian Locations</label>
            <input value={locations} onChange={(e) => setLocations(e.target.value)} placeholder="Bengaluru, Hyderabad, Chennai" className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500">Expected Salary (LPA)</label>
            <input type="number" value={expectedSalary} onChange={(e) => setExpectedSalary(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-3 py-2 text-xs" />
          </div>
        </div>

        <button type="submit" className="inline-flex items-center gap-2 rounded-lg bg-[#6366F1] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#4F46E5]">
          <Save className="h-4 w-4" /> Save Profile
        </button>
      </form>
    </div>
  );
};
