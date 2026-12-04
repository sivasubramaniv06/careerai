import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import { AuthRequest, requireAuth } from '../middleware/auth';
import { Question } from '../models/Question';
import { AssessmentAttempt } from '../models/AssessmentAttempt';
import { StudentProfile } from '../models/StudentProfile';
import { JobRole } from '../models/JobRole';
import { AppError } from '../middleware/error';

const router = Router();

router.get('/questions', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { type, category, topic, difficulty, roleSlug, companySlug, limit = '20' } = req.query;
    const filter: Record<string, unknown> = {};
    if (type && typeof type === 'string') filter.type = type;
    if (category && typeof category === 'string') filter.category = category;
    if (topic && typeof topic === 'string') filter.topic = topic;
    if (difficulty && typeof difficulty === 'string') filter.difficulty = difficulty;
    if (roleSlug && typeof roleSlug === 'string') filter.roleSlugs = roleSlug;
    if (companySlug && typeof companySlug === 'string') filter.companySlugs = companySlug;

    const max = Math.min(Number(limit) || 20, 50);
    const questions = await Question.find(filter).limit(max).select('-correctOptionIndex -explanation');
    res.json({ success: true, data: questions });
  } catch (err) {
    next(err);
  }
});

router.post('/start', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const schema = z.object({
      type: z.enum(['initial', 'aptitude', 'technical', 'company_sim']),
      category: z.string().optional(),
      topic: z.string().optional(),
      difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
      roleSlug: z.string().optional(),
      companySlug: z.string().optional(),
      count: z.number().int().min(3).max(30).default(10),
    });
    const params = schema.parse(req.body);

    const filter: Record<string, unknown> = {};
    if (params.type === 'aptitude') {
      filter.type = { $in: ['aptitude', 'logical', 'verbal'] };
    } else if (params.type === 'technical') {
      filter.type = { $in: ['technical', 'output_prediction', 'find_error', 'scenario'] };
    }
    if (params.category) filter.category = params.category;
    if (params.topic) filter.topic = params.topic;
    if (params.difficulty) filter.difficulty = params.difficulty;
    if (params.companySlug) filter.companySlugs = params.companySlug;

    let questions = await Question.aggregate([{ $match: filter }, { $sample: { size: params.count } }]);
    if (questions.length === 0) {
      // Fallback to general pool if specific filter has no matches yet
      questions = await Question.aggregate([{ $sample: { size: params.count } }]);
    }

    const sanitized = questions.map((q) => ({
      _id: q._id,
      type: q.type,
      category: q.category,
      topic: q.topic,
      difficulty: q.difficulty,
      prompt: q.prompt,
      codeSnippet: q.codeSnippet,
      options: q.options,
      isSimulated: q.isSimulated,
    }));

    res.json({
      success: true,
      data: {
        title:
          params.type === 'initial'
            ? 'Initial Career Discovery & Skill Assessment'
            : params.companySlug
              ? `${params.companySlug.toUpperCase()} Simulated Assessment`
              : `${params.type.toUpperCase()} Practice Assessment`,
        type: params.type,
        durationMinutes: Math.max(10, sanitized.length * 1.5),
        questions: sanitized,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/submit', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const schema = z.object({
      type: z.enum(['initial', 'aptitude', 'technical', 'company_sim']),
      title: z.string(),
      answers: z.array(
        z.object({
          questionId: z.string(),
          selectedOptionIndex: z.number().int(),
        })
      ),
      negativeMarking: z.number().min(0).max(1).default(0),
      timeSpentSeconds: z.number().min(0).default(0),
      tabSwitches: z.number().min(0).default(0),
    });

    const data = schema.parse(req.body);
    if (data.answers.length === 0) {
      throw new AppError('At least one answer is required to submit.', 400);
    }

    const qIds = data.answers.map((a) => a.questionId);
    const dbQuestions = await Question.find({ _id: { $in: qIds } });
    const qMap = new Map(dbQuestions.map((q) => [q._id.toString(), q]));

    let score = 0;
    const maxScore = data.answers.length;
    const topicBreakdown: Record<string, { correct: number; total: number; percentage: number }> = {};
    const detailedAnswers = [];
    const reviewItems = [];

    for (const ans of data.answers) {
      const q = qMap.get(ans.questionId);
      if (!q) continue;

      const isCorrect = q.correctOptionIndex === ans.selectedOptionIndex;
      if (isCorrect) {
        score += 1;
      } else if (ans.selectedOptionIndex >= 0 && data.negativeMarking > 0) {
        score -= data.negativeMarking;
      }

      if (!topicBreakdown[q.topic]) {
        topicBreakdown[q.topic] = { correct: 0, total: 0, percentage: 0 };
      }
      topicBreakdown[q.topic].total += 1;
      if (isCorrect) topicBreakdown[q.topic].correct += 1;

      detailedAnswers.push({
        questionId: q._id,
        selectedOptionIndex: ans.selectedOptionIndex,
        isCorrect,
        topic: q.topic,
        category: q.category,
      });

      reviewItems.push({
        questionId: q._id,
        prompt: q.prompt,
        options: q.options,
        selectedOptionIndex: ans.selectedOptionIndex,
        correctOptionIndex: q.correctOptionIndex,
        isCorrect,
        explanation: q.explanation,
        topic: q.topic,
      });
    }

    for (const topic of Object.keys(topicBreakdown)) {
      const t = topicBreakdown[topic];
      t.percentage = Math.round((t.correct / t.total) * 100);
    }

    const finalScore = Math.max(0, Number(score.toFixed(2)));
    const percentage = maxScore > 0 ? Math.round((finalScore / maxScore) * 100) : 0;

    const attempt = await AssessmentAttempt.create({
      userId: req.user!.userId,
      type: data.type,
      title: data.title,
      answers: detailedAnswers,
      score: finalScore,
      maxScore,
      percentage,
      topicBreakdown,
      timeSpentSeconds: data.timeSpentSeconds,
      tabSwitches: data.tabSwitches,
      flaggedForReview: data.tabSwitches > 3,
      completedAt: new Date(),
    });

    // Update student readiness & initial assessment flag
    const allAttempts = await AssessmentAttempt.find({ userId: req.user!.userId }).sort({ completedAt: -1 }).limit(10);
    const avgPct = allAttempts.reduce((acc, a) => acc + a.percentage, 0) / Math.max(1, allAttempts.length);
    const updatePayload: Record<string, unknown> = {
      readinessScore: Math.min(100, Math.round(avgPct * 0.65 + 20)),
    };
    if (data.type === 'initial') {
      updatePayload.initialAssessmentCompleted = true;
    }
    const profile = await StudentProfile.findOneAndUpdate(
      { userId: req.user!.userId },
      { $set: updatePayload },
      { new: true }
    );

    // Recommend roles based on strongest topics & skills
    const weakestTopics = Object.entries(topicBreakdown)
      .filter(([, v]) => v.percentage < 60)
      .map(([k]) => k);
    const strongestTopics = Object.entries(topicBreakdown)
      .filter(([, v]) => v.percentage >= 70)
      .map(([k]) => k);

    const recommendedRoles = await JobRole.find({ isActive: true }).limit(3).select('slug title domainSlug');
    const recommendedQuestions =
      weakestTopics.length > 0
        ? await Question.find({ topic: { $in: weakestTopics } })
            .limit(4)
            .select('_id prompt topic category difficulty')
        : [];

    res.status(201).json({
      success: true,
      data: {
        attempt,
        reviewItems,
        analysis: {
          strongestTopics,
          weakestTopics,
          recommendedRoles,
          recommendedQuestions,
          avgSecondsPerQuestion: Math.round(data.timeSpentSeconds / Math.max(1, data.answers.length)),
          updatedReadinessScore: profile?.readinessScore ?? percentage,
        },
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/attempts', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const attempts = await AssessmentAttempt.find({ userId: req.user!.userId }).sort({ completedAt: -1 }).limit(30);
    res.json({ success: true, data: attempts });
  } catch (err) {
    next(err);
  }
});

export default router;
