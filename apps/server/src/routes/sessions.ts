import { Router } from 'express';
import { sessionService } from '../services/sessionService.js';
import type { SessionConfig } from '@warroom/shared';

export const sessionsRouter = Router();

// Create new session
sessionsRouter.post('/', async (req, res, next) => {
  try {
    const config: SessionConfig = req.body;
    const session = await sessionService.createSession(config);
    res.status(201).json(session);
  } catch (error) {
    next(error);
  }
});

// Get session by ID
sessionsRouter.get('/:id', async (req, res, next) => {
  try {
    const session = sessionService.getSession(req.params.id);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }
    res.json(session);
  } catch (error) {
    next(error);
  }
});

// Start session
sessionsRouter.post('/:id/start', async (req, res, next) => {
  try {
    const session = await sessionService.startSession(req.params.id);
    res.json(session);
  } catch (error) {
    next(error);
  }
});

// Pause session
sessionsRouter.post('/:id/pause', async (req, res, next) => {
  try {
    const session = sessionService.pauseSession(req.params.id);
    res.json(session);
  } catch (error) {
    next(error);
  }
});

// Resume session
sessionsRouter.post('/:id/resume', async (req, res, next) => {
  try {
    const session = await sessionService.resumeSession(req.params.id);
    res.json(session);
  } catch (error) {
    next(error);
  }
});

// End session
sessionsRouter.post('/:id/end', async (req, res, next) => {
  try {
    const session = await sessionService.endSession(req.params.id);
    res.json(session);
  } catch (error) {
    next(error);
  }
});

// User interjection
sessionsRouter.post('/:id/interject', async (req, res, next) => {
  try {
    await sessionService.handleInterjection(req.params.id, req.body);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

// Get session summary
sessionsRouter.get('/:id/summary', async (req, res, next) => {
  try {
    const summary = await sessionService.generateSummary(req.params.id);
    res.json({ summary });
  } catch (error) {
    next(error);
  }
});

// Export session
sessionsRouter.get('/:id/export', async (req, res, next) => {
  try {
    const format = (req.query.format as string) || 'md';
    const data = await sessionService.exportSession(req.params.id, format);

    const contentTypes: Record<string, string> = {
      md: 'text/markdown',
      pdf: 'application/pdf',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    };

    res.setHeader('Content-Type', contentTypes[format] || 'text/plain');
    res.setHeader('Content-Disposition', `attachment; filename="session-${req.params.id}.${format}"`);
    res.send(data);
  } catch (error) {
    next(error);
  }
});
