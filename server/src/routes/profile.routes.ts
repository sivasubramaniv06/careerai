import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import { AuthRequest, requireAuth, requireRole } from '../middleware/auth';
import { StudentProfile } from '../models/StudentProfile';
import { AssessmentAttempt } from '../models/AssessmentAttempt';
import { CodingSubmission } from '../models/CodingSubmission';
import { InterviewSession } from '../models/InterviewSession';
import { ResumeAnalysis } from '../models/ResumeAnalysis';
import { PerformanceReport } from '../models/PerformanceReport';
import { User } from '../models/User';
import { AppError } from '../middleware/error';

const router = Router();

router.get('/student', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    let profile = await StudentProfile.findOne({ userId: req.user!.userId });
    if (!profile) {
      profile = await StudentProfile.create({ userId: req.user!.userId });
    }
    const [recentAttempts, allCoding, recentInterviews, latestResume, latestReport] = await Promise.all([
      AssessmentAttempt.find({ userId: req.user!.userId }).sort({ completedAt: -1 }).limit(10),
      CodingSubmission.find({ userId: req.user!.userId }).populate('problemId', 'title slug difficulty topic').sort({ submittedAt: -1 }).limit(15),
      InterviewSession.find({ userId: req.user!.userId, status: 'completed' }).sort({ startedAt: -1 }).limit(8),
      ResumeAnalysis.findOne({ userId: req.user!.userId }).sort({ createdAt: -1 }),
      PerformanceReport.findOne({ userId: req.user!.userId }).sort({ generatedAt: -1 }),
    ]);

    const aptAttempts = recentAttempts.filter((a) => a.type === 'aptitude' || a.type === 'initial');
    const aptitudeAvg = aptAttempts.length
      ? Math.round(aptAttempts.reduce((s, a) => s + a.percentage, 0) / aptAttempts.length)
      : 0;

    const acceptedCoding = allCoding.filter((c) => c.status === 'accepted').length;
    const codingAvg = allCoding.length ? Math.round((acceptedCoding / allCoding.length) * 100) : 0;

    const interviewAvg = recentInterviews.length
      ? Math.round(recentInterviews.reduce((s, i) => s + (i.evaluation?.overallScore || 0), 0) / recentInterviews.length)
      : 0;

    const communicationAvg = recentInterviews.length
      ? Math.round(
          recentInterviews.reduce((s, i) => s + (i.evaluation?.communicationClarity || i.evaluation?.overallScore || 0), 0) /
            recentInterviews.length
        )
      : 0;

    res.json({
      success: true,
      data: {
        profile,
        stats: {
          assessmentsCompleted: recentAttempts.length,
          codingSolved: acceptedCoding,
          codingTotal: allCoding.length,
          interviewsCompleted: recentInterviews.length,
          aptitudeScore: aptitudeAvg,
          codingScore: codingAvg,
          communicationScore: communicationAvg,
          interviewScore: interviewAvg,
          resumeScore: latestResume?.atsScore || 0,
        },
        weakSkills: latestReport?.detectedWeaknesses || [],
        recentAttempts: recentAttempts.slice(0, 5),
        recentCodingSubmissions: allCoding.slice(0, 5),
        recentInterviews: recentInterviews.slice(0, 5),
      },
    });
  } catch (err) {
    next(err);
  }
});

const updateProfileSchema = z.object({
  fullName: z.string().min(2).max(100).optional(),
  college: z.string().optional(),
  degree: z.string().optional(),
  department: z.string().optional(),
  graduationYear: z.number().int().min(2020).max(2032).optional(),
  cgpaOrPercentage: z.number().min(0).max(100).optional(),
  programmingLanguages: z.array(z.string()).optional(),
  technicalSkills: z.array(z.string()).optional(),
  projects: z
    .array(
      z.object({
        title: z.string(),
        description: z.string().default(''),
        techStack: z.array(z.string()).default([]),
        link: z.string().optional(),
      })
    )
    .optional(),
  internships: z
    .array(
      z.object({
        company: z.string(),
        role: z.string(),
        duration: z.string().default(''),
        description: z.string().default(''),
      })
    )
    .optional(),
  certifications: z.array(z.string()).optional(),
  preferredLocations: z.array(z.string()).optional(),
  expectedSalaryLPA: z.number().min(0).max(200).optional(),
  careerInterests: z.array(z.string()).optional(),
  selectedDomainSlug: z.string().optional(),
  selectedRoleSlug: z.string().optional(),
  dailyGoalMinutes: z.number().min(15).max(600).optional(),
});

router.put('/student', requireAuth, requireRole('student', 'admin'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = updateProfileSchema.parse(req.body);
    if (data.fullName) {
      await User.findByIdAndUpdate(req.user!.userId, { fullName: data.fullName });
      delete data.fullName;
    }

    const profile = await StudentProfile.findOneAndUpdate(
      { userId: req.user!.userId },
      { $set: data },
      { new: true, upsert: true }
    );

    if (!profile) {
      throw new AppError('Profile not found', 404);
    }

    res.json({ success: true, message: 'Profile updated successfully.', data: profile });
  } catch (err) {
    next(err);
  }
});

export default router;
