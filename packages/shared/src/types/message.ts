export interface Citation {
  id: string;
  chunkId: string;
  text: string;
  pageNumber?: number;
  sectionTitle?: string;
  startOffset: number;
  endOffset: number;
}

export interface Message {
  id: string;
  sessionId: string;
  agentId: string;
  agentName: string;
  llmProvider: string;
  llmModel: string;
  content: string;
  citations: Citation[];
  timestamp: string;
  role: 'moderator' | 'participant' | 'user' | 'system';
  reactions: MessageReaction[];
}

export interface MessageReaction {
  agentId: string;
  type: 'agree' | 'disagree' | 'question';
  timestamp: string;
}

export interface StreamingMessage {
  messageId: string;
  agentId: string;
  tokens: string;
  isComplete: boolean;
}

// WebSocket message types
export type WSMessageType =
  | 'session_start'
  | 'session_pause'
  | 'session_resume'
  | 'session_end'
  | 'session_limits'
  | 'session_progress'
  | 'agent_thinking'
  | 'agent_speaking'
  | 'agent_done'
  | 'agent_state_change'
  | 'turn_change'
  | 'user_interjection'
  | 'document_loaded'
  | 'error';

export interface WSMessage {
  type: WSMessageType;
  sessionId: string;
  payload: unknown;
  timestamp: string;
}

export interface AgentThinkingPayload {
  agentId: string;
}

export interface AgentSpeakingPayload {
  agentId: string;
  messageId: string;
  tokens: string;
}

export interface AgentDonePayload {
  agentId: string;
  message: Message;
}

export interface TurnChangePayload {
  previousSpeaker: string | null;
  nextSpeaker: string;
}

export interface AgentStateChangePayload {
  agentId: string;
  state: import('./agent').AvatarState;
}
