import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Hand,
  MessageCircle,
  UserCircle,
  RotateCcw,
  AlertTriangle,
  ChevronUp,
  Send,
  X,
} from 'lucide-react';
import { useSessionStore } from '@/store/sessionStore';
import { useAgentStore } from '@/store/agentStore';
import type { InterjectionType } from '@warroom/shared';

const interjectionTypes: { type: InterjectionType; icon: React.ElementType; label: string; description: string }[] = [
  {
    type: 'raise-hand',
    icon: Hand,
    label: 'Raise Hand',
    description: 'Add yourself to the turn queue',
  },
  {
    type: 'ask-question',
    icon: MessageCircle,
    label: 'Ask Question',
    description: 'Pose a question to all agents',
  },
  {
    type: 'direct-question',
    icon: UserCircle,
    label: 'Direct Question',
    description: 'Ask a specific agent directly',
  },
  {
    type: 'redirect',
    icon: RotateCcw,
    label: 'Redirect',
    description: 'Change the topic or focus',
  },
  {
    type: 'challenge',
    icon: AlertTriangle,
    label: 'Challenge',
    description: 'Ask agents to reconsider',
  },
];

export function UserControls() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedType, setSelectedType] = useState<InterjectionType | null>(null);
  const [message, setMessage] = useState('');
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);

  const { submitInterjection, status } = useSessionStore();
  const { participants } = useAgentStore();

  const handleSubmit = () => {
    if (!selectedType) return;

    submitInterjection({
      type: selectedType,
      content: message || undefined,
      targetAgentId: selectedAgentId || undefined,
    });

    // Reset
    setSelectedType(null);
    setMessage('');
    setSelectedAgentId(null);
    setIsExpanded(false);
  };

  const handleTypeSelect = (type: InterjectionType) => {
    setSelectedType(type);
    if (type !== 'direct-question') {
      setSelectedAgentId(null);
    }
  };

  const isDisabled = status !== 'discussing';

  return (
    <div className="sticky bottom-0 bg-bg-secondary border-t border-bg-card">
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="p-4 space-y-4">
              {/* Interjection Type Selection */}
              <div className="flex flex-wrap gap-2">
                {interjectionTypes.map(({ type, icon: Icon, label, description }) => (
                  <button
                    key={type}
                    onClick={() => handleTypeSelect(type)}
                    disabled={isDisabled}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                      selectedType === type
                        ? 'bg-accent-blue text-white'
                        : 'bg-bg-card text-text-secondary hover:bg-bg-hover hover:text-text-primary'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                    title={description}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-sm font-medium">{label}</span>
                  </button>
                ))}
              </div>

              {/* Agent Selection for Direct Question */}
              {selectedType === 'direct-question' && (
                <div className="space-y-2">
                  <label className="text-sm text-text-secondary">Select Agent:</label>
                  <div className="flex flex-wrap gap-2">
                    {participants.map((agent) => (
                      <button
                        key={agent.id}
                        onClick={() => setSelectedAgentId(agent.id)}
                        className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                          selectedAgentId === agent.id
                            ? 'bg-accent-blue text-white'
                            : 'bg-bg-card text-text-secondary hover:bg-bg-hover'
                        }`}
                        style={{
                          borderColor: selectedAgentId === agent.id ? undefined : agent.persona.color,
                          borderWidth: 2,
                        }}
                      >
                        {agent.persona.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Message Input */}
              {selectedType && selectedType !== 'raise-hand' && (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={
                      selectedType === 'ask-question'
                        ? 'Type your question...'
                        : selectedType === 'redirect'
                        ? 'New topic or focus...'
                        : selectedType === 'challenge'
                        ? 'What should they reconsider?'
                        : 'Type your message...'
                    }
                    className="input flex-1"
                    onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                  />
                  <button
                    onClick={handleSubmit}
                    disabled={!selectedType || (selectedType === 'direct-question' && !selectedAgentId)}
                    className="btn-primary"
                  >
                    <Send className="w-4 h-4" />
                    Send
                  </button>
                </div>
              )}

              {/* Quick Submit for Raise Hand */}
              {selectedType === 'raise-hand' && (
                <button
                  onClick={handleSubmit}
                  className="btn-primary w-full"
                >
                  <Hand className="w-4 h-4" />
                  Raise Hand
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle Bar */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        disabled={isDisabled}
        className="w-full px-4 py-3 flex items-center justify-center gap-2 text-text-secondary hover:text-text-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <motion.div
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronUp className="w-5 h-5" />
        </motion.div>
        <span className="text-sm font-medium">
          {isExpanded ? 'Close Controls' : 'Interject in Discussion'}
        </span>
      </button>
    </div>
  );
}
