import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import { AuthRequest, requireAuth } from '../middleware/auth';
import { CodingProblem } from '../models/CodingProblem';
import { CodingSubmission } from '../models/CodingSubmission';
import { executeInSandbox, SupportedLanguage } from '../services/codeExec/codeExecutor';
import { getAIProvider } from '../services/ai';
import { AppError } from '../middleware/error';

const router = Router();

router.get('/problems', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { topic, difficulty, search } = req.query;
    const filter: Record<string, unknown> = {};
    if (topic && typeof topic === 'string' && topic !== 'all') filter.topic = topic;
    if (difficulty && typeof difficulty === 'string' && difficulty !== 'all') filter.difficulty = difficulty;
    if (search && typeof search === 'string') {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { topic: { $regex: search, $options: 'i' } },
      ];
    }
    const problems = await CodingProblem.find(filter).select('-hiddenTestCases').sort({ difficulty: 1, title: 1 });
    res.json({ success: true, data: problems });
  } catch (err) {
    next(err);
  }
});

router.get('/problems/:slug', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const problem = await CodingProblem.findOne({ slug: req.params.slug }).select('-hiddenTestCases');
    if (!problem) {
      throw new AppError('Coding problem not found.', 404);
    }
    res.json({ success: true, data: problem });
  } catch (err) {
    next(err);
  }
});

const runSchema = z.object({
  problemSlug: z.string(),
  language: z.enum(['java', 'python', 'c', 'cpp', 'javascript']),
  code: z.string().min(1),
  customInput: z.string().optional(),
});

router.post('/run', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = runSchema.parse(req.body);
    const problem = await CodingProblem.findOne({ slug: data.problemSlug });
    if (!problem) throw new AppError('Problem not found.', 404);

    const stdin = data.customInput !== undefined ? data.customInput : problem.examples[0]?.input || '';
    const result = await executeInSandbox({
      language: data.language as SupportedLanguage,
      code: data.code,
      stdin,
      timeLimitMs: problem.timeLimitMs,
    });

    res.json({
      success: true,
      data: {
        ...result,
        expectedOutput: data.customInput === undefined ? problem.examples[0]?.output : undefined,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/submit', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = runSchema.parse(req.body);
    const problem = await CodingProblem.findOne({ slug: data.problemSlug });
    if (!problem) throw new AppError('Problem not found.', 404);

    const testCases =
      problem.hiddenTestCases.length > 0
        ? problem.hiddenTestCases
        : problem.examples.map((e) => ({ input: e.input, expectedOutput: e.output }));

    let passedCases = 0;
    let finalStatus: 'accepted' | 'wrong_answer' | 'compile_error' | 'runtime_error' | 'time_limit' | 'sandbox_unavailable' =
      'accepted';
    let lastOutput = '';
    let lastError = '';
    let totalTime = 0;
    const caseResults: { caseNumber: number; status: string; executionTimeMs: number }[] = [];

    for (let idx = 0; idx < testCases.length; idx++) {
      const tc = testCases[idx];
      const exec = await executeInSandbox({
        language: data.language as SupportedLanguage,
        code: data.code,
        stdin: tc.input,
        timeLimitMs: problem.timeLimitMs,
      });

      totalTime += exec.executionTimeMs;
      lastOutput = exec.stdout;
      lastError = exec.stderr;

      if (exec.status !== 'accepted') {
        finalStatus = exec.status;
        caseResults.push({ caseNumber: idx + 1, status: exec.status, executionTimeMs: exec.executionTimeMs });
        break;
      }

      if (exec.stdout.trim() === tc.expectedOutput.trim()) {
        passedCases += 1;
        caseResults.push({ caseNumber: idx + 1, status: 'passed', executionTimeMs: exec.executionTimeMs });
      } else {
        finalStatus = 'wrong_answer';
        caseResults.push({ caseNumber: idx + 1, status: 'wrong_answer', executionTimeMs: exec.executionTimeMs });
        break;
      }
    }

    const submission = await CodingSubmission.create({
      userId: req.user!.userId,
      problemId: problem._id,
      language: data.language,
      code: data.code,
      status: finalStatus,
      passedCases,
      totalCases: testCases.length,
      executionTimeMs: totalTime,
      output: lastOutput,
      errorMessage: lastError || undefined,
    });

    const ai = getAIProvider();
    const codeReview = await ai.reviewCode({
      problemTitle: problem.title,
      problemTopic: problem.topic,
      language: data.language,
      code: data.code,
      executionStatus: finalStatus,
      passedCases,
      totalCases: testCases.length,
      errorMessage: lastError || undefined,
    });

    res.status(201).json({
      success: true,
      data: {
        submission,
        caseResults,
        codeReview,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/submissions', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const submissions = await CodingSubmission.find({ userId: req.user!.userId })
      .populate('problemId', 'title slug difficulty topic')
      .sort({ submittedAt: -1 })
      .limit(30);
    res.json({ success: true, data: submissions });
  } catch (err) {
    next(err);
  }
});

export default router;
