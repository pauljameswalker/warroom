import { motion } from 'framer-motion';
import type { AgentConfig } from '@warroom/shared';

const avatarEmojis: Record<string, string> = {
  owl: '🦉',
  fox: '🦊',
  bear: '🐻',
  hawk: '🦅',
  lion: '🦁',
  rabbit: '🐰',
  wolf: '🐺',
  badger: '🦡',
  elephant: '🐘',
};

interface TypingIndicatorProps {
  agent?: AgentConfig;
  currentText?: string;
}

export function TypingIndicator({ agent, currentText }: TypingIndicatorProps) {
  const emoji = agent ? avatarEmojis[agent.persona.avatar] || '👤' : '🤖';
  const color = agent?.persona.color || '#6b7280';

  return (
    <div className="flex gap-3">
      {/* Avatar */}
      <div
        className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: `${color}20` }}
      >
        <motion.span
          className="text-lg"
          animate={{ rotate: [0, -5, 5, 0] }}
          transition={{ duration: 1, repeat: Infinity }}
        >
          {emoji}
        </motion.span>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* Header */}
        <div className="flex items-center gap-2 mb-1">
          <span className="font-medium text-sm" style={{ color }}>
            {agent?.persona.name || 'Agent'}
          </span>
          <span className="text-xs text-text-muted">is typing...</span>
        </div>

        {/* Typing Bubble */}
        <div
          className="bg-bg-card rounded-xl px-4 py-3 border-l-2"
          style={{ borderColor: color }}
        >
          {currentText ? (
            <p className="text-text-secondary text-sm">
              {currentText}
              <motion.span
                animate={{ opacity: [1, 0, 1] }}
                transition={{ duration: 0.8, repeat: Infinity }}
                className="inline-block ml-1"
              >
                ▊
              </motion.span>
            </p>
          ) : (
            <div className="flex items-center gap-1">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: color }}
                  animate={{
                    y: [0, -6, 0],
                    opacity: [0.5, 1, 0.5],
                  }}
                  transition={{
                    duration: 0.8,
                    repeat: Infinity,
                    delay: i * 0.15,
                    ease: 'easeInOut',
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
