import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import { AuthRequest, requireAuth, requireRole } from '../middleware/auth';
import { User } from '../models/User';
import { StudentProfile } from '../models/StudentProfile';
import { Company } from '../models/Company';
import { Domain } from '../models/Domain';
import { JobRole } from '../models/JobRole';
import { Question } from '../models/Question';
import { AssessmentAttempt } from '../models/AssessmentAttempt';
import { CodingSubmission } from '../models/CodingSubmission';
import { InterviewSession } from '../models/InterviewSession';
import { PerformanceReport } from '../models/PerformanceReport';
import { AuditLog } from '../models/AuditLog';
import { getAIProvider, setRuntimeAIProvider } from '../services/ai';
import { logAudit } from '../middleware/audit';
import { AppError } from '../middleware/error';

const router = Router();

// --- FACULTY ENDPOINTS ---
router.get('/faculty/overview', requireAuth, requireRole('faculty', 'admin'), async (_req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [students, profiles, attempts, codingSubs, interviews, reports] = await Promise.all([
      User.find({ role: 'student' }).select('fullName email isActive createdAt').limit(100),
      StudentProfile.find().limit(100),
      AssessmentAttempt.find().sort({ completedAt: -1 }).limit(100),
      CodingSubmission.find().limit(100),
      InterviewSession.find({ status: 'completed' }).limit(100),
      PerformanceReport.find().sort({ generatedAt: -1 }).limit(50),
    ]);

    const profileMap = new Map(profiles.map((p) => [p.userId.toString(), p]));
    const deptStats: Record<string, { count: number; totalReadiness: number }> = {};
    const weakTopicCount: Record<string, number> = {};

    for (const a of attempts) {
      if (a.topicBreakdown) {
        for (const [topic, stats] of Object.entries(a.topicBreakdown)) {
          if (stats && stats.percentage < 60) {
            weakTopicCount[topic] = (weakTopicCount[topic] || 0) + 1;
          }
        }
      }
    }

    const studentRows = students.map((s) => {
      const p = profileMap.get(s._id.toString());
      const dept = p?.department || 'Unassigned';
      if (!deptStats[dept]) deptStats[dept] = { count: 0, totalReadiness: 0 };
      deptStats[dept].count += 1;
      deptStats[dept].totalReadiness += p?.readinessScore || 0;
      return {
        id: s._id,
        fullName: s.fullName,
        email: s.email,
        college: p?.college || '',
        department: dept,
        graduationYear: p?.graduationYear || 2027,
        readinessScore: p?.readinessScore || 0,
        selectedRoleSlug: p?.selectedRoleSlug || 'Not selected',
      };
    });

    const departmentPerformance = Object.entries(deptStats).map(([department, v]) => ({
      department,
      students: v.count,
      avgReadiness: Math.round(v.totalReadiness / Math.max(1, v.count)),
    }));

    const aptitudeAvg = attempts.length
      ? Math.round(attempts.reduce((s, a) => s + a.percentage, 0) / attempts.length)
      : 0;
    const codingPassRate = codingSubs.length
      ? Math.round((codingSubs.filter((c) => c.status === 'accepted').length / codingSubs.length) * 100)
      : 0;
    const interviewAvg = interviews.length
      ? Math.round(interviews.reduce((s, i) => s + (i.evaluation?.overallScore || 0), 0) / interviews.length)
      : 0;

    res.json({
      success: true,
      data: {
        totalStudents: students.length,
        totalAssessments: attempts.length,
        batchMetrics: {
          aptitudeAvg,
          codingPassRate,
          interviewAvg,
        },
        weakTopics: Object.entries(weakTopicCount)
          .map(([topic, count]) => ({ topic, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 6),
        departmentPerformance,
        students: studentRows,
        recentReports: reports.slice(0, 10),
      },
    });
  } catch (err) {
    next(err);
  }
});

// --- ADMIN ENDPOINTS ---
router.get('/admin/analytics', requireAuth, requireRole('admin'), async (_req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [usersCount, studentsCount, facultyCount, companiesCount, rolesCount, questionsCount, attemptsCount, logs] =
      await Promise.all([
        User.countDocuments(),
        User.countDocuments({ role: 'student' }),
        User.countDocuments({ role: 'faculty' }),
        Company.countDocuments(),
        JobRole.countDocuments(),
        Question.countDocuments(),
        AssessmentAttempt.countDocuments(),
        AuditLog.find().sort({ createdAt: -1 }).limit(20),
      ]);

    res.json({
      success: true,
      data: {
        counts: {
          users: usersCount,
          students: studentsCount,
          faculty: facultyCount,
          companies: companiesCount,
          roles: rolesCount,
          questions: questionsCount,
          assessmentAttempts: attemptsCount,
        },
        aiProvider: getAIProvider().getStatus(),
        recentAuditLogs: logs,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/admin/users', requireAuth, requireRole('admin'), async (_req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const users = await User.find().sort({ createdAt: -1 }).limit(100);
    res.json({ success: true, data: users });
  } catch (err) {
    next(err);
  }
});

router.patch('/admin/users/:id', requireAuth, requireRole('admin'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = z
      .object({
        role: z.enum(['student', 'faculty', 'admin']).optional(),
        isActive: z.boolean().optional(),
      })
      .parse(req.body);

    const user = await User.findByIdAndUpdate(req.params.id, { $set: data }, { new: true });
    if (!user) throw new AppError('User not found.', 404);

    await logAudit({
      userId: req.user!.userId,
      action: 'ADMIN_UPDATE_USER',
      resource: 'User',
      resourceId: String(req.params.id),
      req,
      details: data,
    });

    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
});

router.post('/admin/companies', requireAuth, requireRole('admin'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const schema = z.object({
      slug: z.string().min(2),
      name: z.string().min(2),
      industry: z.string().min(2),
      website: z.string().url(),
      businessCategory: z.enum(['service', 'product', 'consulting']),
      mainHiringRoles: z.array(z.string()).default([]),
      requiredTechnicalSkills: z.array(z.string()).default([]),
      locations: z.array(z.string()).default([]),
    });
    const data = schema.parse(req.body);
    const company = await Company.create(data);
    await logAudit({ userId: req.user!.userId, action: 'CREATE_COMPANY', resource: 'Company', resourceId: company.slug, req });
    res.status(201).json({ success: true, data: company });
  } catch (err) {
    next(err);
  }
});

router.post('/admin/domains', requireAuth, requireRole('admin'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const schema = z.object({
      slug: z.string().min(2),
      name: z.string().min(2),
      description: z.string().min(5),
    });
    const data = schema.parse(req.body);
    const domain = await Domain.create(data);
    await logAudit({ userId: req.user!.userId, action: 'CREATE_DOMAIN', resource: 'Domain', resourceId: domain.slug, req });
    res.status(201).json({ success: true, data: domain });
  } catch (err) {
    next(err);
  }
});

router.post('/admin/questions', requireAuth, requireRole('admin', 'faculty'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const schema = z.object({
      type: z.enum(['aptitude', 'logical', 'verbal', 'technical', 'output_prediction', 'find_error', 'scenario']),
      category: z.string().min(2),
      topic: z.string().min(2),
      difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
      prompt: z.string().min(5),
      options: z.array(z.string()).min(2),
      correctOptionIndex: z.number().int().min(0),
      explanation: z.string().min(3),
    });
    const data = schema.parse(req.body);
    const question = await Question.create({ ...data, isSimulated: true });
    res.status(201).json({ success: true, data: question });
  } catch (err) {
    next(err);
  }
});

router.post('/admin/ai-provider', requireAuth, requireRole('admin'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { provider } = z.object({ provider: z.enum(['demo', 'gemini', 'openai', 'groq']) }).parse(req.body);
    setRuntimeAIProvider(provider);
    await logAudit({ userId: req.user!.userId, action: 'SET_AI_PROVIDER', resource: 'Config', req, details: { provider } });
    res.json({ success: true, data: getAIProvider().getStatus() });
  } catch (err) {
    next(err);
  }
});

export default router;
