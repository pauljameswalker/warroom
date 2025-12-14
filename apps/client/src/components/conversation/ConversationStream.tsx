import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';
import { useSessionStore } from '@/store/sessionStore';
import { useAgentStore } from '@/store/agentStore';
import { MessageBubble } from './MessageBubble';
import { TypingIndicator } from './TypingIndicator';
import type { Message } from '@warroom/shared';

export function ConversationStream() {
  const { session } = useSessionStore();
  const { agentStates, participants, moderator } = useAgentStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldAutoScroll = useRef(true);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (shouldAutoScroll.current && containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [session?.messages.length]);

  // Track if user has scrolled up
  const handleScroll = () => {
    if (!containerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 100;
    shouldAutoScroll.current = isAtBottom;
  };

  if (!session) {
    return (
      <div className="h-full flex items-center justify-center text-text-muted">
        <p>No active session</p>
      </div>
    );
  }

  const allAgents = [moderator, ...participants];
  const getAgent = (agentId: string) => allAgents.find((a) => a.id === agentId);

  // Find any agent currently typing
  const typingAgent = Object.entries(agentStates).find(
    ([_, state]) => state.isTyping
  );

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className="h-full overflow-y-auto px-4 py-4 space-y-4"
    >
      {/* Welcome Message */}
      {session.messages.length === 0 && !typingAgent && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-12"
        >
          <div className="w-16 h-16 bg-accent-blue/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">💬</span>
          </div>
          <h3 className="text-lg font-semibold mb-2">Discussion Starting...</h3>
          <p className="text-text-secondary text-sm max-w-md mx-auto">
            The moderator will introduce the document and begin facilitating the discussion.
          </p>
        </motion.div>
      )}

      {/* Messages */}
      <AnimatePresence mode="popLayout">
        {session.messages.map((message, index) => {
          const agent = getAgent(message.agentId);
          const prevMessage = session.messages[index - 1];
          const showAvatar = !prevMessage || prevMessage.agentId !== message.agentId;

          return (
            <motion.div
              key={message.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              <MessageBubble
                message={message}
                agent={agent}
                showAvatar={showAvatar}
                isModerator={agent?.id === moderator.id}
              />
            </motion.div>
          );
        })}
      </AnimatePresence>

      {/* Typing Indicator */}
      {typingAgent && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
        >
          <TypingIndicator
            agent={getAgent(typingAgent[0])}
            currentText={typingAgent[1].currentMessage}
          />
        </motion.div>
      )}

      {/* Session Status Messages */}
      {session.status === 'paused' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center justify-center gap-2 py-4"
        >
          <div className="w-2 h-2 bg-accent-gold rounded-full animate-pulse" />
          <span className="text-sm text-text-muted">Discussion paused</span>
        </motion.div>
      )}

      {session.status === 'ended' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-bg-card rounded-xl p-6 text-center"
        >
          <div className="w-12 h-12 bg-accent-green/20 rounded-full flex items-center justify-center mx-auto mb-3">
            <span className="text-2xl">✓</span>
          </div>
          <h4 className="font-semibold mb-1">Session Complete</h4>
          <p className="text-sm text-text-secondary">
            {session.messages.length} messages exchanged
          </p>
        </motion.div>
      )}
    </div>
  );
}
