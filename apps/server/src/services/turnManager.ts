import { v4 as uuid } from 'uuid';
import type { Session, Message, Interjection, AgentConfig, DiscussionMode, PersonalityTraits } from '@warroom/shared';
import { getDiscussionModeById, DEFAULT_PERSONALITY_TRAITS } from '@warroom/shared';
import { llmService } from './llm/index.js';
import { broadcastToSession } from '../websocket/index.js';
import { sessionService } from './sessionService.js';

// Default limits
const DEFAULT_MAX_TURNS = 20;
const DEFAULT_MAX_TIME_MINUTES = 30;

// Track active discussions
interface DiscussionState {
  running: boolean;
  paused: boolean;
  abortController: AbortController | null;
  turnCount: number;
  startTime: number;
  maxTurns: number;
  maxTimeMs: number;
}

const activeDiscussions = new Map<string, DiscussionState>();

function buildModeratorPrompt(session: Session): string {
  const mode = getDiscussionModeById(session.mode);
  const participantList = session.participants
    .map((p) => `- ${p.persona.name}: ${p.persona.personality}`)
    .join('\n');

  return `You are the Moderator of a document review discussion session.

DOCUMENT SUMMARY:
${session.document?.summary || 'No document loaded'}

DOCUMENT CONTENT:
${session.document?.content?.slice(0, 8000) || 'No document content available'}

PARTICIPANTS:
${participantList}

DISCUSSION MODE: ${mode?.name || session.mode}
MODE INSTRUCTIONS: ${mode?.moderatorBehavior || 'Facilitate balanced discussion'}

YOUR RESPONSIBILITIES:
1. Open the session by introducing the document and participants
2. Manage turn-taking fairly based on the discussion mode
3. Keep discussion focused and productive
4. Summarize key points when useful
5. Ensure all perspectives are heard
6. Identify when consensus is reached or impasse exists

When selecting the next speaker, consider who hasn't spoken recently and who might have relevant expertise.

Keep your responses concise and focused on facilitation.`;
}

function buildTraitInstructions(traits: PersonalityTraits): string {
  const instructions: string[] = [];

  // Criticality: -5 = very critical, +5 = very supportive
  if (traits.criticality <= -4) {
    instructions.push('Be HIGHLY CRITICAL and skeptical. Actively look for flaws, weaknesses, gaps, and problems. Challenge assumptions aggressively. Point out what could go wrong. Do not accept claims at face value.');
  } else if (traits.criticality <= -2) {
    instructions.push('Be critical and questioning. Look for weaknesses and potential issues. Challenge assumptions and ask tough questions.');
  } else if (traits.criticality >= 4) {
    instructions.push('Be supportive and constructive. Focus on strengths and opportunities. Frame feedback positively.');
  } else if (traits.criticality >= 2) {
    instructions.push('Be generally supportive while noting areas for improvement. Balance positive observations with constructive suggestions.');
  }

  // Detail level: -5 = very brief, +5 = very detailed
  if (traits.detailLevel <= -4) {
    instructions.push('Be EXTREMELY BRIEF. Use bullet points. Maximum 2-3 sentences per point.');
  } else if (traits.detailLevel <= -2) {
    instructions.push('Keep responses concise and focused. Avoid lengthy explanations.');
  } else if (traits.detailLevel >= 4) {
    instructions.push('Provide THOROUGH, DETAILED analysis. Explain your reasoning fully. Include examples and evidence.');
  } else if (traits.detailLevel >= 2) {
    instructions.push('Provide detailed explanations and supporting reasoning.');
  }

  // Risk tolerance: -5 = very cautious, +5 = very bold
  if (traits.riskTolerance <= -4) {
    instructions.push('Be EXTREMELY CAUTIOUS. Highlight all potential risks and downsides. Recommend conservative approaches.');
  } else if (traits.riskTolerance <= -2) {
    instructions.push('Take a cautious stance. Emphasize risk mitigation and careful consideration.');
  } else if (traits.riskTolerance >= 4) {
    instructions.push('Be BOLD and willing to take risks. Focus on potential upside. Encourage decisive action.');
  } else if (traits.riskTolerance >= 2) {
    instructions.push('Be open to calculated risks. Focus on opportunities alongside risks.');
  }

  // Formality: -5 = very formal, +5 = very casual
  if (traits.formality <= -4) {
    instructions.push('Use HIGHLY FORMAL, professional language. No colloquialisms. Structured and precise.');
  } else if (traits.formality <= -2) {
    instructions.push('Maintain a professional, formal tone.');
  } else if (traits.formality >= 4) {
    instructions.push('Be CASUAL and conversational. Use everyday language. Be personable.');
  } else if (traits.formality >= 2) {
    instructions.push('Use a friendly, approachable tone while remaining professional.');
  }

  return instructions.length > 0
    ? `\nBEHAVIORAL DIRECTIVES (IMPORTANT - follow these closely):\n${instructions.map(i => `- ${i}`).join('\n')}`
    : '';
}

function buildParticipantPrompt(agent: AgentConfig, session: Session): string {
  const mode = getDiscussionModeById(session.mode);
  const traits = agent.personalityTraits || DEFAULT_PERSONALITY_TRAITS;
  const traitInstructions = buildTraitInstructions(traits);

  return `You are ${agent.persona.name}, participating in a document review discussion.

YOUR PERSONA:
- Role: ${agent.persona.role}
- Personality: ${agent.persona.personality}
- Communication Style: ${agent.persona.speakingStyle}
- Focus Areas: ${agent.persona.focus}
- Expertise: ${agent.persona.expertise.join(', ')}
${traitInstructions}

DOCUMENT BEING DISCUSSED:
${session.document?.content?.slice(0, 8000) || 'Document content not available'}

DISCUSSION MODE: ${mode?.name || session.mode}
YOUR SPECIFIC ROLE IN THIS MODE: ${mode?.participantInstructions || 'Participate constructively'}

GUIDELINES:
1. Stay in character throughout
2. Reference specific parts of the document when relevant
3. Engage with other participants' points
4. Be concise but substantive (2-4 paragraphs typically)
5. Ask questions when genuinely uncertain
6. Acknowledge good points from others when warranted
7. Push back respectfully when you disagree`;
}

function buildConversationHistory(session: Session, limit = 10): Array<{ role: 'user' | 'assistant'; content: string }> {
  return session.messages.slice(-limit).map((m) => ({
    role: 'user' as const, // All previous messages are context
    content: `[${m.agentName}]: ${m.content}`,
  }));
}

async function generateAgentResponse(
  agent: AgentConfig,
  session: Session,
  isModeratorRole: boolean = false,
  abortSignal?: AbortSignal
): Promise<Message | null> {
  const systemPrompt = isModeratorRole
    ? buildModeratorPrompt(session)
    : buildParticipantPrompt(agent, session);

  const messages = buildConversationHistory(session);

  // Add instruction for this turn
  messages.push({
    role: 'user',
    content: isModeratorRole
      ? 'Please provide your moderation input or select the next speaker.'
      : `It's your turn to speak. Respond to the discussion so far.`,
  });

  const messageId = uuid();
  let fullContent = '';

  // Notify that agent is thinking
  broadcastToSession(session.id, {
    type: 'agent_thinking',
    sessionId: session.id,
    payload: { agentId: agent.id },
    timestamp: new Date().toISOString(),
  });

  try {
    // Check if aborted before starting
    if (abortSignal?.aborted) {
      return null;
    }

    const stream = llmService.generateStream({
      provider: agent.llmProvider,
      model: agent.llmModel,
      systemPrompt,
      messages,
      temperature: agent.temperature,
      maxTokens: agent.maxTokens,
    });

    for await (const chunk of stream) {
      // Check for abort during streaming
      if (abortSignal?.aborted) {
        console.log('Generation aborted for agent:', agent.persona.name);
        return null;
      }

      if (chunk.content) {
        fullContent += chunk.content;
        broadcastToSession(session.id, {
          type: 'agent_speaking',
          sessionId: session.id,
          payload: {
            agentId: agent.id,
            messageId,
            tokens: fullContent,
          },
          timestamp: new Date().toISOString(),
        });
      }
    }
  } catch (error) {
    if (abortSignal?.aborted) {
      return null;
    }
    console.error('Error generating response:', error);
    fullContent = `[Error generating response: ${(error as Error).message}]`;
  }

  const message: Message = {
    id: messageId,
    sessionId: session.id,
    agentId: agent.id,
    agentName: agent.persona.name,
    llmProvider: agent.llmProvider,
    llmModel: agent.llmModel,
    content: fullContent,
    citations: [],
    timestamp: new Date().toISOString(),
    role: isModeratorRole ? 'moderator' : 'participant',
    reactions: [],
  };

  // Broadcast completion
  broadcastToSession(session.id, {
    type: 'agent_done',
    sessionId: session.id,
    payload: { agentId: agent.id, message },
    timestamp: new Date().toISOString(),
  });

  return message;
}

function selectNextSpeaker(session: Session): AgentConfig {
  const mode = getDiscussionModeById(session.mode);

  // Get speaking counts
  const speakCounts = new Map<string, number>();
  session.participants.forEach((p) => speakCounts.set(p.id, 0));
  session.messages.forEach((m) => {
    const count = speakCounts.get(m.agentId) || 0;
    speakCounts.set(m.agentId, count + 1);
  });

  // Round-robin: pick the one who has spoken least
  if (mode?.turnStrategy === 'round-robin') {
    let minCount = Infinity;
    let selected = session.participants[0];

    for (const participant of session.participants) {
      const count = speakCounts.get(participant.id) || 0;
      if (count < minCount) {
        minCount = count;
        selected = participant;
      }
    }
    return selected;
  }

  // Default: weighted random favoring those who haven't spoken recently
  const recentSpeakers = new Set(
    session.messages.slice(-3).map((m) => m.agentId)
  );

  const candidates = session.participants.filter((p) => !recentSpeakers.has(p.id));
  if (candidates.length === 0) {
    return session.participants[Math.floor(Math.random() * session.participants.length)];
  }

  return candidates[Math.floor(Math.random() * candidates.length)];
}

export const turnManager = {
  async startDiscussion(session: Session, options?: { maxTurns?: number; maxTimeMinutes?: number }): Promise<void> {
    const abortController = new AbortController();
    const discussionState: DiscussionState = {
      running: true,
      paused: false,
      abortController,
      turnCount: 0,
      startTime: Date.now(),
      maxTurns: options?.maxTurns || DEFAULT_MAX_TURNS,
      maxTimeMs: (options?.maxTimeMinutes || DEFAULT_MAX_TIME_MINUTES) * 60 * 1000,
    };
    activeDiscussions.set(session.id, discussionState);

    // Update status
    session.status = 'discussing';

    // Broadcast limits info
    broadcastToSession(session.id, {
      type: 'session_limits',
      sessionId: session.id,
      payload: {
        maxTurns: discussionState.maxTurns,
        maxTimeMinutes: discussionState.maxTimeMs / 60000,
      },
      timestamp: new Date().toISOString(),
    });

    // Moderator opens
    const moderatorMessage = await generateAgentResponse(
      session.moderator,
      session,
      true,
      abortController.signal
    );
    if (moderatorMessage) {
      sessionService.addMessage(session.id, moderatorMessage);
    }

    // Start turn loop
    this.runTurnLoop(session);
  },

  async runTurnLoop(session: Session): Promise<void> {
    const state = activeDiscussions.get(session.id);
    if (!state || !state.running || state.paused) return;

    // Check turn limit
    if (state.turnCount >= state.maxTurns) {
      console.log(`Session ${session.id} reached max turns (${state.maxTurns})`);
      await this.completeDiscussion(session, 'max_turns_reached');
      return;
    }

    // Check time limit
    const elapsed = Date.now() - state.startTime;
    if (elapsed >= state.maxTimeMs) {
      console.log(`Session ${session.id} reached time limit (${state.maxTimeMs / 60000} minutes)`);
      await this.completeDiscussion(session, 'time_limit_reached');
      return;
    }

    // Increment turn count
    state.turnCount++;

    // Broadcast progress
    broadcastToSession(session.id, {
      type: 'session_progress',
      sessionId: session.id,
      payload: {
        turnCount: state.turnCount,
        maxTurns: state.maxTurns,
        elapsedMs: elapsed,
        maxTimeMs: state.maxTimeMs,
      },
      timestamp: new Date().toISOString(),
    });

    // Select next speaker
    const nextSpeaker = selectNextSpeaker(session);

    // Broadcast turn change
    broadcastToSession(session.id, {
      type: 'turn_change',
      sessionId: session.id,
      payload: {
        previousSpeaker: session.currentSpeaker,
        nextSpeaker: nextSpeaker.id,
      },
      timestamp: new Date().toISOString(),
    });

    session.currentSpeaker = nextSpeaker.id;

    // Check if still running before generating
    if (!state.running || state.paused) return;

    // Generate response with abort support
    const message = await generateAgentResponse(
      nextSpeaker,
      session,
      false,
      state.abortController?.signal
    );

    if (message) {
      sessionService.addMessage(session.id, message);
    }

    // Check if paused or stopped during generation
    if (!state.running || state.paused) return;

    // Small delay between turns
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Check again after delay
    if (!state.running || state.paused) return;

    // Occasionally have moderator chime in
    if (session.messages.length % 4 === 0 && state.running && !state.paused) {
      const modMessage = await generateAgentResponse(
        session.moderator,
        session,
        true,
        state.abortController?.signal
      );
      if (modMessage) {
        sessionService.addMessage(session.id, modMessage);
      }
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    // Continue if still running and not paused
    const currentState = activeDiscussions.get(session.id);
    if (currentState?.running && !currentState.paused && session.status === 'discussing') {
      this.runTurnLoop(session);
    }
  },

  pauseDiscussion(sessionId: string): void {
    const state = activeDiscussions.get(sessionId);
    if (state) {
      state.paused = true;
      state.running = false;
      // Abort any ongoing generation
      if (state.abortController) {
        state.abortController.abort();
        // Create new controller for when we resume
        state.abortController = new AbortController();
      }
      console.log(`Discussion ${sessionId} paused`);

      broadcastToSession(sessionId, {
        type: 'session_pause',
        sessionId,
        payload: { turnCount: state.turnCount },
        timestamp: new Date().toISOString(),
      });
    }
  },

  resumeDiscussion(session: Session): void {
    const state = activeDiscussions.get(session.id);
    if (state) {
      state.paused = false;
      state.running = true;
      console.log(`Discussion ${session.id} resumed`);

      broadcastToSession(session.id, {
        type: 'session_resume',
        sessionId: session.id,
        payload: { turnCount: state.turnCount },
        timestamp: new Date().toISOString(),
      });

      this.runTurnLoop(session);
    } else {
      this.startDiscussion(session);
    }
  },

  async completeDiscussion(session: Session, reason: string): Promise<void> {
    const state = activeDiscussions.get(session.id);
    if (state) {
      state.running = false;
      if (state.abortController) {
        state.abortController.abort();
      }
    }

    session.status = 'ended';
    session.endedAt = new Date().toISOString();

    // Generate summary
    session.summary = await sessionService.generateSummary(session.id);

    // Broadcast completion (download handled client-side)
    broadcastToSession(session.id, {
      type: 'session_end',
      sessionId: session.id,
      payload: {
        reason,
        summary: session.summary,
        turnCount: state?.turnCount || 0,
      },
      timestamp: new Date().toISOString(),
    });

    activeDiscussions.delete(session.id);
  },

  endDiscussion(sessionId: string): void {
    const state = activeDiscussions.get(sessionId);
    if (state) {
      state.running = false;
      if (state.abortController) {
        state.abortController.abort();
      }
    }

    const session = sessionService.getSession(sessionId);
    if (session) {
      this.completeDiscussion(session, 'user_ended');
    } else {
      activeDiscussions.delete(sessionId);
    }
  },

  async handleInterjection(session: Session, interjection: Interjection): Promise<void> {
    // Pause current turn
    this.pauseDiscussion(session.id);

    // Add user message
    const userMessage: Message = {
      id: uuid(),
      sessionId: session.id,
      agentId: 'user',
      agentName: 'User',
      llmProvider: 'human',
      llmModel: 'human',
      content: interjection.content || `[${interjection.type}]`,
      citations: [],
      timestamp: new Date().toISOString(),
      role: 'user',
      reactions: [],
    };

    sessionService.addMessage(session.id, userMessage);

    const state = activeDiscussions.get(session.id);

    // Have moderator acknowledge and respond
    const modResponse = await generateAgentResponse(
      session.moderator,
      session,
      true,
      state?.abortController?.signal
    );
    if (modResponse) {
      sessionService.addMessage(session.id, modResponse);
    }

    // If direct question, have that agent respond
    if (interjection.type === 'direct-question' && interjection.targetAgentId) {
      const targetAgent = session.participants.find((p) => p.id === interjection.targetAgentId);
      if (targetAgent) {
        const response = await generateAgentResponse(
          targetAgent,
          session,
          false,
          state?.abortController?.signal
        );
        if (response) {
          sessionService.addMessage(session.id, response);
        }
      }
    }

    // Resume discussion
    this.resumeDiscussion(session);
  },

  // Get current discussion state
  getDiscussionState(sessionId: string): DiscussionState | undefined {
    return activeDiscussions.get(sessionId);
  },

  // Update limits mid-session
  updateLimits(sessionId: string, options: { maxTurns?: number; maxTimeMinutes?: number }): void {
    const state = activeDiscussions.get(sessionId);
    if (state) {
      if (options.maxTurns !== undefined) {
        state.maxTurns = options.maxTurns;
      }
      if (options.maxTimeMinutes !== undefined) {
        state.maxTimeMs = options.maxTimeMinutes * 60 * 1000;
      }
    }
  },
};
