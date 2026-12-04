import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { z } from 'zod';
import { User } from '../models/User';
import { StudentProfile } from '../models/StudentProfile';
import { FacultyProfile } from '../models/FacultyProfile';
import { Notification } from '../models/Notification';
import {
  AuthRequest,
  requireAuth,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../middleware/auth';
import { AppError } from '../middleware/error';
import { logAudit } from '../middleware/audit';

const router = Router();

const registerSchema = z.object({
  fullName: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  role: z.enum(['student', 'faculty']).optional().default('student'),
  college: z.string().optional().default(''),
  degree: z.string().optional().default('B.Tech / B.E.'),
  department: z.string().optional().default('Computer Science & Engineering'),
  graduationYear: z.number().int().min(2020).max(2032).optional().default(2027),
  cgpaOrPercentage: z.number().min(0).max(100).optional().default(0),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post('/register', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = registerSchema.parse(req.body);
    const existing = await User.findOne({ email: data.email.toLowerCase() });
    if (existing) {
      throw new AppError('An account with this email already exists.', 409);
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    const emailVerificationToken = crypto.randomBytes(24).toString('hex');

    const user = await User.create({
      fullName: data.fullName,
      email: data.email.toLowerCase(),
      passwordHash,
      role: data.role,
      isEmailVerified: false,
      emailVerificationToken,
    });

    if (data.role === 'student') {
      await StudentProfile.create({
        userId: user._id,
        college: data.college,
        degree: data.degree,
        department: data.department,
        graduationYear: data.graduationYear,
        cgpaOrPercentage: data.cgpaOrPercentage,
      });
    } else if (data.role === 'faculty') {
      await FacultyProfile.create({
        userId: user._id,
        college: data.college,
        department: data.department,
      });
    }

    await Notification.create({
      userId: user._id,
      title: 'Welcome to CAREERAI',
      message: 'Complete your career profile and initial skill assessment to unlock your personalized placement roadmap.',
      type: 'info',
      link: '/dashboard/profile',
    });

    const payload = {
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      fullName: user.fullName,
    };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    await User.findByIdAndUpdate(user._id, {
      $push: { refreshTokens: refreshToken },
      lastLoginAt: new Date(),
    });

    await logAudit({
      userId: user._id.toString(),
      action: 'REGISTER',
      resource: 'User',
      resourceId: user._id.toString(),
      req,
    });

    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      data: {
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          isEmailVerified: user.isEmailVerified,
        },
        accessToken,
        refreshToken,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = loginSchema.parse(req.body);
    const user = await User.findOne({ email: data.email.toLowerCase() }).select('+passwordHash +refreshTokens');
    if (!user || !user.isActive) {
      throw new AppError('Invalid email or password.', 401);
    }

    const isMatch = await bcrypt.compare(data.password, user.passwordHash);
    if (!isMatch) {
      throw new AppError('Invalid email or password.', 401);
    }

    const payload = {
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      fullName: user.fullName,
    };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    const updatedTokens = [...(user.refreshTokens || []).slice(-4), refreshToken];
    await User.findByIdAndUpdate(user._id, {
      refreshTokens: updatedTokens,
      lastLoginAt: new Date(),
    });

    await logAudit({
      userId: user._id.toString(),
      action: 'LOGIN',
      resource: 'User',
      resourceId: user._id.toString(),
      req,
    });

    res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          isEmailVerified: user.isEmailVerified,
        },
        accessToken,
        refreshToken,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/refresh', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = z.object({ refreshToken: z.string().min(1) }).parse(req.body);
    const decoded = verifyRefreshToken(refreshToken);

    const user = await User.findById(decoded.userId).select('+refreshTokens');
    if (!user || !user.refreshTokens.includes(refreshToken)) {
      throw new AppError('Invalid or revoked refresh token.', 401);
    }

    const payload = {
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      fullName: user.fullName,
    };
    const newAccessToken = signAccessToken(payload);

    res.json({
      success: true,
      data: { accessToken: newAccessToken },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = req.body || {};
    if (req.user) {
      if (refreshToken) {
        await User.findByIdAndUpdate(req.user.userId, { $pull: { refreshTokens: refreshToken } });
      } else {
        await User.findByIdAndUpdate(req.user.userId, { refreshTokens: [] });
      }
      await logAudit({
        userId: req.user.userId,
        action: 'LOGOUT',
        resource: 'User',
        resourceId: req.user.userId,
        req,
      });
    }
    res.json({ success: true, message: 'Logged out successfully.' });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = await User.findById(req.user!.userId);
    if (!user) {
      throw new AppError('User not found.', 404);
    }
    res.json({
      success: true,
      data: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
        lastLoginAt: user.lastLoginAt,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/forgot-password', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email } = z.object({ email: z.string().email() }).parse(req.body);
    const user = await User.findOne({ email: email.toLowerCase() });
    if (user) {
      const token = crypto.randomBytes(20).toString('hex');
      await User.findByIdAndUpdate(user._id, {
        passwordResetToken: token,
        passwordResetExpires: new Date(Date.now() + 3600_000),
      });
      // In development without SMTP, log token safely on server console
      if (process.env.NODE_ENV !== 'production') {
        console.info(`[CAREERAI Auth] Password reset token for ${email}: ${token}`);
      }
    }
    res.json({
      success: true,
      message: 'If an account with that email exists, a password reset instruction has been issued.',
    });
  } catch (err) {
    next(err);
  }
});

router.post('/reset-password', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token, newPassword } = z
      .object({ token: z.string().min(10), newPassword: z.string().min(8) })
      .parse(req.body);
    const user = await User.findOne({
      passwordResetToken: token,
      passwordResetExpires: { $gt: new Date() },
    });
    if (!user) {
      throw new AppError('Invalid or expired password reset token.', 400);
    }
    const passwordHash = await bcrypt.hash(newPassword, 10);
    await User.findByIdAndUpdate(user._id, {
      passwordHash,
      passwordResetToken: undefined,
      passwordResetExpires: undefined,
      refreshTokens: [],
    });
    res.json({ success: true, message: 'Password reset successful. Please sign in again.' });
  } catch (err) {
    next(err);
  }
});

export default router;
