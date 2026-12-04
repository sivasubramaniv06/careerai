import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../app';
import { connectDB, disconnectDB } from '../config/db';
import { User } from '../models/User';
import { StudentProfile } from '../models/StudentProfile';

const app = createApp();
const testEmail = `test_${Date.now()}@careerai.in`;
let studentToken = '';
let refreshToken = '';
let adminToken = '';

beforeAll(async () => {
  await connectDB();
});

afterAll(async () => {
  await User.deleteOne({ email: testEmail });
  await disconnectDB();
});

describe('CAREERAI API Integration Suite', () => {
  it('GET /api/health returns connected status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.database).toBe('connected');
  });

  it('POST /api/auth/register creates student and returns JWT tokens', async () => {
    const res = await request(app).post('/api/auth/register').send({
      fullName: 'Test Student',
      email: testEmail,
      password: 'Password@123',
      college: 'IIT Madras',
      department: 'Computer Science',
      graduationYear: 2027,
      cgpaOrPercentage: 8.8,
    });
    expect(res.status).toBe(201);
    expect(res.body.data.accessToken).toBeTruthy();
    studentToken = res.body.data.accessToken;
    refreshToken = res.body.data.refreshToken;
  });

  it('POST /api/auth/register rejects duplicate email', async () => {
    const res = await request(app).post('/api/auth/register').send({
      fullName: 'Test Student',
      email: testEmail,
      password: 'Password@123',
    });
    expect(res.status).toBe(409);
  });

  it('POST /api/auth/login authenticates seeded admin and enforces RBAC', async () => {
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'admin@careerai.in',
      password: 'Password@123',
    });
    expect(loginRes.status).toBe(200);
    adminToken = loginRes.body.data.accessToken;

    const studentAdminTry = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(studentAdminTry.status).toBe(403);

    const adminTry = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminTry.status).toBe(200);
    expect(adminTry.body.data.counts.companies).toBeGreaterThanOrEqual(36);
  });

  it('PUT /api/profile/student updates MongoDB profile', async () => {
    const res = await request(app)
      .put('/api/profile/student')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        technicalSkills: ['Java', 'React', 'SQL'],
        selectedDomainSlug: 'full-stack-development',
        selectedRoleSlug: 'java-full-stack-developer',
      });
    expect(res.status).toBe(200);
    expect(res.body.data.technicalSkills).toContain('Java');
  });

  it('GET /api/careers/domains and /api/companies return seeded Indian IT data', async () => {
    const domRes = await request(app).get('/api/careers/domains');
    expect(domRes.status).toBe(200);
    expect(domRes.body.data.length).toBe(12);

    const compRes = await request(app).get('/api/companies');
    expect(compRes.status).toBe(200);
    expect(compRes.body.data.length).toBeGreaterThanOrEqual(36);
  });

  it('POST /api/assessments/start and /submit evaluate and store attempt', async () => {
    const startRes = await request(app)
      .post('/api/assessments/start')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ type: 'aptitude', count: 5 });
    expect(startRes.status).toBe(200);
    const questions = startRes.body.data.questions;
    expect(questions.length).toBeGreaterThan(0);

    const submitRes = await request(app)
      .post('/api/assessments/submit')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        type: 'aptitude',
        title: startRes.body.data.title,
        answers: questions.map((q: { _id: string }) => ({ questionId: q._id, selectedOptionIndex: 0 })),
        timeSpentSeconds: 120,
      });
    expect(submitRes.status).toBe(201);
    expect(submitRes.body.data.attempt.maxScore).toBe(questions.length);
  });

  it('AI Interview session lifecycle (start -> turn -> end)', async () => {
    const startRes = await request(app)
      .post('/api/interviews/start')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ type: 'technical', roleSlug: 'java-full-stack-developer', difficulty: 'medium' });
    expect(startRes.status).toBe(201);
    const sessionId = startRes.body.data.session._id;

    const turnRes = await request(app)
      .post(`/api/interviews/${sessionId}/turn`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ answer: 'I built a campus placement portal using React, Node.js, and MongoDB with JWT authentication.' });
    expect(turnRes.status).toBe(200);
    expect(turnRes.body.data.aiMessage.content).toBeTruthy();

    const endRes = await request(app)
      .post(`/api/interviews/${sessionId}/end`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(endRes.status).toBe(200);
    expect(endRes.body.data.session.evaluation.overallScore).toBeGreaterThan(0);
  });

  it('Group Discussion AI room lifecycle (create -> speak -> end)', async () => {
    const createRes = await request(app)
      .post('/api/gd/rooms')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ title: 'AI Impact GD', topic: 'Will AI replace software developers?', mode: 'ai' });
    expect(createRes.status).toBe(201);
    const roomId = createRes.body.data.room._id;

    const speakRes = await request(app)
      .post(`/api/gd/rooms/${roomId}/speak`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ message: 'AI augments software engineers by automating boilerplate while humans own architecture and reliability.' });
    expect(speakRes.status).toBe(200);
    expect(speakRes.body.data.transcript.length).toBeGreaterThanOrEqual(3);

    const endRes = await request(app)
      .post(`/api/gd/rooms/${roomId}/end`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(endRes.status).toBe(200);
    expect(endRes.body.data.evaluation.overallScore).toBeGreaterThan(0);
  });

  it('Analytics, AI Mentor persistence, Coding Review, and PDF Report work end-to-end', async () => {
    const mentorRes = await request(app)
      .post('/api/mentor/chat')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ message: 'What should I learn today?' });
    expect(mentorRes.status).toBe(200);
    expect(mentorRes.body.data.reply).toBeTruthy();

    const histRes = await request(app)
      .get('/api/mentor/history')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(histRes.status).toBe(200);
    expect(histRes.body.data.length).toBeGreaterThanOrEqual(2);

    const codeSubRes = await request(app)
      .post('/api/coding/submit')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        problemSlug: 'two-sum-indices',
        language: 'python',
        code: 'def solve(nums, target):\n  seen = {}\n  for i, x in enumerate(nums):\n    if target - x in seen: return [seen[target - x], i]\n    seen[x] = i',
      });
    expect(codeSubRes.status).toBe(201);
    expect(codeSubRes.body.data.codeReview).toBeTruthy();
    expect(codeSubRes.body.data.codeReview.timeComplexity).toBeTruthy();

    const salRes = await request(app)
      .get('/api/analytics/salary-estimate')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(salRes.status).toBe(200);
    expect(salRes.body.data.salaryEstimate.estimatedAnnualCTC).toBeTruthy();

    const repRes = await request(app)
      .post('/api/reports/generate')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(repRes.status).toBe(201);
    const reportId = repRes.body.data._id;

    const pdfRes = await request(app)
      .get(`/api/reports/${reportId}/pdf`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(pdfRes.status).toBe(200);
    expect(pdfRes.headers['content-type']).toContain('application/pdf');
  }, 15000);

  it('POST /api/auth/refresh and /logout work properly', async () => {
    const refRes = await request(app).post('/api/auth/refresh').send({ refreshToken });
    expect(refRes.status).toBe(200);
    expect(refRes.body.data.accessToken).toBeTruthy();

    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ refreshToken });
    expect(logoutRes.status).toBe(200);

    // Clean up test student profile
    const u = await User.findOne({ email: testEmail });
    if (u) await StudentProfile.deleteOne({ userId: u._id });
  });
});
