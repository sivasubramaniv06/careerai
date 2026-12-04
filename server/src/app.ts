import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import { env } from './config/env';
import { errorHandler } from './middleware/error';

import authRoutes from './routes/auth.routes';
import profileRoutes from './routes/profile.routes';
import careersRoutes from './routes/careers.routes';
import companiesRoutes from './routes/companies.routes';
import assessmentsRoutes from './routes/assessments.routes';
import codingRoutes from './routes/coding.routes';
import resumeRoutes from './routes/resume.routes';
import interviewRoutes from './routes/interview.routes';
import gdRoutes from './routes/gd.routes';
import mentorRoutes from './routes/mentor.routes';
import analyticsRoutes from './routes/analytics.routes';
import reportsRoutes from './routes/reports.routes';
import trackerRoutes from './routes/tracker.routes';
import adminRoutes from './routes/admin.routes';
import notificationsRoutes from './routes/notifications.routes';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CLIENT_URL,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(cookieParser());

  if (env.NODE_ENV !== 'test') {
    app.use(
      '/api/',
      rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 400,
        standardHeaders: true,
        legacyHeaders: false,
      })
    );
  }

  app.get('/api/health', (_req, res) => {
    const dbState = mongoose.connection.readyState;
    res.json({
      success: true,
      service: 'CAREERAI API',
      timestamp: new Date().toISOString(),
      database: dbState === 1 ? 'connected' : 'disconnected',
      aiProvider: env.AI_PROVIDER,
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/profile', profileRoutes);
  app.use('/api/careers', careersRoutes);
  app.use('/api/companies', companiesRoutes);
  app.use('/api/assessments', assessmentsRoutes);
  app.use('/api/coding', codingRoutes);
  app.use('/api/resumes', resumeRoutes);
  app.use('/api/interviews', interviewRoutes);
  app.use('/api/gd', gdRoutes);
  app.use('/api/mentor', mentorRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/reports', reportsRoutes);
  app.use('/api/tracker', trackerRoutes);
  app.use('/api', adminRoutes);
  app.use('/api/notifications', notificationsRoutes);

  app.use(errorHandler);
  return app;
}
