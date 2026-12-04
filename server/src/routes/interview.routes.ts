import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import { AuthRequest, requireAuth } from '../middleware/auth';
import { InterviewSession } from '../models/InterviewSession';
import { InterviewMessage } from '../models/InterviewMessage';
import { JobRole } from '../models/JobRole';
import { Company } from '../models/Company';
import { getAIProvider } from '../services/ai';
import { AppError } from '../middleware/error';
import { logAudit } from '../middleware/audit';

const router = Router();

router.post('/start', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const schema = z.object({
      type: z.enum([
        'technical',
        'hr',
        'managerial',
        'project',
        'behavioural',
        'company',
        'domain',
        'friendly_coach',
        'strict_panel',
        'gd_moderator',
        'english_trainer',
      ]),
      roleSlug: z.string().default('software-engineer'),
      companySlug: z.string().optional(),
      difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
      consentCamera: z.boolean().default(false),
      consentRecording: z.boolean().default(false),
    });
    const data = schema.parse(req.body);

    const role = await JobRole.findOne({ slug: data.roleSlug });
    const company = data.companySlug ? await Company.findOne({ slug: data.companySlug }) : null;

    const ai = getAIProvider();
    const firstTurn = await ai.generateInterviewTurn({
      type: data.type,
      roleTitle: role?.title || data.roleSlug,
      companyName: company?.name,
      difficulty: data.difficulty,
      history: [],
    });

    const session = await InterviewSession.create({
      userId: req.user!.userId,
      type: data.type,
      roleSlug: data.roleSlug,
      companySlug: data.companySlug,
      difficulty: data.difficulty,
      status: 'active',
      consentCamera: data.consentCamera,
      consentRecording: data.consentRecording,
      isDemoMode: firstTurn.isDemoMode,
    });

    const firstMsg = await InterviewMessage.create({
      sessionId: session._id,
      sender: 'ai',
      content: firstTurn.reply,
      questionTopic: firstTurn.questionTopic,
    });

    res.status(201).json({
      success: true,
      data: {
        session,
        messages: [firstMsg],
        aiStatus: ai.getStatus(),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/:sessionId/turn', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { answer } = z.object({ answer: z.string().min(1) }).parse(req.body);
    const session = await InterviewSession.findOne({ _id: req.params.sessionId, userId: req.user!.userId });
    if (!session) throw new AppError('Interview session not found.', 404);
    if (session.status !== 'active') throw new AppError('Interview session is already completed.', 400);

    const studentMsg = await InterviewMessage.create({
      sessionId: session._id,
      sender: 'student',
      content: answer,
    });

    const history = await InterviewMessage.find({ sessionId: session._id }).sort({ timestamp: 1 });
    const role = await JobRole.findOne({ slug: session.roleSlug });
    const company = session.companySlug ? await Company.findOne({ slug: session.companySlug }) : null;

    const ai = getAIProvider();
    const nextTurn = await ai.generateInterviewTurn({
      type: session.type,
      roleTitle: role?.title || session.roleSlug,
      companyName: company?.name,
      difficulty: session.difficulty,
      history: history.map((m) => ({ sender: m.sender, content: m.content })),
      studentLatestAnswer: answer,
    });

    const aiMsg = await InterviewMessage.create({
      sessionId: session._id,
      sender: 'ai',
      content: nextTurn.reply,
      questionTopic: nextTurn.questionTopic,
      evaluationNote: nextTurn.evaluationNote,
    });

    res.json({
      success: true,
      data: {
        studentMessage: studentMsg,
        aiMessage: aiMsg,
        isClosing: nextTurn.isClosing,
        isDemoMode: nextTurn.isDemoMode,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/:sessionId/integrity', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { flagType } = z.object({ flagType: z.enum(['tabSwitches', 'cameraInterruptions', 'multipleFacesDetected']) }).parse(req.body);
    const session = await InterviewSession.findOneAndUpdate(
      { _id: req.params.sessionId, userId: req.user!.userId },
      { $inc: { [`integrityFlags.${flagType}`]: 1 } },
      { new: true }
    );
    if (!session) throw new AppError('Session not found.', 404);
    res.json({ success: true, data: session.integrityFlags });
  } catch (err) {
    next(err);
  }
});

router.post('/:sessionId/end', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const session = await InterviewSession.findOne({ _id: req.params.sessionId, userId: req.user!.userId });
    if (!session) throw new AppError('Interview session not found.', 404);

    const messages = await InterviewMessage.find({ sessionId: session._id }).sort({ timestamp: 1 });
    const role = await JobRole.findOne({ slug: session.roleSlug });
    const durationSeconds = Math.max(10, Math.round((Date.now() - session.startedAt.getTime()) / 1000));

    const ai = getAIProvider();
    const evaluation = await ai.evaluateInterview({
      type: session.type,
      roleTitle: role?.title || session.roleSlug,
      transcript: messages.map((m) => ({ sender: m.sender, content: m.content })),
      durationSeconds,
    });

    session.status = 'completed';
    session.endedAt = new Date();
    session.durationSeconds = durationSeconds;
    session.evaluation = {
      technicalCorrectness: evaluation.technicalCorrectness,
      relevance: evaluation.relevance,
      conceptualUnderstanding: evaluation.conceptualUnderstanding,
      communicationClarity: evaluation.communicationClarity,
      structure: evaluation.structure,
      problemSolving: evaluation.problemSolving,
      timeManagement: evaluation.timeManagement,
      overallScore: evaluation.overallScore,
      communicationMetrics: evaluation.communicationMetrics,
      strengths: evaluation.strengths,
      weaknesses: evaluation.weaknesses,
      summary: evaluation.summary,
    };
    session.isDemoMode = evaluation.isDemoMode;
    await session.save();

    res.json({ success: true, data: { session, messages } });
  } catch (err) {
    next(err);
  }
});

router.get('/', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const sessions = await InterviewSession.find({ userId: req.user!.userId }).sort({ startedAt: -1 }).limit(20);
    res.json({ success: true, data: sessions });
  } catch (err) {
    next(err);
  }
});

router.get('/:sessionId', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const session = await InterviewSession.findOne({ _id: req.params.sessionId, userId: req.user!.userId });
    if (!session) throw new AppError('Session not found.', 404);
    const messages = await InterviewMessage.find({ sessionId: session._id }).sort({ timestamp: 1 });
    res.json({ success: true, data: { session, messages } });
  } catch (err) {
    next(err);
  }
});

router.delete('/:sessionId/recording', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const session = await InterviewSession.findOneAndUpdate(
      { _id: req.params.sessionId, userId: req.user!.userId },
      { $set: { consentRecording: false } },
      { new: true }
    );
    if (!session) throw new AppError('Session not found.', 404);
    await logAudit({
      userId: req.user!.userId,
      action: 'DELETE_RECORDING_CONSENT',
      resource: 'InterviewSession',
      resourceId: String(req.params.sessionId),
      req,
    });
    res.json({ success: true, message: 'Recording data and consent removed.' });
  } catch (err) {
    next(err);
  }
});

export default router;
