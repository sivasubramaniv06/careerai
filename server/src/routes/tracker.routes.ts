import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import { AuthRequest, requireAuth } from '../middleware/auth';
import { JobListing } from '../models/JobListing';
import { JobApplication } from '../models/JobApplication';
import { CareerRoadmap } from '../models/CareerRoadmap';
import { LearningProgress } from '../models/LearningProgress';
import { StudentProfile } from '../models/StudentProfile';
import { JobRole } from '../models/JobRole';
import { AppError } from '../middleware/error';

const router = Router();

router.get('/jobs', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { location, experienceLevel, domainSlug, minSalary, search } = req.query;
    const filter: Record<string, unknown> = { isActive: true };
    if (location && typeof location === 'string' && location !== 'all') {
      filter.location = { $regex: location, $options: 'i' };
    }
    if (experienceLevel && typeof experienceLevel === 'string' && experienceLevel !== 'all') {
      filter.experienceLevel = experienceLevel;
    }
    if (domainSlug && typeof domainSlug === 'string' && domainSlug !== 'all') {
      filter.domainSlug = domainSlug;
    }
    if (minSalary && !Number.isNaN(Number(minSalary))) {
      filter.salaryMaxLPA = { $gte: Number(minSalary) };
    }
    if (search && typeof search === 'string') {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { companyName: { $regex: search, $options: 'i' } },
        { requiredSkills: { $regex: search, $options: 'i' } },
      ];
    }
    const jobs = await JobListing.find(filter).sort({ postedAt: -1 });
    res.json({ success: true, data: jobs });
  } catch (err) {
    next(err);
  }
});

router.get('/applications', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const apps = await JobApplication.find({ userId: req.user!.userId }).sort({ updatedAt: -1 });
    res.json({ success: true, data: apps });
  } catch (err) {
    next(err);
  }
});

router.post('/applications', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const schema = z.object({
      jobListingId: z.string().optional(),
      companyName: z.string().min(1),
      roleTitle: z.string().min(1),
      location: z.string().default('Bengaluru'),
      packageLPA: z.number().optional(),
      stage: z
        .enum(['interested', 'applied', 'assessment', 'technical_interview', 'hr_interview', 'selected', 'rejected', 'offer_received'])
        .default('interested'),
      recruiterNotes: z.string().optional(),
    });
    const data = schema.parse(req.body);
    const app = await JobApplication.create({ ...data, userId: req.user!.userId });
    res.status(201).json({ success: true, data: app });
  } catch (err) {
    next(err);
  }
});

router.patch('/applications/:id', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const schema = z.object({
      stage: z
        .enum(['interested', 'applied', 'assessment', 'technical_interview', 'hr_interview', 'selected', 'rejected', 'offer_received'])
        .optional(),
      interviewDate: z.string().optional(),
      recruiterNotes: z.string().optional(),
    });
    const data = schema.parse(req.body);
    const app = await JobApplication.findOneAndUpdate(
      { _id: req.params.id, userId: req.user!.userId },
      { $set: data },
      { new: true }
    );
    if (!app) throw new AppError('Application not found.', 404);
    res.json({ success: true, data: app });
  } catch (err) {
    next(err);
  }
});

router.get('/learning', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [progress, roadmap, profile] = await Promise.all([
      LearningProgress.find({ userId: req.user!.userId }),
      CareerRoadmap.findOne({ userId: req.user!.userId }).sort({ createdAt: -1 }),
      StudentProfile.findOne({ userId: req.user!.userId }),
    ]);
    res.json({
      success: true,
      data: {
        progress,
        roadmap,
        streakDays: profile?.streakDays || 0,
        totalLearningHours: profile?.totalLearningHours || 0,
        dailyGoalMinutes: profile?.dailyGoalMinutes || 60,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/learning/roadmap', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { roleSlug, planDurationDays } = z
      .object({
        roleSlug: z.string().default('software-engineer'),
        planDurationDays: z.union([z.literal(30), z.literal(60), z.literal(90)]).default(60),
      })
      .parse(req.body);

    const role = await JobRole.findOne({ slug: roleSlug });
    const weeks = planDurationDays === 30 ? 4 : planDurationDays === 60 ? 8 : 12;

    const milestones = Array.from({ length: Math.min(weeks, 6) }, (_, idx) => {
      const stage = role?.roadmap[idx % Math.max(1, role.roadmap.length)];
      return {
        week: idx + 1,
        title: stage ? `${stage.level}: ${role?.title || roleSlug}` : `Week ${idx + 1}: Core Placement Prep`,
        topics: stage?.topics || ['Data Structures', 'SQL & DBMS', 'Aptitude Drills'],
        tasks: [
          { title: `Complete 3 practice problems for Week ${idx + 1}`, completed: false },
          { title: `Attempt 1 timed MCQ assessment`, completed: false },
          { title: `Conduct 1 AI mock interview / GD session`, completed: false },
        ],
      };
    });

    const roadmap = await CareerRoadmap.create({
      userId: req.user!.userId,
      roleSlug,
      planDurationDays,
      milestones,
    });

    res.status(201).json({ success: true, data: roadmap });
  } catch (err) {
    next(err);
  }
});

router.patch('/learning/progress', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const schema = z.object({
      moduleSlug: z.string(),
      topicTitle: z.string(),
      completedLesson: z.string().optional(),
      notes: z.string().optional(),
      addMinutes: z.number().min(0).max(240).default(15),
    });
    const data = schema.parse(req.body);

    const update: Record<string, unknown> = {
      topicTitle: data.topicTitle,
      lastStudiedAt: new Date(),
    };
    if (data.notes !== undefined) update.notes = data.notes;

    const doc = await LearningProgress.findOneAndUpdate(
      { userId: req.user!.userId, moduleSlug: data.moduleSlug },
      {
        $set: update,
        $inc: { learningMinutes: data.addMinutes },
        ...(data.completedLesson ? { $addToSet: { completedLessons: data.completedLesson } } : {}),
      },
      { upsert: true, new: true }
    );

    await StudentProfile.findOneAndUpdate(
      { userId: req.user!.userId },
      { $inc: { totalLearningHours: Number((data.addMinutes / 60).toFixed(2)), streakDays: 1 } }
    );

    res.json({ success: true, data: doc });
  } catch (err) {
    next(err);
  }
});

export default router;
