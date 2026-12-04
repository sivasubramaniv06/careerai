import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import { AuthRequest, requireAuth } from '../middleware/auth';
import { StudentProfile } from '../models/StudentProfile';
import { JobRole } from '../models/JobRole';
import { PerformanceReport } from '../models/PerformanceReport';
import { MentorMessage } from '../models/MentorMessage';
import { getAIProvider } from '../services/ai';

const router = Router();

router.get('/status', requireAuth, async (_req: AuthRequest, res: Response) => {
  const ai = getAIProvider();
  res.json({ success: true, data: ai.getStatus() });
});

router.get('/history', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const messages = await MentorMessage.find({ userId: req.user!.userId }).sort({ createdAt: 1 }).limit(50);
    res.json({ success: true, data: messages });
  } catch (err) {
    next(err);
  }
});

router.delete('/history', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await MentorMessage.deleteMany({ userId: req.user!.userId });
    res.json({ success: true, message: 'Mentor conversation cleared.' });
  } catch (err) {
    next(err);
  }
});

router.post('/chat', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { message, history = [] } = z
      .object({
        message: z.string().min(1),
        history: z
          .array(z.object({ sender: z.enum(['user', 'assistant']), content: z.string() }))
          .optional(),
      })
      .parse(req.body);

    const profile = await StudentProfile.findOne({ userId: req.user!.userId });
    const role = profile?.selectedRoleSlug ? await JobRole.findOne({ slug: profile.selectedRoleSlug }) : null;
    const latestReport = await PerformanceReport.findOne({ userId: req.user!.userId }).sort({ generatedAt: -1 });

    await MentorMessage.create({
      userId: req.user!.userId,
      sender: 'user',
      content: message,
      isDemoMode: false,
    });

    const ai = getAIProvider();
    const result = await ai.chatMentor({
      studentName: req.user!.fullName,
      roleTitle: role?.title,
      skills: profile?.technicalSkills || [],
      weaknesses: latestReport?.detectedWeaknesses || [],
      readinessScore: profile?.readinessScore || 0,
      message,
      history,
    });

    await MentorMessage.create({
      userId: req.user!.userId,
      sender: 'assistant',
      content: result.reply,
      isDemoMode: result.isDemoMode,
    });

    res.json({
      success: true,
      data: {
        reply: result.reply,
        isDemoMode: result.isDemoMode,
        provider: ai.getStatus(),
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
