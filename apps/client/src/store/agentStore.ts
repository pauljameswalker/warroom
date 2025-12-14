import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { AgentConfig, AgentState, Persona, AvatarState } from '@warroom/shared';
import {
  ALL_PERSONAS,
  LEGAL_PERSONAS,
  MODERATOR_PERSONA,
  DEFAULT_PROVIDER,
  DEFAULT_MODEL,
  DEFAULT_TEMPERATURE,
  DEFAULT_MAX_TOKENS,
  DEFAULT_PERSONALITY_TRAITS,
} from '@warroom/shared';
import { v4 as uuid } from 'uuid';

interface AgentStoreState {
  moderator: AgentConfig;
  participants: AgentConfig[];
  agentStates: Record<string, AgentState>;
  maxParticipants: number;
  minParticipants: number;

  // Actions
  addParticipant: (persona?: Persona) => void;
  removeParticipant: (agentId: string) => void;
  updateParticipant: (agentId: string, updates: Partial<AgentConfig>) => void;
  updateModerator: (updates: Partial<AgentConfig>) => void;
  setAgentState: (agentId: string, state: Partial<AgentState>) => void;
  setAgentAvatarState: (agentId: string, avatarState: AvatarState) => void;
  reorderParticipants: (fromIndex: number, toIndex: number) => void;
  reset: () => void;
}

const createDefaultAgent = (persona: Persona): AgentConfig => ({
  id: uuid(),
  persona,
  llmProvider: DEFAULT_PROVIDER,
  llmModel: DEFAULT_MODEL,
  temperature: DEFAULT_TEMPERATURE,
  maxTokens: DEFAULT_MAX_TOKENS,
  isActive: true,
  personalityTraits: { ...DEFAULT_PERSONALITY_TRAITS },
});

const initialModerator = createDefaultAgent(MODERATOR_PERSONA);

const initialParticipants = [
  createDefaultAgent(LEGAL_PERSONAS[0]), // Senior Partner
  createDefaultAgent(LEGAL_PERSONAS[6]), // Opposing Counsel
];

const initialState = {
  moderator: initialModerator,
  participants: initialParticipants,
  agentStates: {},
  maxParticipants: 6,
  minParticipants: 2,
};

export const useAgentStore = create<AgentStoreState>()(
  immer((set, get) => ({
    ...initialState,

    addParticipant: (persona) => {
      const { participants, maxParticipants } = get();
      if (participants.length >= maxParticipants) return;

      // Find an unused persona
      const usedPersonaIds = new Set(participants.map((p) => p.persona.id));
      const availablePersona =
        persona || ALL_PERSONAS.find((p) => !usedPersonaIds.has(p.id)) || ALL_PERSONAS[0];

      set((state) => {
        state.participants.push(createDefaultAgent(availablePersona));
      });
    },

    removeParticipant: (agentId) => {
      const { participants, minParticipants } = get();
      if (participants.length <= minParticipants) return;

      set((state) => {
        state.participants = state.participants.filter((p) => p.id !== agentId);
        delete state.agentStates[agentId];
      });
    },

    updateParticipant: (agentId, updates) => {
      set((state) => {
        const participant = state.participants.find((p) => p.id === agentId);
        if (participant) {
          Object.assign(participant, updates);
        }
      });
    },

    updateModerator: (updates) => {
      set((state) => {
        Object.assign(state.moderator, updates);
      });
    },

    setAgentState: (agentId, stateUpdate) => {
      set((state) => {
        if (!state.agentStates[agentId]) {
          state.agentStates[agentId] = {
            agentId,
            avatarState: 'idle',
            isTyping: false,
            currentMessage: '',
          };
        }
        Object.assign(state.agentStates[agentId], stateUpdate);
      });
    },

    setAgentAvatarState: (agentId, avatarState) => {
      set((state) => {
        if (!state.agentStates[agentId]) {
          state.agentStates[agentId] = {
            agentId,
            avatarState,
            isTyping: false,
            currentMessage: '',
          };
        } else {
          state.agentStates[agentId].avatarState = avatarState;
        }
      });
    },

    reorderParticipants: (fromIndex, toIndex) => {
      set((state) => {
        const [removed] = state.participants.splice(fromIndex, 1);
        state.participants.splice(toIndex, 0, removed);
      });
    },

    reset: () => {
      set({
        ...initialState,
        moderator: createDefaultAgent(MODERATOR_PERSONA),
        participants: [
          createDefaultAgent(LEGAL_PERSONAS[0]),
          createDefaultAgent(LEGAL_PERSONAS[6]),
        ],
      });
    },
  }))
);
