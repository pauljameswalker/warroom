import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type {
  Session,
  SessionConfig,
  SessionStatus,
  DiscussionMode,
  Message,
  Interjection,
} from '@warroom/shared';
import { api } from '@/services/api';

interface SessionProgress {
  turnCount: number;
  maxTurns: number;
  elapsedMs: number;
  maxTimeMs: number;
}

interface SessionState {
  session: Session | null;
  status: SessionStatus;
  selectedMode: DiscussionMode | null;
  isLoading: boolean;
  error: string | null;
  progress: SessionProgress | null;
  savedPath: string | null;

  // Actions
  setMode: (mode: DiscussionMode) => void;
  createSession: (config: SessionConfig) => Promise<Session | null>;
  loadSession: (sessionId: string) => Promise<void>;
  updateSession: (updates: Partial<Session>) => void;
  addMessage: (message: Message) => void;
  updateMessage: (messageId: string, content: string) => void;
  setCurrentSpeaker: (agentId: string | null) => void;
  setProgress: (progress: SessionProgress) => void;
  setLimits: (maxTurns: number, maxTimeMs: number) => void;
  setSavedPath: (path: string | null) => void;
  pauseSession: () => void;
  resumeSession: () => void;
  endSession: () => void;
  submitInterjection: (interjection: Omit<Interjection, 'id' | 'timestamp'>) => void;
  reset: () => void;
}

const initialState = {
  session: null,
  status: 'setup' as SessionStatus,
  selectedMode: null,
  isLoading: false,
  error: null,
  progress: null,
  savedPath: null,
};

export const useSessionStore = create<SessionState>()(
  immer((set, get) => ({
    ...initialState,

    setMode: (mode) => {
      set((state) => {
        state.selectedMode = mode;
      });
    },

    createSession: async (config) => {
      set((state) => {
        state.isLoading = true;
        state.error = null;
      });

      try {
        const response = await api.post<Session>('/api/sessions', config);
        const session = response.data;

        set((state) => {
          state.session = session;
          state.status = session.status;
          state.isLoading = false;
        });

        return session;
      } catch (error) {
        set((state) => {
          state.error = error instanceof Error ? error.message : 'Failed to create session';
          state.isLoading = false;
        });
        return null;
      }
    },

    loadSession: async (sessionId) => {
      set((state) => {
        state.isLoading = true;
        state.error = null;
      });

      try {
        const response = await api.get<Session>(`/api/sessions/${sessionId}`);
        const session = response.data;

        set((state) => {
          state.session = session;
          state.status = session.status;
          state.selectedMode = session.mode;
          state.isLoading = false;
        });
      } catch (error) {
        set((state) => {
          state.error = error instanceof Error ? error.message : 'Failed to load session';
          state.isLoading = false;
        });
      }
    },

    updateSession: (updates) => {
      set((state) => {
        if (state.session) {
          Object.assign(state.session, updates);
        }
      });
    },

    addMessage: (message) => {
      set((state) => {
        if (state.session) {
          state.session.messages.push(message);
        }
      });
    },

    updateMessage: (messageId, content) => {
      set((state) => {
        if (state.session) {
          const message = state.session.messages.find((m) => m.id === messageId);
          if (message) {
            message.content = content;
          }
        }
      });
    },

    setCurrentSpeaker: (agentId) => {
      set((state) => {
        if (state.session) {
          state.session.currentSpeaker = agentId;
        }
      });
    },

    setProgress: (progress) => {
      set((state) => {
        state.progress = progress;
      });
    },

    setLimits: (maxTurns, maxTimeMs) => {
      set((state) => {
        if (state.progress) {
          state.progress.maxTurns = maxTurns;
          state.progress.maxTimeMs = maxTimeMs;
        } else {
          state.progress = {
            turnCount: 0,
            maxTurns,
            elapsedMs: 0,
            maxTimeMs,
          };
        }
      });
    },

    setSavedPath: (path) => {
      set((state) => {
        state.savedPath = path;
      });
    },

    pauseSession: () => {
      set((state) => {
        state.status = 'paused';
        if (state.session) {
          state.session.status = 'paused';
        }
      });
      // Notify server
      const { session } = get();
      if (session) {
        api.post(`/api/sessions/${session.id}/pause`);
      }
    },

    resumeSession: () => {
      set((state) => {
        state.status = 'discussing';
        if (state.session) {
          state.session.status = 'discussing';
        }
      });
      // Notify server
      const { session } = get();
      if (session) {
        api.post(`/api/sessions/${session.id}/resume`);
      }
    },

    endSession: () => {
      set((state) => {
        state.status = 'ended';
        if (state.session) {
          state.session.status = 'ended';
          state.session.endedAt = new Date().toISOString();
        }
      });
      // Notify server
      const { session } = get();
      if (session) {
        api.post(`/api/sessions/${session.id}/end`);
      }
    },

    submitInterjection: (interjection) => {
      const { session } = get();
      if (session) {
        api.post(`/api/sessions/${session.id}/interject`, interjection);
      }
    },

    reset: () => {
      set(initialState);
    },
  }))
);
