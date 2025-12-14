import type { AgentConfig } from './agent';
import type { DocumentData } from './document';
import type { Message } from './message';

export type SessionStatus = 'setup' | 'reading' | 'discussing' | 'paused' | 'ended';

export type DiscussionMode =
  // Analysis modes
  | 'open-discussion'
  | 'gap-analysis'
  | 'swot-analysis'
  | 'root-cause'
  | 'stakeholder-analysis'
  | 'risk-assessment'
  | 'compliance-review'
  // Debate modes
  | 'structured-debate'
  | 'devils-advocate'
  | 'red-team'
  | 'blue-team'
  | 'point-counterpoint'
  // Creative modes
  | 'brainstorm'
  | 'innovation-lab'
  | 'reverse-brainstorm'
  | 'six-hats'
  | 'what-if'
  // Strategic modes
  | 'socratic-dialogue'
  | 'scenario-planning'
  | 'decision-matrix'
  | 'premortem'
  | 'implementation-planning'
  | 'cost-benefit'
  // Review modes
  | 'peer-review'
  | 'post-mortem'
  | 'executive-review'
  | 'due-diligence'
  | 'pitch-review'
  | 'quality-review'
  // Simulation modes
  | 'negotiation'
  | 'crisis-simulation'
  | 'customer-panel'
  | 'board-meeting'
  | 'regulatory-hearing'
  | 'investor-qa'
  | 'media-prep';

export interface Session {
  id: string;
  status: SessionStatus;
  mode: DiscussionMode;
  title: string;
  createdAt: string;
  startedAt: string | null;
  endedAt: string | null;
  document: DocumentData | null;
  moderator: AgentConfig;
  participants: AgentConfig[];
  messages: Message[];
  currentSpeaker: string | null;
  turnQueue: string[];
  summary: string | null;
}

export interface SessionConfig {
  title: string;
  mode: DiscussionMode;
  documentId: string;
  moderatorConfig: Partial<AgentConfig>;
  participantConfigs: Partial<AgentConfig>[];
  customInstructions?: string;
}

export interface Interjection {
  id: string;
  type: InterjectionType;
  content?: string;
  targetAgentId?: string;
  timestamp: string;
}

export type InterjectionType =
  | 'raise-hand'
  | 'ask-question'
  | 'direct-question'
  | 'redirect'
  | 'challenge';
