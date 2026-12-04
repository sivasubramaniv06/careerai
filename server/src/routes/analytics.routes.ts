import { Router, Response, NextFunction } from 'express';
import { AuthRequest, requireAuth } from '../middleware/auth';
import { JobListing } from '../models/JobListing';
import { SalaryDataset } from '../models/SalaryDataset';
import { StudentProfile } from '../models/StudentProfile';
import { JobRole } from '../models/JobRole';
import { Company } from '../models/Company';
import { AssessmentAttempt } from '../models/AssessmentAttempt';
import { CodingSubmission } from '../models/CodingSubmission';
import { InterviewSession } from '../models/InterviewSession';
import { ResumeAnalysis } from '../models/ResumeAnalysis';

const router = Router();

router.get('/market', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { location, experienceLevel } = req.query;
    const jobFilter: Record<string, unknown> = { isActive: true };
    const salaryFilter: Record<string, unknown> = {};

    if (location && typeof location === 'string' && location !== 'all') {
      jobFilter.location = { $regex: location, $options: 'i' };
      salaryFilter.city = { $regex: location, $options: 'i' };
    }
    if (experienceLevel && typeof experienceLevel === 'string' && experienceLevel !== 'all') {
      jobFilter.experienceLevel = experienceLevel;
      salaryFilter.experienceLevel = experienceLevel;
    }

    const [jobs, salaries] = await Promise.all([
      JobListing.find(jobFilter),
      SalaryDataset.find(salaryFilter),
    ]);

    const domainDemandMap: Record<string, number> = {};
    const skillDemandMap: Record<string, number> = {};
    const companyHiringMap: Record<string, number> = {};

    for (const j of jobs) {
      domainDemandMap[j.domainSlug] = (domainDemandMap[j.domainSlug] || 0) + 1;
      companyHiringMap[j.companyName] = (companyHiringMap[j.companyName] || 0) + 1;
      for (const s of j.requiredSkills) {
        skillDemandMap[s] = (skillDemandMap[s] || 0) + 1;
      }
    }

    const domainDemand = Object.entries(domainDemandMap)
      .map(([domain, openings]) => ({ domain, openings }))
      .sort((a, b) => b.openings - a.openings);

    const topSkills = Object.entries(skillDemandMap)
      .map(([skill, count]) => ({ skill, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 12);

    const companyDistribution = Object.entries(companyHiringMap)
      .map(([company, openings]) => ({ company, openings }))
      .sort((a, b) => b.openings - a.openings)
      .slice(0, 10);

    const salaryByRole = salaries.slice(0, 12).map((s) => ({
      role: s.roleTitle,
      city: s.city,
      minLPA: s.fixedMinLPA,
      medianLPA: s.totalMedianLPA,
      maxLPA: s.fixedMaxLPA + s.variableMaxLPA,
      source: s.source,
      sampleSize: s.sampleSize,
      isSampleData: s.isSampleData,
    }));

    res.json({
      success: true,
      data: {
        metadata: {
          totalListingsAnalyzed: jobs.length,
          salaryBenchmarksCount: salaries.length,
          source: 'CAREERAI Curated Indian IT Benchmark & Sample Job Dataset',
          lastUpdated: new Date().toISOString(),
          note: 'Clearly labelled sample & benchmark data; not live scraped feeds.',
        },
        domainDemand,
        topSkills,
        companyDistribution,
        salaryByRole,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/salary-estimate', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const profile = await StudentProfile.findOne({ userId: req.user!.userId });
    const roleSlug = (req.query.roleSlug as string) || profile?.selectedRoleSlug || 'software-engineer';
    const city = (req.query.city as string) || profile?.preferredLocations?.[0] || 'Bengaluru';

    const [role, benchmarks, attempts, acceptedCoding, interviews, latestResume] = await Promise.all([
      JobRole.findOne({ slug: roleSlug }),
      SalaryDataset.find({ roleSlug }),
      AssessmentAttempt.find({ userId: req.user!.userId }),
      CodingSubmission.countDocuments({ userId: req.user!.userId, status: 'accepted' }),
      InterviewSession.find({ userId: req.user!.userId, status: 'completed' }),
      ResumeAnalysis.findOne({ userId: req.user!.userId }).sort({ createdAt: -1 }),
    ]);

    const aptitudeAvg =
      attempts.filter((a) => a.type === 'aptitude' || a.type === 'initial').reduce((acc, a) => acc + a.percentage, 0) /
        Math.max(1, attempts.filter((a) => a.type === 'aptitude' || a.type === 'initial').length) || 0;

    const technicalAvg =
      attempts.filter((a) => a.type === 'technical').reduce((acc, a) => acc + a.percentage, 0) /
        Math.max(1, attempts.filter((a) => a.type === 'technical').length) || 0;

    const interviewAvg =
      interviews.reduce((acc, i) => acc + (i.evaluation?.overallScore || 0), 0) / Math.max(1, interviews.length) || 0;

    const codingReadiness = Math.min(100, acceptedCoding * 15 + 20);
    const resumeReadiness = latestResume?.atsScore || 45;
    const overallReadiness = Math.round(
      aptitudeAvg * 0.2 + technicalAvg * 0.25 + codingReadiness * 0.25 + interviewAvg * 0.15 + resumeReadiness * 0.15
    );

    const cityMatch = benchmarks.find((b) => b.city.toLowerCase() === city.toLowerCase()) || benchmarks[0];
    const baseMin = cityMatch?.fixedMinLPA ?? 4.0;
    const baseMax = cityMatch?.fixedMaxLPA ?? 8.5;
    const variableMax = cityMatch?.variableMaxLPA ?? 1.0;

    // Transparent, explainable adjustment factor based on readiness
    const readinessFactor = 0.85 + (overallReadiness / 100) * 0.35;
    const estimatedMinLPA = Number((baseMin * readinessFactor).toFixed(1));
    const estimatedMaxLPA = Number(((baseMax + variableMax) * readinessFactor).toFixed(1));

    res.json({
      success: true,
      data: {
        roleTitle: role?.title || roleSlug,
        city,
        salaryEstimate: {
          estimatedAnnualCTC: `${estimatedMinLPA} – ${estimatedMaxLPA} LPA`,
          fixedRangeLPA: `${estimatedMinLPA} – ${Number((baseMax * readinessFactor).toFixed(1))} LPA`,
          variableBonusLPA: `Up to ${variableMax} LPA`,
          medianReferenceLPA: cityMatch?.totalMedianLPA ?? 6.2,
          source: cityMatch?.source || 'Estimated Indian IT Entry-Level Benchmark',
          confidenceLevel: cityMatch?.confidenceLevel || 'estimated',
          lastUpdated: cityMatch?.lastUpdated || new Date(),
        },
        readiness: {
          technicalReadiness: Math.round(technicalAvg),
          aptitudeReadiness: Math.round(aptitudeAvg),
          codingReadiness: Math.round(codingReadiness),
          interviewReadiness: Math.round(interviewAvg),
          resumeReadiness: Math.round(resumeReadiness),
          overallPreparationScore: overallReadiness,
          disclaimer:
            'This is a placement-readiness score based on your platform assessments, NOT a statistical hiring probability or guarantee.',
        },
        explainableFactors: [
          `Target Role: ${role?.title || roleSlug} in ${city}`,
          `Technical Skills Recorded: ${profile?.technicalSkills?.length || 0}`,
          `Coding Problems Solved: ${acceptedCoding}`,
          `Completed Mock Interviews: ${interviews.length}`,
        ],
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/recommendations', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const profile = await StudentProfile.findOne({ userId: req.user!.userId });
    const studentSkills = new Set(
      [...(profile?.technicalSkills || []), ...(profile?.programmingLanguages || [])].map((s) => s.toLowerCase())
    );

    const [roles, companies, jobs] = await Promise.all([
      JobRole.find({ isActive: true }),
      Company.find({ isActive: true }),
      JobListing.find({ isActive: true }).limit(20),
    ]);

    const roleRecommendations = roles
      .map((r) => {
        const matched = r.requiredSkills.filter((s) => studentSkills.has(s.toLowerCase()));
        const missing = r.requiredSkills.filter((s) => !studentSkills.has(s.toLowerCase()));
        const matchPct = Math.round((matched.length / Math.max(1, r.requiredSkills.length)) * 100);
        return {
          slug: r.slug,
          title: r.title,
          domainSlug: r.domainSlug,
          matchPercentage: matchPct,
          reasons: matched.length > 0 ? matched.map((m) => `Skill match: ${m}`) : ['Core engineering alignment'],
          missingSkills: missing,
        };
      })
      .sort((a, b) => b.matchPercentage - a.matchPercentage)
      .slice(0, 6);

    const companyRecommendations = companies
      .map((c) => {
        const matched = c.requiredTechnicalSkills.filter((s) => studentSkills.has(s.toLowerCase()));
        const missing = c.requiredTechnicalSkills.filter((s) => !studentSkills.has(s.toLowerCase()));
        const score = Math.round((matched.length / Math.max(1, c.requiredTechnicalSkills.length)) * 100);
        const tier =
          score >= 60
            ? 'Highly Relevant'
            : score >= 30
              ? 'Potentially Suitable'
              : 'Requires Additional Preparation';
        return {
          slug: c.slug,
          name: c.name,
          businessCategory: c.businessCategory,
          tier,
          matchScore: score,
          matchingSkills: matched,
          missingSkills: missing,
          recommendedAssessment: `${c.name} Simulated Placement Track`,
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 12);

    res.json({
      success: true,
      data: {
        roleRecommendations,
        companyRecommendations,
        relevantJobs: jobs.slice(0, 8),
        disclaimer: 'Recommendations are based on documented skill requirements and do not guarantee hiring outcomes.',
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
