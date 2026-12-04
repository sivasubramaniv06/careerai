import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { Domain } from '../models/Domain';
import { JobRole } from '../models/JobRole';
import { AppError } from '../middleware/error';

const router = Router();

router.get('/domains', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const domains = await Domain.find({ isActive: true }).sort({ order: 1 });
    res.json({ success: true, data: domains });
  } catch (err) {
    next(err);
  }
});

router.get('/roles', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { domainSlug, search } = req.query;
    const filter: Record<string, unknown> = { isActive: true };
    if (domainSlug && typeof domainSlug === 'string') {
      filter.domainSlug = domainSlug;
    }
    if (search && typeof search === 'string') {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { requiredSkills: { $regex: search, $options: 'i' } },
      ];
    }

    const roles = await JobRole.find(filter).sort({ title: 1 });
    res.json({ success: true, data: roles });
  } catch (err) {
    next(err);
  }
});

router.get('/roles/:slug', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const role = await JobRole.findOne({ slug: req.params.slug, isActive: true });
    if (!role) {
      throw new AppError('Job role not found.', 404);
    }
    res.json({ success: true, data: role });
  } catch (err) {
    next(err);
  }
});

router.post('/roles/compare', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slugs } = z.object({ slugs: z.array(z.string()).min(2).max(4) }).parse(req.body);
    const roles = await JobRole.find({ slug: { $in: slugs }, isActive: true });
    res.json({ success: true, data: roles });
  } catch (err) {
    next(err);
  }
});

export default router;
