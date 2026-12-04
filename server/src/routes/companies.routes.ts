import { Router, Request, Response, NextFunction } from 'express';
import { Company } from '../models/Company';
import { AppError } from '../middleware/error';

const router = Router();

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { category, search, location } = req.query;
    const filter: Record<string, unknown> = { isActive: true };
    if (category && typeof category === 'string' && category !== 'all') {
      filter.businessCategory = category;
    }
    if (location && typeof location === 'string') {
      filter.locations = { $regex: location, $options: 'i' };
    }
    if (search && typeof search === 'string') {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { industry: { $regex: search, $options: 'i' } },
        { mainHiringRoles: { $regex: search, $options: 'i' } },
        { requiredTechnicalSkills: { $regex: search, $options: 'i' } },
      ];
    }

    const companies = await Company.find(filter).sort({ name: 1 });
    res.json({ success: true, data: companies });
  } catch (err) {
    next(err);
  }
});

router.get('/:slug', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const company = await Company.findOne({ slug: req.params.slug, isActive: true });
    if (!company) {
      throw new AppError('Company profile not found.', 404);
    }
    res.json({ success: true, data: company });
  } catch (err) {
    next(err);
  }
});

export default router;
