import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { StudentProfile } from '../models/StudentProfile';
import { FacultyProfile } from '../models/FacultyProfile';
import { SalaryDataset } from '../models/SalaryDataset';
import { JobListing } from '../models/JobListing';
import { PlacementRecord } from '../models/PlacementRecord';

const SALARY_DATA = [
  { roleSlug: 'software-engineer', roleTitle: 'Software Engineer', domainSlug: 'software-development', city: 'Bengaluru', experienceLevel: 'fresher', fixedMinLPA: 5.0, fixedMaxLPA: 12.0, variableMaxLPA: 2.0, totalMedianLPA: 8.5, sampleSize: 420, source: 'Sample Indian IT Benchmark Dataset (2025-2026)', confidenceLevel: 'medium', isSampleData: true },
  { roleSlug: 'software-engineer', roleTitle: 'Software Engineer', domainSlug: 'software-development', city: 'Hyderabad', experienceLevel: 'fresher', fixedMinLPA: 4.5, fixedMaxLPA: 11.0, variableMaxLPA: 1.5, totalMedianLPA: 7.8, sampleSize: 310, source: 'Sample Indian IT Benchmark Dataset (2025-2026)', confidenceLevel: 'medium', isSampleData: true },
  { roleSlug: 'software-engineer', roleTitle: 'Software Engineer', domainSlug: 'software-development', city: 'Chennai', experienceLevel: 'fresher', fixedMinLPA: 4.0, fixedMaxLPA: 9.5, variableMaxLPA: 1.2, totalMedianLPA: 6.5, sampleSize: 280, source: 'Sample Indian IT Benchmark Dataset (2025-2026)', confidenceLevel: 'medium', isSampleData: true },
  { roleSlug: 'java-full-stack-developer', roleTitle: 'Java Full Stack Developer', domainSlug: 'full-stack-development', city: 'Pune', experienceLevel: 'fresher', fixedMinLPA: 4.2, fixedMaxLPA: 8.5, variableMaxLPA: 1.0, totalMedianLPA: 6.0, sampleSize: 250, source: 'Sample Indian IT Benchmark Dataset (2025-2026)', confidenceLevel: 'estimated', isSampleData: true },
  { roleSlug: 'mern-stack-developer', roleTitle: 'MERN Stack Developer', domainSlug: 'full-stack-development', city: 'Bengaluru', experienceLevel: 'fresher', fixedMinLPA: 4.5, fixedMaxLPA: 9.5, variableMaxLPA: 1.0, totalMedianLPA: 6.8, sampleSize: 190, source: 'Sample Indian IT Benchmark Dataset (2025-2026)', confidenceLevel: 'estimated', isSampleData: true },
  { roleSlug: 'data-analyst', roleTitle: 'Data Analyst', domainSlug: 'data-and-analytics', city: 'Gurugram', experienceLevel: 'fresher', fixedMinLPA: 4.0, fixedMaxLPA: 8.0, variableMaxLPA: 0.8, totalMedianLPA: 5.8, sampleSize: 210, source: 'Sample Indian IT Benchmark Dataset (2025-2026)', confidenceLevel: 'estimated', isSampleData: true },
  { roleSlug: 'ai-engineer', roleTitle: 'AI Engineer', domainSlug: 'artificial-intelligence', city: 'Bengaluru', experienceLevel: 'fresher', fixedMinLPA: 7.0, fixedMaxLPA: 16.0, variableMaxLPA: 2.5, totalMedianLPA: 11.5, sampleSize: 140, source: 'Sample Indian IT Benchmark Dataset (2025-2026)', confidenceLevel: 'estimated', isSampleData: true },
  { roleSlug: 'devops-engineer', roleTitle: 'DevOps Engineer', domainSlug: 'cloud-and-devops', city: 'Hyderabad', experienceLevel: '1-3', fixedMinLPA: 8.0, fixedMaxLPA: 15.0, variableMaxLPA: 2.0, totalMedianLPA: 11.0, sampleSize: 175, source: 'Sample Indian IT Benchmark Dataset (2025-2026)', confidenceLevel: 'estimated', isSampleData: true },
  { roleSlug: 'security-analyst', roleTitle: 'Security Analyst', domainSlug: 'cybersecurity', city: 'Chennai', experienceLevel: 'fresher', fixedMinLPA: 4.5, fixedMaxLPA: 8.5, variableMaxLPA: 1.0, totalMedianLPA: 6.2, sampleSize: 120, source: 'Sample Indian IT Benchmark Dataset (2025-2026)', confidenceLevel: 'estimated', isSampleData: true },
];

const JOB_LISTINGS_SEED = [
  {
    companySlug: 'tcs',
    companyName: 'Tata Consultancy Services (TCS)',
    title: 'TCS Ninja / Digital — Associate System Engineer',
    domainSlug: 'software-development',
    roleSlug: 'associate-software-engineer',
    location: 'Chennai',
    experienceLevel: 'fresher',
    salaryMinLPA: 3.36,
    salaryMaxLPA: 7.0,
    requiredSkills: ['Java', 'Python', 'SQL', 'OOP'],
    description: 'Entry-level software engineering track for 2026/2027 engineering graduates across India.',
    applyUrl: 'https://www.tcs.com/careers',
    source: 'Official Career Portal Reference (Sample Listing)',
    isSampleListing: true,
  },
  {
    companySlug: 'infosys',
    companyName: 'Infosys',
    title: 'Specialist Programmer (SP) — Campus & Off-Campus',
    domainSlug: 'software-development',
    roleSlug: 'software-engineer',
    location: 'Bengaluru',
    experienceLevel: 'fresher',
    salaryMinLPA: 6.25,
    salaryMaxLPA: 9.5,
    requiredSkills: ['Data Structures', 'Algorithms', 'Java', 'Python', 'SQL'],
    description: 'High-impact engineering role focused on full-stack and backend digital platforms.',
    applyUrl: 'https://www.infosys.com/careers/',
    source: 'Official Career Portal Reference (Sample Listing)',
    isSampleListing: true,
  },
  {
    companySlug: 'zoho',
    companyName: 'Zoho Corporation',
    title: 'Software Developer — Zoho SaaS Suite',
    domainSlug: 'full-stack-development',
    roleSlug: 'software-engineer',
    location: 'Chennai',
    experienceLevel: 'fresher',
    salaryMinLPA: 5.5,
    salaryMaxLPA: 8.5,
    requiredSkills: ['C', 'C++', 'Java', 'Data Structures', 'SQL'],
    description: 'Build scalable SaaS products in Chennai with strong focus on core problem solving.',
    applyUrl: 'https://www.zoho.com/careers/',
    source: 'Official Career Portal Reference (Sample Listing)',
    isSampleListing: true,
  },
  {
    companySlug: 'amazon',
    companyName: 'Amazon India',
    title: 'Software Development Engineer I (SDE-1)',
    domainSlug: 'software-development',
    roleSlug: 'software-development-engineer',
    location: 'Hyderabad',
    experienceLevel: '0-1',
    salaryMinLPA: 15.0,
    salaryMaxLPA: 26.0,
    requiredSkills: ['Data Structures', 'Algorithms', 'Java', 'System Design', 'AWS'],
    description: 'Design and build distributed retail and AWS cloud services at scale.',
    applyUrl: 'https://www.amazon.jobs/en/locations/india',
    source: 'Official Career Portal Reference (Sample Listing)',
    isSampleListing: true,
  },
  {
    companySlug: 'razorpay',
    companyName: 'Razorpay',
    title: 'Full Stack Engineer (React + Node.js / Go)',
    domainSlug: 'full-stack-development',
    roleSlug: 'mern-stack-developer',
    location: 'Bengaluru',
    experienceLevel: '0-1',
    salaryMinLPA: 14.0,
    salaryMaxLPA: 21.0,
    requiredSkills: ['React', 'TypeScript', 'Node.js', 'SQL', 'REST APIs'],
    description: 'Develop payment checkout and merchant dashboard experiences.',
    applyUrl: 'https://razorpay.com/jobs/',
    source: 'Official Career Portal Reference (Sample Listing)',
    isSampleListing: true,
  },
  {
    companySlug: 'deloitte',
    companyName: 'Deloitte India / USI',
    title: 'Analyst — Data & Analytics',
    domainSlug: 'data-and-analytics',
    roleSlug: 'data-analyst',
    location: 'Hyderabad',
    experienceLevel: 'fresher',
    salaryMinLPA: 4.5,
    salaryMaxLPA: 7.6,
    requiredSkills: ['SQL', 'Python', 'Power BI', 'Statistics'],
    description: 'Deliver BI dashboards and data insights for enterprise consulting clients.',
    applyUrl: 'https://www2.deloitte.com/in/en/careers.html',
    source: 'Official Career Portal Reference (Sample Listing)',
    isSampleListing: true,
  },
  {
    companySlug: 'cisco',
    companyName: 'Cisco India',
    title: 'Security & Network Software Engineer',
    domainSlug: 'cybersecurity',
    roleSlug: 'security-engineer',
    location: 'Bengaluru',
    experienceLevel: 'fresher',
    salaryMinLPA: 10.0,
    salaryMaxLPA: 16.0,
    requiredSkills: ['C', 'Python', 'Computer Networks', 'Linux', 'OWASP'],
    description: 'Work on enterprise network security and threat defense platforms.',
    applyUrl: 'https://jobs.cisco.com/',
    source: 'Official Career Portal Reference (Sample Listing)',
    isSampleListing: true,
  },
];

export async function seedMarketAndUsers() {
  if ((await SalaryDataset.countDocuments()) === 0) {
    await SalaryDataset.insertMany(SALARY_DATA);
  }
  if ((await JobListing.countDocuments()) === 0) {
    await JobListing.insertMany(JOB_LISTINGS_SEED);
  }
  if ((await PlacementRecord.countDocuments()) === 0) {
    await PlacementRecord.insertMany([
      { college: 'Sample Engineering Institute', graduationYear: 2025, companyName: 'TCS', roleTitle: 'Digital Engineer', packageLPA: 7.0, domainSlug: 'software-development', isVerified: false, source: 'Sample Placement Dataset' },
      { college: 'Sample Engineering Institute', graduationYear: 2025, companyName: 'Zoho', roleTitle: 'Software Developer', packageLPA: 7.5, domainSlug: 'full-stack-development', isVerified: false, source: 'Sample Placement Dataset' },
      { college: 'Sample Engineering Institute', graduationYear: 2025, companyName: 'Amazon', roleTitle: 'SDE-1', packageLPA: 22.0, domainSlug: 'software-development', isVerified: false, source: 'Sample Placement Dataset' },
    ]);
  }

  const demoPasswordHash = await bcrypt.hash('Password@123', 10);

  // Demo Student
  let student = await User.findOne({ email: 'student@careerai.in' });
  if (!student) {
    student = await User.create({
      fullName: 'Aarav Sharma',
      email: 'student@careerai.in',
      passwordHash: demoPasswordHash,
      role: 'student',
      isEmailVerified: true,
    });
    await StudentProfile.create({
      userId: student._id,
      college: 'National Institute of Technology',
      degree: 'B.Tech',
      department: 'Computer Science & Engineering',
      graduationYear: 2027,
      cgpaOrPercentage: 8.6,
      programmingLanguages: ['Java', 'Python', 'TypeScript'],
      technicalSkills: ['Java', 'React', 'Node.js', 'SQL', 'MongoDB', 'Data Structures'],
      projects: [
        {
          title: 'Campus Placement Portal',
          description: 'Built a full-stack placement tracking system with React and Node.js.',
          techStack: ['React', 'Node.js', 'MongoDB'],
        },
      ],
      preferredLocations: ['Bengaluru', 'Hyderabad', 'Chennai'],
      expectedSalaryLPA: 8,
      selectedDomainSlug: 'full-stack-development',
      selectedRoleSlug: 'java-full-stack-developer',
      readinessScore: 68,
      streakDays: 5,
      totalLearningHours: 14.5,
    });
  }

  // Demo Faculty
  let faculty = await User.findOne({ email: 'faculty@careerai.in' });
  if (!faculty) {
    faculty = await User.create({
      fullName: 'Dr. Kavitha Nair',
      email: 'faculty@careerai.in',
      passwordHash: demoPasswordHash,
      role: 'faculty',
      isEmailVerified: true,
    });
    await FacultyProfile.create({
      userId: faculty._id,
      college: 'National Institute of Technology',
      department: 'Training & Placement Cell',
      designation: 'Placement Officer',
      employeeId: 'TPO-2026-01',
    });
  }

  // Demo Admin
  let admin = await User.findOne({ email: 'admin@careerai.in' });
  if (!admin) {
    admin = await User.create({
      fullName: 'CAREERAI Administrator',
      email: 'admin@careerai.in',
      passwordHash: demoPasswordHash,
      role: 'admin',
      isEmailVerified: true,
    });
  }

  return {
    salaries: await SalaryDataset.countDocuments(),
    jobs: await JobListing.countDocuments(),
    users: await User.countDocuments(),
  };
}
