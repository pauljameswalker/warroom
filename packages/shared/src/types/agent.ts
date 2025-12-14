export type AvatarType =
  | 'owl'
  | 'fox'
  | 'bear'
  | 'hawk'
  | 'lion'
  | 'rabbit'
  | 'wolf'
  | 'badger'
  | 'elephant';

export type AvatarState =
  | 'idle'
  | 'thinking'
  | 'speaking'
  | 'listening'
  | 'agreeing'
  | 'disagreeing'
  | 'surprised'
  | 'reading';

export interface Persona {
  id: string;
  name: string;
  role: string;
  avatar: AvatarType;
  color: string;
  personality: string;
  speakingStyle: string;
  focus: string;
  expertise: string[];
  systemPromptOverride?: string;
}

// Personality trait modifiers (-5 to +5 scale)
export interface PersonalityTraits {
  // -5 = Very Critical/Skeptical, +5 = Very Supportive/Positive
  criticality: number;
  // -5 = Very Brief/Concise, +5 = Very Detailed/Thorough
  detailLevel: number;
  // -5 = Very Cautious/Risk-Averse, +5 = Very Bold/Risk-Tolerant
  riskTolerance: number;
  // -5 = Very Formal/Professional, +5 = Very Casual/Conversational
  formality: number;
}

export const DEFAULT_PERSONALITY_TRAITS: PersonalityTraits = {
  criticality: 0,
  detailLevel: 0,
  riskTolerance: 0,
  formality: 0,
};

export interface AgentConfig {
  id: string;
  persona: Persona;
  llmProvider: string;
  llmModel: string;
  temperature: number;
  maxTokens: number;
  isActive: boolean;
  personalityTraits?: PersonalityTraits;
}

export interface AgentState {
  agentId: string;
  avatarState: AvatarState;
  isTyping: boolean;
  currentMessage: string;
}

export interface CustomPersona {
  name: string;
  role: string;
  avatar: AvatarType;
  color: string;
  traits: string[];
  communication: string;
  priorities: string[];
  expertise: string[];
  biases: string[];
  systemPrompt?: string;
}
