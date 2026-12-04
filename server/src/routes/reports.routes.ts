import { Router, Response, NextFunction } from 'express';
import PDFDocument from 'pdfkit';
import { AuthRequest, requireAuth } from '../middleware/auth';
import { AssessmentAttempt } from '../models/AssessmentAttempt';
import { CodingSubmission } from '../models/CodingSubmission';
import { InterviewSession } from '../models/InterviewSession';
import { GroupDiscussionParticipant } from '../models/GroupDiscussionParticipant';
import { ResumeAnalysis } from '../models/ResumeAnalysis';
import { PerformanceReport } from '../models/PerformanceReport';
import { AppError } from '../middleware/error';

const router = Router();

router.post('/generate', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId;
    const [attempts, codingSubs, interviews, gdParts, latestResume] = await Promise.all([
      AssessmentAttempt.find({ userId }),
      CodingSubmission.find({ userId }),
      InterviewSession.find({ userId, status: 'completed' }),
      GroupDiscussionParticipant.find({ userId, evaluation: { $exists: true } }),
      ResumeAnalysis.findOne({ userId }).sort({ createdAt: -1 }),
    ]);

    const aptAttempts = attempts.filter((a) => a.type === 'aptitude' || a.type === 'initial');
    const techAttempts = attempts.filter((a) => a.type === 'technical' || a.type === 'company_sim');

    const aptitude = aptAttempts.length
      ? Math.round(aptAttempts.reduce((s, a) => s + a.percentage, 0) / aptAttempts.length)
      : 0;
    const techMcq = techAttempts.length
      ? Math.round(techAttempts.reduce((s, a) => s + a.percentage, 0) / techAttempts.length)
      : 0;

    const acceptedCoding = codingSubs.filter((c) => c.status === 'accepted').length;
    const programming = codingSubs.length
      ? Math.round((acceptedCoding / codingSubs.length) * 100)
      : techMcq;

    const techInterviews = interviews.filter((i) => i.type !== 'hr');
    const hrInterviews = interviews.filter((i) => i.type === 'hr');

    const technicalInterview = techInterviews.length
      ? Math.round(techInterviews.reduce((s, i) => s + (i.evaluation?.overallScore || 0), 0) / techInterviews.length)
      : 0;
    const hrInterview = hrInterviews.length
      ? Math.round(hrInterviews.reduce((s, i) => s + (i.evaluation?.overallScore || 0), 0) / hrInterviews.length)
      : 0;
    const groupDiscussion = gdParts.length
      ? Math.round(gdParts.reduce((s, g) => s + (g.evaluation?.overallScore || 0), 0) / gdParts.length)
      : 0;
    const resume = latestResume?.atsScore || 0;

    const activeMetrics = [aptitude, programming, technicalInterview, groupDiscussion, hrInterview, resume].filter((v) => v > 0);
    const overallReadiness = activeMetrics.length
      ? Math.round(activeMetrics.reduce((a, b) => a + b, 0) / activeMetrics.length)
      : 0;

    const detectedWeaknesses: string[] = [];
    const recommendations: string[] = [];
    const repeatedMistakes: string[] = [];

    // Analyze topic breakdowns from assessments
    const weakTopics = new Set<string>();
    for (const att of attempts) {
      if (att.topicBreakdown) {
        for (const [topic, stats] of Object.entries(att.topicBreakdown)) {
          if (stats && stats.percentage < 60) {
            weakTopics.add(topic);
          }
        }
      }
    }

    if (weakTopics.size > 0) {
      const list = Array.from(weakTopics).slice(0, 4);
      detectedWeaknesses.push(`Low accuracy in topics: ${list.join(', ')}`);
      recommendations.push(`Revise fundamentals and solve 10 targeted practice questions in: ${list.join(', ')}.`);
    }

    const wrongCoding = codingSubs.filter((c) => c.status !== 'accepted').length;
    if (wrongCoding >= 2) {
      repeatedMistakes.push(`Multiple failed coding submissions (${wrongCoding}) — review edge cases and time complexity.`);
      recommendations.push('Practice dry-running boundary test cases before submitting code.');
    }

    if (aptitude > 0 && aptitude < 65) {
      detectedWeaknesses.push('Aptitude speed and accuracy below 65% benchmark.');
      recommendations.push('Complete 2 timed 20-minute Quantitative & Logical Reasoning drills.');
    }
    if (technicalInterview > 0 && technicalInterview < 70) {
      detectedWeaknesses.push('Technical interview explanations need deeper trade-off analysis.');
      recommendations.push('Attend 2 technical mock interviews focusing on project architecture.');
    }
    if (groupDiscussion > 0 && groupDiscussion < 70) {
      detectedWeaknesses.push('Group discussion arguments need stronger supporting evidence.');
      recommendations.push('Participate in 2 AI Group Discussions using structured PEEL points.');
    }
    if (resume < 65) {
      detectedWeaknesses.push('Resume ATS relevance score is below 65% or not yet analyzed.');
      recommendations.push('Upload your latest PDF resume in the Resume Intelligence Centre and match against a target JD.');
    }

    if (detectedWeaknesses.length === 0) {
      detectedWeaknesses.push('No critical gaps detected yet — continue completing assessments across all modules for deeper diagnostics.');
      recommendations.push('Attempt a full Company-Specific Placement Simulation (e.g., TCS, Infosys, or Amazon).');
    }

    const report = await PerformanceReport.create({
      userId,
      scores: {
        aptitude,
        programming,
        technicalInterview,
        groupDiscussion,
        hrInterview,
        resume,
        overallReadiness,
      },
      detectedWeaknesses,
      repeatedMistakes,
      recommendations,
      summary: `Comprehensive report generated from ${attempts.length} assessments, ${codingSubs.length} coding submissions, ${interviews.length} interviews, and ${gdParts.length} group discussions.`,
    });

    res.status(201).json({ success: true, data: report });
  } catch (err) {
    next(err);
  }
});

router.get('/', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const reports = await PerformanceReport.find({ userId: req.user!.userId }).sort({ generatedAt: -1 }).limit(20);
    res.json({ success: true, data: reports });
  } catch (err) {
    next(err);
  }
});

router.get('/:id/pdf', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const report = await PerformanceReport.findOne({ _id: req.params.id, userId: req.user!.userId });
    if (!report) throw new AppError('Report not found.', 404);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="CAREERAI-Report-${report._id}.pdf"`);

    const doc = new PDFDocument({ margin: 50 });
    doc.pipe(res);

    doc.fontSize(20).fillColor('#111827').text('CAREERAI — Student Performance Report', { align: 'left' });
    doc.moveDown(0.5);
    doc.fontSize(11).fillColor('#475569').text(`Candidate: ${req.user!.fullName} (${req.user!.email})`);
    doc.text(`Generated: ${new Date(report.generatedAt).toLocaleString('en-IN')}`);
    doc.moveDown();

    doc.fontSize(14).fillColor('#111827').text('Performance Breakdown');
    doc.moveDown(0.4);
    const s = report.scores;
    const rows = [
      ['Overall Readiness', `${s.overallReadiness}%`],
      ['Aptitude & Reasoning', `${s.aptitude}%`],
      ['Programming & Coding', `${s.programming}%`],
      ['Technical Interview', `${s.technicalInterview}%`],
      ['Group Discussion', `${s.groupDiscussion}%`],
      ['HR Interview', `${s.hrInterview}%`],
      ['Resume ATS Readiness', `${s.resume}%`],
    ];
    for (const [label, val] of rows) {
      doc.fontSize(11).fillColor('#1E293B').text(`• ${label}: ${val}`);
    }

    doc.moveDown();
    doc.fontSize(14).fillColor('#111827').text('Detected Weaknesses');
    doc.moveDown(0.3);
    for (const w of report.detectedWeaknesses) {
      doc.fontSize(11).fillColor('#B91C1C').text(`- ${w}`);
    }

    if (report.repeatedMistakes.length > 0) {
      doc.moveDown();
      doc.fontSize(14).fillColor('#111827').text('Repeated Mistakes');
      doc.moveDown(0.3);
      for (const m of report.repeatedMistakes) {
        doc.fontSize(11).fillColor('#92400E').text(`- ${m}`);
      }
    }

    doc.moveDown();
    doc.fontSize(14).fillColor('#111827').text('Personalized Recommendations');
    doc.moveDown(0.3);
    for (const r of report.recommendations) {
      doc.fontSize(11).fillColor('#065F46').text(`✓ ${r}`);
    }

    doc.moveDown(2);
    doc.fontSize(9).fillColor('#64748B').text('Generated by CAREERAI — Prepare Smarter. Practice Real Interviews. Build Your Career.');
    doc.end();
  } catch (err) {
    next(err);
  }
});

export default router;
