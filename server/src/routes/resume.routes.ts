import { Router, Response, NextFunction } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import PDFDocument from 'pdfkit';
import { z } from 'zod';
import { AuthRequest, requireAuth } from '../middleware/auth';
import { Resume } from '../models/Resume';
import { ResumeAnalysis } from '../models/ResumeAnalysis';
import { JobRole } from '../models/JobRole';
import { env } from '../config/env';
import { AppError } from '../middleware/error';

const router = Router();

const uploadDir = path.resolve(env.UPLOAD_DIR, 'resumes');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const safeName = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    cb(null, safeName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: env.MAX_FILE_SIZE_MB * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, DOCX, and TXT resumes are allowed.'));
    }
  },
});

function extractResumeSections(text: string) {
  const lower = text.toLowerCase();
  const knownSkills = [
    'Java', 'Python', 'C++', 'C', 'JavaScript', 'TypeScript', 'React', 'Angular', 'Vue',
    'Node.js', 'Express', 'Spring Boot', 'MongoDB', 'SQL', 'MySQL', 'PostgreSQL', 'AWS',
    'Azure', 'GCP', 'Docker', 'Kubernetes', 'Git', 'HTML', 'CSS', 'Tailwind', 'Machine Learning',
    'Deep Learning', 'TensorFlow', 'PyTorch', 'Power BI', 'Tableau', 'Selenium', 'REST API',
  ];

  const skills = knownSkills.filter((s) => lower.includes(s.toLowerCase()));
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  const education = lines.filter((l) => /b\.tech|b\.e\.|mca|b\.sc|university|college|cgpa|gpa|institute/i.test(l)).slice(0, 5);
  const projects = lines.filter((l) => /project|built|developed|implemented|github/i.test(l)).slice(0, 6);
  const internships = lines.filter((l) => /intern|trainee|apprentice/i.test(l)).slice(0, 4);
  const certifications = lines.filter((l) => /certif|aws certified|coursera|udemy|nptel|oracle/i.test(l)).slice(0, 5);

  return {
    education,
    skills,
    projects,
    internships,
    certifications,
    experience: internships,
  };
}

router.post('/upload', requireAuth, upload.single('resume'), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.file) {
      throw new AppError('Please attach a PDF or DOCX resume file.', 400);
    }

    let extractedText = '';
    const buffer = fs.readFileSync(req.file.path);

    if (req.file.mimetype === 'application/pdf') {
      const parsed = await pdfParse(buffer);
      extractedText = parsed.text || '';
    } else if (req.file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      const parsed = await mammoth.extractRawText({ buffer });
      extractedText = parsed.value || '';
    } else {
      extractedText = buffer.toString('utf-8');
    }

    const parsedData = extractResumeSections(extractedText);
    const count = await Resume.countDocuments({ userId: req.user!.userId });

    const resume = await Resume.create({
      userId: req.user!.userId,
      versionName: req.body.versionName || `Resume v${count + 1}`,
      fileName: req.file.originalname,
      filePath: req.file.path,
      mimeType: req.file.mimetype,
      fileSizeBytes: req.file.size,
      extractedText,
      parsedData,
    });

    res.status(201).json({ success: true, data: resume });
  } catch (err) {
    next(err);
  }
});

router.get('/', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const resumes = await Resume.find({ userId: req.user!.userId }).sort({ createdAt: -1 });
    res.json({ success: true, data: resumes });
  } catch (err) {
    next(err);
  }
});

router.post('/analyze', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { resumeId, targetRoleSlug, jobDescriptionText } = z
      .object({
        resumeId: z.string(),
        targetRoleSlug: z.string().default('software-engineer'),
        jobDescriptionText: z.string().optional(),
      })
      .parse(req.body);

    const resume = await Resume.findOne({ _id: resumeId, userId: req.user!.userId });
    if (!resume) throw new AppError('Resume not found.', 404);

    const role = await JobRole.findOne({ slug: targetRoleSlug });
    const requiredSkills = role?.requiredSkills || ['Data Structures', 'Algorithms', 'SQL', 'Git', 'REST APIs'];

    const textLower = resume.extractedText.toLowerCase();
    const matchingSkills = requiredSkills.filter((s) => textLower.includes(s.toLowerCase()));
    const missingSkills = requiredSkills.filter((s) => !textLower.includes(s.toLowerCase()));

    const missingSections: string[] = [];
    if (resume.parsedData.education.length === 0) missingSections.push('Education');
    if (resume.parsedData.projects.length === 0) missingSections.push('Projects');
    if (resume.parsedData.skills.length === 0) missingSections.push('Technical Skills');

    const jdWords = (jobDescriptionText || '')
      .toLowerCase()
      .split(/[^a-z0-9+#.]+/)
      .filter((w) => w.length > 3);
    const uniqueJdKeywords = Array.from(new Set(jdWords)).slice(0, 20);
    const missingKeywords = uniqueJdKeywords.filter((kw) => !textLower.includes(kw)).slice(0, 8);

    const formattingScore = Math.max(55, 95 - missingSections.length * 15);
    const keywordScore = Math.round((matchingSkills.length / Math.max(1, requiredSkills.length)) * 100);
    const relevanceScore = jobDescriptionText
      ? Math.round(((uniqueJdKeywords.length - missingKeywords.length) / Math.max(1, uniqueJdKeywords.length)) * 100)
      : keywordScore;
    const atsScore = Math.round(formattingScore * 0.3 + keywordScore * 0.4 + relevanceScore * 0.3);

    const improvements: string[] = [];
    if (missingSkills.length > 0) {
      improvements.push(`Add demonstrable project bullets or coursework covering: ${missingSkills.slice(0, 4).join(', ')}.`);
    }
    if (missingSections.length > 0) {
      improvements.push(`Include clearly titled sections for: ${missingSections.join(', ')}.`);
    }
    if (!/\d+%|\d+x|\d+\+/.test(resume.extractedText)) {
      improvements.push('Quantify project impact with measurable metrics (e.g., latency reduced by 30%, 500+ users).');
    }

    const analysis = await ResumeAnalysis.create({
      userId: req.user!.userId,
      resumeId: resume._id,
      targetRoleSlug,
      jobDescriptionText,
      atsScore,
      formattingScore,
      keywordScore,
      relevanceScore,
      missingSections,
      spellingGrammarIssues: [],
      matchingSkills,
      missingSkills,
      missingKeywords,
      improvements,
      isDemoMode: true,
    });

    res.status(201).json({ success: true, data: analysis });
  } catch (err) {
    next(err);
  }
});

router.get('/analyses', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const analyses = await ResumeAnalysis.find({ userId: req.user!.userId })
      .populate('resumeId', 'versionName fileName')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: analyses });
  } catch (err) {
    next(err);
  }
});

router.get('/analyses/:id/pdf', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const analysis = await ResumeAnalysis.findOne({ _id: req.params.id, userId: req.user!.userId }).populate(
      'resumeId',
      'fileName versionName'
    );
    if (!analysis) throw new AppError('Resume analysis not found.', 404);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="CAREERAI-Resume-Report-${analysis._id}.pdf"`);

    const doc = new PDFDocument({ margin: 50 });
    doc.pipe(res);

    doc.fontSize(20).fillColor('#10172A').text('CAREERAI — Resume & ATS Improvement Report');
    doc.moveDown(0.5);
    doc.fontSize(11).fillColor('#475569').text(`Candidate: ${req.user!.fullName} (${req.user!.email})`);
    doc.text(`Target Role: ${analysis.targetRoleSlug}`);
    doc.text(`Generated: ${new Date(analysis.createdAt).toLocaleString('en-IN')}`);
    doc.moveDown();

    doc.fontSize(14).fillColor('#10172A').text(`Overall ATS Alignment Score: ${analysis.atsScore}%`);
    doc.fontSize(11).fillColor('#1E293B').text(`• Formatting Score: ${analysis.formattingScore}%`);
    doc.text(`• Skills Keyword Match: ${analysis.keywordScore}%`);
    doc.text(`• Job Description Relevance: ${analysis.relevanceScore}%`);
    doc.moveDown();

    doc.fontSize(13).fillColor('#065F46').text('Matching Skills Detected');
    doc.fontSize(11).fillColor('#1E293B').text(analysis.matchingSkills.join(', ') || 'None detected');
    doc.moveDown(0.6);

    doc.fontSize(13).fillColor('#B91C1C').text('Missing Role Skills');
    doc.fontSize(11).fillColor('#1E293B').text(analysis.missingSkills.join(', ') || 'None');
    doc.moveDown(0.6);

    if (analysis.missingKeywords.length > 0) {
      doc.fontSize(13).fillColor('#92400E').text('Missing JD Keywords');
      doc.fontSize(11).fillColor('#1E293B').text(analysis.missingKeywords.join(', '));
      doc.moveDown(0.6);
    }

    doc.fontSize(13).fillColor('#10172A').text('Actionable Resume Improvements');
    for (const imp of analysis.improvements) {
      doc.fontSize(11).fillColor('#1E293B').text(`• ${imp}`);
    }

    doc.moveDown(1.5);
    doc.fontSize(9).fillColor('#64748B').text('Note: Explainable keyword, section, and formatting heuristic — does not claim to replicate any proprietary vendor ATS algorithm.');
    doc.end();
  } catch (err) {
    next(err);
  }
});

export default router;
