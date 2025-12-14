import { useEffect, useRef, useCallback, useState } from 'react';
import type { WSMessage, WSMessageType } from '@warroom/shared';
import { useSessionStore } from '@/store/sessionStore';
import { useAgentStore } from '@/store/agentStore';

interface UseWebSocketOptions {
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: Event) => void;
}

export function useWebSocket(options: UseWebSocketOptions = {}) {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<number | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);

  const { addMessage, updateMessage, setCurrentSpeaker, updateSession, setProgress, setLimits, setSavedPath } = useSessionStore();
  const { setAgentState, setAgentAvatarState } = useAgentStore();

  const handleMessage = useCallback((event: MessageEvent) => {
    try {
      const message: WSMessage = JSON.parse(event.data);

      switch (message.type) {
        case 'session_start':
          updateSession({ status: 'discussing' });
          break;

        case 'session_pause':
          updateSession({ status: 'paused' });
          break;

        case 'session_resume':
          updateSession({ status: 'discussing' });
          break;

        case 'session_end': {
          const payload = message.payload as { reason?: string; summary?: string; savedPath?: string };
          updateSession({ status: 'ended' });
          if (payload.savedPath) {
            setSavedPath(payload.savedPath);
          }
          break;
        }

        case 'session_limits': {
          const { maxTurns, maxTimeMinutes } = message.payload as {
            maxTurns: number;
            maxTimeMinutes: number;
          };
          setLimits(maxTurns, maxTimeMinutes * 60 * 1000);
          break;
        }

        case 'session_progress': {
          const payload = message.payload as {
            turnCount: number;
            maxTurns: number;
            elapsedMs: number;
            maxTimeMs: number;
          };
          setProgress(payload);
          break;
        }

        case 'agent_thinking': {
          const { agentId } = message.payload as { agentId: string };
          setAgentAvatarState(agentId, 'thinking');
          setAgentState(agentId, { isTyping: true });
          break;
        }

        case 'agent_speaking': {
          const { agentId, messageId, tokens } = message.payload as {
            agentId: string;
            messageId: string;
            tokens: string;
          };
          setAgentAvatarState(agentId, 'speaking');
          setAgentState(agentId, { currentMessage: tokens });
          // Update message content incrementally
          updateMessage(messageId, tokens);
          break;
        }

        case 'agent_done': {
          const { agentId, message: fullMessage } = message.payload as {
            agentId: string;
            message: any;
          };
          setAgentAvatarState(agentId, 'idle');
          setAgentState(agentId, { isTyping: false, currentMessage: '' });
          // Ensure full message is stored
          addMessage(fullMessage);
          break;
        }

        case 'agent_state_change': {
          const { agentId, state } = message.payload as {
            agentId: string;
            state: any;
          };
          setAgentAvatarState(agentId, state);
          break;
        }

        case 'turn_change': {
          const { nextSpeaker } = message.payload as {
            previousSpeaker: string | null;
            nextSpeaker: string;
          };
          setCurrentSpeaker(nextSpeaker);
          break;
        }

        case 'document_loaded':
          updateSession({ status: 'reading' });
          break;

        case 'error': {
          console.error('WebSocket error from server:', message.payload);
          break;
        }
      }
    } catch (error) {
      console.error('Failed to parse WebSocket message:', error);
    }
  }, [addMessage, updateMessage, setCurrentSpeaker, updateSession, setAgentState, setAgentAvatarState, setProgress, setLimits, setSavedPath]);

  const connect = useCallback((newSessionId: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.close();
    }

    setSessionId(newSessionId);

    // Connect directly to backend WebSocket server
    // In production, this should be configured via environment variable
    const wsHost = import.meta.env.VITE_WS_URL || 'ws://localhost:3001';
    const wsUrl = `${wsHost}/ws?sessionId=${newSessionId}`;

    console.log('Connecting to WebSocket:', wsUrl);
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      setIsConnected(true);
      options.onConnect?.();
      console.log('WebSocket connected');
    };

    ws.onmessage = handleMessage;

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      options.onError?.(error);
    };

    ws.onclose = () => {
      setIsConnected(false);
      options.onDisconnect?.();
      console.log('WebSocket disconnected');

      // Attempt reconnection after 3 seconds
      if (sessionId) {
        reconnectTimeoutRef.current = window.setTimeout(() => {
          connect(sessionId);
        }, 3000);
      }
    };

    wsRef.current = ws;
  }, [handleMessage, options, sessionId]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    setIsConnected(false);
    setSessionId(null);
  }, []);

  const send = useCallback((type: WSMessageType, payload: unknown) => {
    if (wsRef.current?.readyState === WebSocket.OPEN && sessionId) {
      const message: WSMessage = {
        type,
        sessionId,
        payload,
        timestamp: new Date().toISOString(),
      };
      wsRef.current.send(JSON.stringify(message));
    }
  }, [sessionId]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return {
    isConnected,
    connect,
    disconnect,
    send,
  };
}
