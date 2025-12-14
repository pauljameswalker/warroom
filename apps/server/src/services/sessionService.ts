import { v4 as uuid } from 'uuid';
import type {
  Session,
  SessionConfig,
  SessionStatus,
  Message,
  Interjection,
  AgentConfig,
} from '@warroom/shared';
import { MODERATOR_PERSONA, ALL_PERSONAS, DEFAULT_PROVIDER, DEFAULT_MODEL, DEFAULT_TEMPERATURE, DEFAULT_MAX_TOKENS } from '@warroom/shared';
import { documentService } from './documentService.js';
import { turnManager } from './turnManager.js';
import { broadcastToSession } from '../websocket/index.js';

// In-memory storage
const sessions = new Map<string, Session>();

function createDefaultAgent(persona: typeof MODERATOR_PERSONA, overrides?: Partial<AgentConfig>): AgentConfig {
  return {
    id: uuid(),
    persona,
    llmProvider: DEFAULT_PROVIDER,
    llmModel: DEFAULT_MODEL,
    temperature: DEFAULT_TEMPERATURE,
    maxTokens: DEFAULT_MAX_TOKENS,
    isActive: true,
    ...overrides,
  };
}

export const sessionService = {
  async createSession(config: SessionConfig): Promise<Session> {
    const sessionId = uuid();

    // Create moderator
    const moderator = createDefaultAgent(MODERATOR_PERSONA, config.moderatorConfig);

    // Create participants
    const participants = config.participantConfigs.map((pc, index) => {
      const defaultPersona = ALL_PERSONAS[index] || ALL_PERSONAS[0];
      return createDefaultAgent(pc.persona || defaultPersona, pc);
    });

    // Get the document if provided
    const document = config.documentId ? documentService.getDocument(config.documentId) : null;

    const session: Session = {
      id: sessionId,
      status: 'setup',
      mode: config.mode,
      title: config.title,
      createdAt: new Date().toISOString(),
      startedAt: null,
      endedAt: null,
      document: document || null,
      moderator,
      participants,
      messages: [],
      currentSpeaker: null,
      turnQueue: [],
      summary: null,
    };

    sessions.set(sessionId, session);
    return session;
  },

  getSession(id: string): Session | undefined {
    return sessions.get(id);
  },

  async startSession(id: string): Promise<Session> {
    const session = sessions.get(id);
    if (!session) throw new Error('Session not found');

    session.status = 'reading';
    session.startedAt = new Date().toISOString();

    // Broadcast session start
    broadcastToSession(id, {
      type: 'session_start',
      sessionId: id,
      payload: { session },
      timestamp: new Date().toISOString(),
    });

    // Start the turn management
    setTimeout(() => {
      turnManager.startDiscussion(session);
    }, 1000);

    return session;
  },

  pauseSession(id: string): Session {
    const session = sessions.get(id);
    if (!session) throw new Error('Session not found');

    session.status = 'paused';
    turnManager.pauseDiscussion(id);

    broadcastToSession(id, {
      type: 'session_pause',
      sessionId: id,
      payload: {},
      timestamp: new Date().toISOString(),
    });

    return session;
  },

  async resumeSession(id: string): Promise<Session> {
    const session = sessions.get(id);
    if (!session) throw new Error('Session not found');

    session.status = 'discussing';
    turnManager.resumeDiscussion(session);

    broadcastToSession(id, {
      type: 'session_resume',
      sessionId: id,
      payload: {},
      timestamp: new Date().toISOString(),
    });

    return session;
  },

  async endSession(id: string): Promise<Session> {
    const session = sessions.get(id);
    if (!session) throw new Error('Session not found');

    // Use turnManager to properly end and auto-save
    turnManager.endDiscussion(id);

    return session;
  },

  async handleInterjection(sessionId: string, interjection: Omit<Interjection, 'id' | 'timestamp'>): Promise<void> {
    const session = sessions.get(sessionId);
    if (!session) throw new Error('Session not found');

    const fullInterjection: Interjection = {
      ...interjection,
      id: uuid(),
      timestamp: new Date().toISOString(),
    };

    // Add user to turn queue or handle immediately based on type
    await turnManager.handleInterjection(session, fullInterjection);

    broadcastToSession(sessionId, {
      type: 'user_interjection',
      sessionId,
      payload: fullInterjection,
      timestamp: new Date().toISOString(),
    });
  },

  addMessage(sessionId: string, message: Message): void {
    const session = sessions.get(sessionId);
    if (!session) return;

    session.messages.push(message);
  },

  updateSessionDocument(sessionId: string, documentId: string): void {
    const session = sessions.get(sessionId);
    const document = documentService.getDocument(documentId);
    if (session && document) {
      session.document = document;
    }
  },

  async generateSummary(id: string): Promise<string> {
    const session = sessions.get(id);
    if (!session) throw new Error('Session not found');

    // Simple summary generation (replace with LLM in production)
    const messageCount = session.messages.length;
    const participants = session.participants.map((p) => p.persona.name).join(', ');

    return `
## Session Summary

**Title:** ${session.title}
**Mode:** ${session.mode}
**Duration:** ${session.startedAt} - ${session.endedAt || 'Ongoing'}
**Messages:** ${messageCount}

### Participants
${participants}

### Key Points
${session.messages.slice(-5).map((m) => `- ${m.agentName}: ${m.content.slice(0, 100)}...`).join('\n')}
    `.trim();
  },

  async exportSession(id: string, format: string): Promise<Buffer | string> {
    const session = sessions.get(id);
    if (!session) throw new Error('Session not found');

    if (format === 'md') {
      let markdown = `# ${session.title}\n\n`;
      markdown += `**Mode:** ${session.mode}\n`;
      markdown += `**Date:** ${session.createdAt}\n\n`;
      markdown += `## Transcript\n\n`;

      for (const message of session.messages) {
        markdown += `### ${message.agentName} (${message.llmProvider})\n`;
        markdown += `${message.content}\n\n`;
      }

      if (session.summary) {
        markdown += `\n${session.summary}`;
      }

      return markdown;
    }

    // For PDF and DOCX, return markdown for now (implement proper generation later)
    return this.exportSession(id, 'md');
  },
};
