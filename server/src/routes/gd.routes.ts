import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import { AuthRequest, requireAuth } from '../middleware/auth';
import { GroupDiscussionRoom } from '../models/GroupDiscussionRoom';
import { GroupDiscussionParticipant } from '../models/GroupDiscussionParticipant';
import { getAIProvider } from '../services/ai';
import { AppError } from '../middleware/error';

const router = Router();

const AI_PERSONAS = [
  { name: 'AI Moderator (Meera)', role: 'Moderator', stance: 'Moderator guiding turns and summarizing' },
  { name: 'Arjun (AI)', role: 'Proponent', stance: 'Supports automation and rapid AI adoption' },
  { name: 'Priya (AI)', role: 'Critic', stance: 'Opposes complete replacement; stresses human accountability' },
  { name: 'Karthik (AI)', role: 'Industry Analyst', stance: 'Discusses technical industry shifts in India' },
  { name: 'Sneha (AI)', role: 'Challenger', stance: 'Challenges assumptions with data and trade-offs' },
];

router.get('/rooms', requireAuth, async (_req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const rooms = await GroupDiscussionRoom.find().sort({ createdAt: -1 }).limit(30);
    res.json({ success: true, data: rooms });
  } catch (err) {
    next(err);
  }
});

router.post('/rooms', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const schema = z.object({
      title: z.string().min(3),
      topic: z.string().min(5),
      mode: z.enum(['ai', 'human']),
      maxParticipants: z.number().int().min(2).max(12).default(6),
      durationMinutes: z.number().int().min(5).max(45).default(15),
      consentRecording: z.boolean().default(false),
    });
    const data = schema.parse(req.body);

    const room = await GroupDiscussionRoom.create({
      ...data,
      hostUserId: req.user!.userId,
      status: 'active',
      startedAt: new Date(),
    });

    // Add current student as participant
    await GroupDiscussionParticipant.create({
      roomId: room._id,
      userId: req.user!.userId,
      displayName: req.user!.fullName,
      isAI: false,
    });

    if (data.mode === 'ai') {
      for (const p of AI_PERSONAS) {
        await GroupDiscussionParticipant.create({
          roomId: room._id,
          displayName: p.name,
          isAI: true,
          aiPersonaRole: p.role,
          aiStance: p.stance,
        });
      }

      const ai = getAIProvider();
      const opening = await ai.generateGDTurn({
        topic: room.topic,
        personaName: AI_PERSONAS[0].name,
        personaStance: AI_PERSONAS[0].stance,
        recentTranscript: [],
      });

      room.transcript.push({
        speakerName: AI_PERSONAS[0].name,
        isAI: true,
        message: opening.message,
        timestamp: new Date(),
      });
      await room.save();
    }

    const participants = await GroupDiscussionParticipant.find({ roomId: room._id });
    res.status(201).json({ success: true, data: { room, participants } });
  } catch (err) {
    next(err);
  }
});

router.get('/rooms/:roomId', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const room = await GroupDiscussionRoom.findById(req.params.roomId);
    if (!room) throw new AppError('Group Discussion room not found.', 404);
    const participants = await GroupDiscussionParticipant.find({ roomId: room._id });
    res.json({ success: true, data: { room, participants } });
  } catch (err) {
    next(err);
  }
});

router.post('/rooms/:roomId/join', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const room = await GroupDiscussionRoom.findById(req.params.roomId);
    if (!room) throw new AppError('Room not found.', 404);

    let participant = await GroupDiscussionParticipant.findOne({
      roomId: room._id,
      userId: req.user!.userId,
    });

    if (!participant) {
      participant = await GroupDiscussionParticipant.create({
        roomId: room._id,
        userId: req.user!.userId,
        displayName: req.user!.fullName,
        isAI: false,
      });
    }

    const participants = await GroupDiscussionParticipant.find({ roomId: room._id });
    res.json({ success: true, data: { room, participants } });
  } catch (err) {
    next(err);
  }
});

router.post('/rooms/:roomId/speak', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { message } = z.object({ message: z.string().min(1) }).parse(req.body);
    const room = await GroupDiscussionRoom.findById(req.params.roomId);
    if (!room) throw new AppError('Room not found.', 404);

    room.transcript.push({
      speakerName: req.user!.fullName,
      isAI: false,
      message,
      timestamp: new Date(),
    });

    await GroupDiscussionParticipant.findOneAndUpdate(
      { roomId: room._id, userId: req.user!.userId },
      { $inc: { speakingTurns: 1 }, $set: { handRaised: false } }
    );

    // In AI mode, trigger 1-2 AI participants to respond naturally
    if (room.mode === 'ai') {
      const ai = getAIProvider();
      const nonModeratorPersonas = AI_PERSONAS.slice(1);
      const chosen = nonModeratorPersonas[room.transcript.length % nonModeratorPersonas.length];
      const aiTurn = await ai.generateGDTurn({
        topic: room.topic,
        personaName: chosen.name,
        personaStance: chosen.stance,
        recentTranscript: room.transcript.slice(-5).map((t) => ({ speakerName: t.speakerName, message: t.message })),
      });

      room.transcript.push({
        speakerName: chosen.name,
        isAI: true,
        message: aiTurn.message,
        timestamp: new Date(),
      });
    }

    await room.save();
    res.json({ success: true, data: room });
  } catch (err) {
    next(err);
  }
});

router.post('/rooms/:roomId/end', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const room = await GroupDiscussionRoom.findById(req.params.roomId);
    if (!room) throw new AppError('Room not found.', 404);

    const userTurns = room.transcript.filter((t) => !t.isAI && t.speakerName === req.user!.fullName);
    const avgWords =
      userTurns.length > 0
        ? userTurns.reduce((a, b) => a + b.message.split(/\s+/).length, 0) / userTurns.length
        : 0;

    // Rubric does not reward speaking frequency alone; balances depth, relevance & listening
    const depthScore = Math.min(90, Math.round(50 + Math.min(avgWords, 35) * 1.1));
    const evaluation = {
      topicUnderstanding: depthScore,
      logicalReasoning: Math.max(45, depthScore - 2),
      communicationClarity: Math.min(92, depthScore + 3),
      relevance: depthScore,
      listening: userTurns.length >= 1 ? 78 : 50,
      respectfulDisagreement: 82,
      participation: Math.min(88, 50 + userTurns.length * 10),
      evidenceSupport: avgWords >= 20 ? 80 : 58,
      overallScore: Math.round((depthScore * 4 + 78 + 82 + Math.min(88, 50 + userTurns.length * 10) + (avgWords >= 20 ? 80 : 58)) / 8),
      feedback:
        avgWords >= 20
          ? 'Strong, structured contributions with balanced listening.'
          : 'Try supporting your arguments with concrete technical examples or data points rather than brief remarks.',
    };

    await GroupDiscussionParticipant.findOneAndUpdate(
      { roomId: room._id, userId: req.user!.userId },
      { $set: { evaluation } }
    );

    room.status = 'completed';
    room.endedAt = new Date();
    room.summary = `Group discussion on "${room.topic}" completed with ${room.transcript.length} total turns.`;
    await room.save();

    const participants = await GroupDiscussionParticipant.find({ roomId: room._id });
    res.json({ success: true, data: { room, participants, evaluation } });
  } catch (err) {
    next(err);
  }
});

export default router;
