import { motion } from 'framer-motion';
import { useSessionStore } from '@/store/sessionStore';
import { useAgentStore } from '@/store/agentStore';
import { AnimatedAvatar } from '@/components/avatars/AnimatedAvatar';

export function ArenaView() {
  const { session } = useSessionStore();
  const { participants, moderator, agentStates } = useAgentStore();

  if (!session) return null;

  const allAgents = [moderator, ...participants];

  return (
    <div className="bg-bg-secondary border-b border-bg-card">
      <div className="px-6 py-4">
        {/* Agent Grid */}
        <div className="flex items-center justify-center gap-4 flex-wrap">
          {allAgents.map((agent, index) => {
            const isModerator = agent.id === moderator.id;
            const isSpeaking = session.currentSpeaker === agent.id;
            const agentState = agentStates[agent.id];
            const avatarState = agentState?.avatarState || 'idle';

            return (
              <motion.div
                key={agent.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="relative"
              >
                {/* Speaking Indicator Ring */}
                {isSpeaking && (
                  <motion.div
                    className="absolute inset-0 rounded-full"
                    style={{
                      boxShadow: `0 0 20px ${agent.persona.color}, 0 0 40px ${agent.persona.color}40`,
                    }}
                    animate={{
                      scale: [1, 1.1, 1],
                      opacity: [0.5, 1, 0.5],
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />
                )}

                {/* Avatar Container */}
                <div
                  className={`relative p-2 rounded-2xl transition-all duration-300 ${
                    isSpeaking
                      ? 'bg-bg-card scale-110'
                      : 'bg-bg-card/50 hover:bg-bg-card'
                  }`}
                  style={{
                    borderWidth: 2,
                    borderColor: isSpeaking ? agent.persona.color : 'transparent',
                  }}
                >
                  <AnimatedAvatar
                    avatar={agent.persona.avatar}
                    state={avatarState}
                    color={agent.persona.color}
                    size={isModerator ? 'lg' : 'md'}
                  />

                  {/* Moderator Badge */}
                  {isModerator && (
                    <div className="absolute -top-1 -right-1 px-1.5 py-0.5 bg-accent-gold text-white text-xs font-medium rounded-full">
                      MOD
                    </div>
                  )}

                  {/* Typing Indicator */}
                  {agentState?.isTyping && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-bg-card px-2 py-1 rounded-full"
                    >
                      <div className="flex gap-1">
                        {[0, 1, 2].map((i) => (
                          <motion.div
                            key={i}
                            className="w-1.5 h-1.5 rounded-full bg-text-muted"
                            animate={{ y: [0, -4, 0] }}
                            transition={{
                              duration: 0.6,
                              repeat: Infinity,
                              delay: i * 0.15,
                            }}
                          />
                        ))}
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* Agent Name */}
                <div className="mt-2 text-center">
                  <p className="text-xs font-medium truncate max-w-20">
                    {agent.persona.name}
                  </p>
                  <p className="text-xs text-text-muted truncate max-w-20">
                    {agent.llmProvider}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
