import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { documentsRouter } from './routes/documents.js';
import { sessionsRouter } from './routes/sessions.js';
import { llmRouter } from './routes/llm.js';
import agentsRouter from './routes/agents.js';
import { errorHandler } from './middleware/errorHandler.js';

export const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check
app.get('/api/health', (_, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/documents', documentsRouter);
app.use('/api/sessions', sessionsRouter);
app.use('/api/llm', llmRouter);
app.use('/api/agents', agentsRouter);

// Error handling
app.use(errorHandler);

// 404 handler
app.use((_, res) => {
  res.status(404).json({ error: 'Not found' });
});
