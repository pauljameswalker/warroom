import { motion } from 'framer-motion';
import type { AvatarType, AvatarState } from '@warroom/shared';

const avatarEmojis: Record<AvatarType, string> = {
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

interface AnimatedAvatarProps {
  avatar: AvatarType;
  state: AvatarState;
  color: string;
  size?: 'sm' | 'md' | 'lg';
}

const sizeClasses = {
  sm: 'w-10 h-10 text-xl',
  md: 'w-14 h-14 text-2xl',
  lg: 'w-18 h-18 text-3xl',
};

const stateAnimations: Record<AvatarState, object> = {
  idle: {
    scale: [1, 1.02, 1],
    transition: {
      duration: 3,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
  thinking: {
    rotate: [-5, 5, -5],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
  speaking: {
    scale: [1, 1.1, 1],
    transition: {
      duration: 0.3,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
  listening: {
    y: [0, -2, 0],
    transition: {
      duration: 1.5,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
  agreeing: {
    y: [0, -5, 0, -3, 0],
    transition: {
      duration: 0.6,
      ease: 'easeInOut',
    },
  },
  disagreeing: {
    x: [-3, 3, -3, 3, 0],
    transition: {
      duration: 0.4,
      ease: 'easeInOut',
    },
  },
  surprised: {
    scale: [1, 1.2, 1.1],
    transition: {
      duration: 0.3,
      ease: 'easeOut',
    },
  },
  reading: {
    rotate: [0, -10, 0],
    y: [0, 2, 0],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

export function AnimatedAvatar({ avatar, state, color, size = 'md' }: AnimatedAvatarProps) {
  const emoji = avatarEmojis[avatar] || '👤';
  const animation = stateAnimations[state] || stateAnimations.idle;

  return (
    <motion.div
      className={`${sizeClasses[size]} rounded-full flex items-center justify-center relative`}
      style={{ backgroundColor: `${color}20` }}
      animate={animation}
    >
      {/* Main Avatar */}
      <span className="select-none">{emoji}</span>

      {/* State-specific overlays */}
      {state === 'thinking' && (
        <motion.div
          className="absolute -top-2 -right-2"
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0 }}
        >
          <div className="bg-bg-card rounded-full px-1.5 py-0.5 text-xs">💭</div>
        </motion.div>
      )}

      {state === 'speaking' && (
        <motion.div
          className="absolute -bottom-1 -right-1"
          animate={{
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 0.5,
            repeat: Infinity,
          }}
        >
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: color }}
          />
        </motion.div>
      )}

      {state === 'agreeing' && (
        <motion.div
          className="absolute -top-1 -right-1"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
        >
          <span className="text-sm">👍</span>
        </motion.div>
      )}

      {state === 'disagreeing' && (
        <motion.div
          className="absolute -top-1 -right-1"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
        >
          <span className="text-sm">🤔</span>
        </motion.div>
      )}

      {state === 'reading' && (
        <motion.div
          className="absolute -bottom-1 left-1/2 -translate-x-1/2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <span className="text-xs">📄</span>
        </motion.div>
      )}

      {/* Glow effect for speaking state */}
      {state === 'speaking' && (
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            boxShadow: `0 0 15px ${color}60`,
          }}
          animate={{
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 1,
            repeat: Infinity,
          }}
        />
      )}
    </motion.div>
  );
}
