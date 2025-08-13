import type { Router } from 'express';
import { z } from 'zod';

import { Answer } from '../../db/models/answer';
import { Assessment } from '../../db/models/assessment';
import { AssessmentSession } from '../../db/models/assessmentSession';
import { Question } from '../../db/models/question';
import { validate } from '../middlewares/validate';

const startSchema = z.object({ respondentId: z.string().min(1).optional() });
const answerSchema = z.object({ value: z.any() });

const codeParam = z.object({ code: z.string().min(1) });
const questionParam = z.object({ slug: z.string().min(1) });
const sessionParam = z.object({ sessionId: z.string().uuid() });

export function registerAssessmentRoutes(router: Router): void {
  // Get assessment and the first question
  router.get('/assessment/:code', validate({ params: codeParam }), async (req, res) => {
    const { code } = req.params;
    const assessment = await Assessment.findOne({ where: { code, isActive: true } });
    if (!assessment) return res.status(404).json({ error: { message: 'Assessment not found' } });
    const firstQuestion = await Question.findOne({
      where: { assessmentId: assessment.id },
      order: [['order', 'ASC']],
    });
    res.json({ assessment: { code: assessment.code, title: assessment.title }, firstQuestionSlug: firstQuestion?.slug ?? null });
  });

  // Get specific question by slug
  router.get(
    '/assessment/:code/question/:slug',
    validate({ params: codeParam.merge(questionParam) }),
    async (req, res) => {
    const { code, slug } = req.params;
    const assessment = await Assessment.findOne({ where: { code, isActive: true } });
    if (!assessment) return res.status(404).json({ error: { message: 'Assessment not found' } });
    const question = await Question.findOne({ where: { assessmentId: assessment.id, slug } });
    if (!question) return res.status(404).json({ error: { message: 'Question not found' } });
      // Compute previous/next slugs
    const all = await Question.findAll({ where: { assessmentId: assessment.id }, order: [['order', 'ASC']] });
    const idx = all.findIndex((q) => q.slug === slug);
    const prevSlug = idx > 0 ? all[idx - 1].slug : null;
    const nextSlug = idx >= 0 && idx < all.length - 1 ? all[idx + 1].slug : null;
    res.json({
      question: {
        slug: question.slug,
        type: question.type,
        label: question.label,
        description: question.description,
        order: question.order,
        metadata: question.metadata,
      },
      prevSlug,
      nextSlug,
    });
    },
  );

  // Start or resume a session for an assessment
  router.post('/assessment/:code/start', validate({ params: codeParam, body: startSchema }), async (req, res) => {
    const { code } = req.params;
    const assessment = await Assessment.findOne({ where: { code, isActive: true } });
    if (!assessment) return res.status(404).json({ error: { message: 'Assessment not found' } });
    const session = await AssessmentSession.create({ assessmentId: assessment.id, respondentId: req.body.respondentId ?? null });
    const firstQuestion = await Question.findOne({ where: { assessmentId: assessment.id }, order: [['order', 'ASC']] });
    res.status(201).json({ sessionId: session.id, firstQuestionSlug: firstQuestion?.slug ?? null });
  });

  // Save/update an answer for a session
  router.put('/assessment/:code/session/:sessionId/question/:slug', validate({ params: codeParam.merge(sessionParam).merge(questionParam), body: answerSchema }), async (req, res) => {
    const { code, sessionId, slug } = req.params;
    const assessment = await Assessment.findOne({ where: { code, isActive: true } });
    if (!assessment) return res.status(404).json({ error: { message: 'Assessment not found' } });
    const session = await AssessmentSession.findOne({ where: { id: sessionId, assessmentId: assessment.id, status: 'in_progress' } });
    if (!session) return res.status(404).json({ error: { message: 'Session not found' } });
    const question = await Question.findOne({ where: { assessmentId: assessment.id, slug } });
    if (!question) return res.status(404).json({ error: { message: 'Question not found' } });
    await Answer.upsert(
      { sessionId: session.id, questionId: question.id, value: req.body.value },
      { conflictFields: ['sessionId', 'questionId'] },
    );
    res.json({ ok: true });
  });

  // Submit a session
  router.post('/assessment/:code/session/:sessionId/submit', validate({ params: codeParam.merge(sessionParam) }), async (req, res) => {
    const { code, sessionId } = req.params;
    const assessment = await Assessment.findOne({ where: { code, isActive: true } });
    if (!assessment) return res.status(404).json({ error: { message: 'Assessment not found' } });
    const session = await AssessmentSession.findOne({ where: { id: sessionId, assessmentId: assessment.id } });
    if (!session) return res.status(404).json({ error: { message: 'Session not found' } });
    session.status = 'submitted';
    await session.save();
    res.json({ ok: true });
  });

  // Get result for a submitted session
  router.get('/assessment/:code/session/:sessionId/result', validate({ params: codeParam.merge(sessionParam) }), async (req, res) => {
    const { code, sessionId } = req.params;
    const assessment = await Assessment.findOne({ where: { code, isActive: true } });
    if (!assessment) return res.status(404).json({ error: { message: 'Assessment not found' } });
    const session = await AssessmentSession.findOne({ where: { id: sessionId, assessmentId: assessment.id } });
    if (!session) return res.status(404).json({ error: { message: 'Session not found' } });
    if (session.status !== 'submitted') return res.status(409).json({ error: { message: 'Session not submitted' } });

    const questions = await Question.findAll({ where: { assessmentId: assessment.id }, order: [['order', 'ASC']] });
    const answers = await Answer.findAll({ where: { sessionId: session.id } });
    const byQuestionId = new Map(answers.map((a) => [a.get('questionId') as string, a]));

    const items = questions.map((q) => {
      const ans = byQuestionId.get(q.id);
      return {
        slug: q.slug,
        type: q.type,
        label: q.label,
        order: q.order,
        value: ans ? (ans.get('value') as unknown) ?? null : null,
      };
    });

    const totalQuestions = questions.length;
    const answeredQuestions = items.filter((i) => i.value !== null && i.value !== '').length;
    const likertValues = items
      .filter((i) => i.type === 'likert')
      .map((i) => (typeof i.value === 'number' ? i.value : Number.isFinite(Number(i.value)) ? Number(i.value) : null))
      .filter((v): v is number => typeof v === 'number');
    const likertAverage = likertValues.length ? likertValues.reduce((a, b) => a + b, 0) / likertValues.length : null;

    res.json({
      assessment: { code: assessment.code, title: assessment.title },
      session: { id: session.id, status: session.status },
      summary: { totalQuestions, answeredQuestions, likertAverage },
      answers: items,
    });
  });
}
