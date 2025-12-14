import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageCircle,
  Scale,
  Swords,
  Search,
  Shield,
  HelpCircle,
  Handshake,
  Check,
  ChevronDown,
  Lightbulb,
  Target,
  FileCheck,
  Users,
} from 'lucide-react';
import type { DiscussionMode } from '@warroom/shared';
import { DISCUSSION_MODES, MODE_CATEGORIES } from '@warroom/shared';

const modeIcons: Record<string, React.ElementType> = {
  MessageCircle,
  Scale,
  Swords,
  Search,
  Shield,
  HelpCircle,
  Handshake,
  Lightbulb,
  Target,
  FileCheck,
  Users,
};

const categoryIcons: Record<string, string> = {
  analysis: '🔍',
  debate: '⚔️',
  creative: '💡',
  strategic: '🎯',
  review: '📋',
  simulation: '🎭',
};

const categoryColors: Record<string, string> = {
  analysis: 'accent-blue',
  debate: 'accent-red',
  creative: 'accent-gold',
  strategic: 'accent-purple',
  review: 'accent-green',
  simulation: 'accent-orange',
};

interface ModeSelectorProps {
  selectedMode: DiscussionMode | null;
  onSelectMode: (mode: DiscussionMode) => void;
}

export function ModeSelector({ selectedMode, onSelectMode }: ModeSelectorProps) {
  const [expandedCategory, setExpandedCategory] = useState<string | null>('analysis');

  // Group modes by category
  const modesByCategory = MODE_CATEGORIES.map(category => ({
    ...category,
    modes: DISCUSSION_MODES.filter(mode => mode.category === category.id),
  }));

  return (
    <div className="space-y-4">
      {modesByCategory.map((category) => {
        const isExpanded = expandedCategory === category.id;
        const selectedInCategory = category.modes.some(m => m.id === selectedMode);

        return (
          <div
            key={category.id}
            className={`rounded-xl border-2 transition-all ${
              selectedInCategory
                ? 'border-accent-blue bg-accent-blue/5'
                : 'border-bg-hover bg-bg-card'
            }`}
          >
            {/* Category Header */}
            <button
              onClick={() => setExpandedCategory(isExpanded ? null : category.id)}
              className="w-full px-5 py-4 flex items-center gap-4 hover:bg-bg-hover/50 transition-colors rounded-t-xl"
            >
              <span className="text-2xl">{categoryIcons[category.id]}</span>
              <div className="flex-1 text-left">
                <h3 className="font-semibold">{category.name}</h3>
                <p className="text-sm text-text-secondary">{category.description}</p>
              </div>
              <div className="flex items-center gap-3">
                {selectedInCategory && (
                  <div className="w-6 h-6 bg-accent-blue rounded-full flex items-center justify-center">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                )}
                <span className="text-xs text-text-muted px-2 py-1 bg-bg-secondary rounded-full">
                  {category.modes.length} modes
                </span>
                <motion.div
                  animate={{ rotate: isExpanded ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ChevronDown className="w-5 h-5 text-text-muted" />
                </motion.div>
              </div>
            </button>

            {/* Modes Grid */}
            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="px-4 pb-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                    {category.modes.map((mode) => {
                      const Icon = modeIcons[mode.icon] || MessageCircle;
                      const isSelected = selectedMode === mode.id;

                      return (
                        <motion.button
                          key={mode.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          onClick={() => onSelectMode(mode.id)}
                          className={`relative p-4 rounded-lg text-left transition-all ${
                            isSelected
                              ? 'bg-accent-blue/20 border border-accent-blue'
                              : 'bg-bg-secondary border border-transparent hover:border-bg-hover hover:bg-bg-hover'
                          }`}
                        >
                          {/* Selected Indicator */}
                          {isSelected && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="absolute top-2 right-2"
                            >
                              <div className="w-5 h-5 bg-accent-blue rounded-full flex items-center justify-center">
                                <Check className="w-3 h-3 text-white" />
                              </div>
                            </motion.div>
                          )}

                          <div className="flex items-start gap-3">
                            {/* Icon */}
                            <div
                              className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                                isSelected ? 'bg-accent-blue/30' : 'bg-bg-hover'
                              }`}
                            >
                              <Icon className={`w-5 h-5 ${isSelected ? 'text-accent-blue' : 'text-text-secondary'}`} />
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-sm">{mode.name}</h4>
                              <p className="text-xs text-text-muted mt-0.5 line-clamp-2">{mode.description}</p>

                              {/* Turn Strategy Badge */}
                              <div className="mt-2">
                                <span className={`inline-block text-xs px-2 py-0.5 rounded-full ${
                                  mode.turnStrategy === 'round-robin'
                                    ? 'bg-accent-green/20 text-accent-green'
                                    : mode.turnStrategy === 'moderator-selected'
                                    ? 'bg-accent-blue/20 text-accent-blue'
                                    : 'bg-accent-gold/20 text-accent-gold'
                                }`}>
                                  {mode.turnStrategy === 'round-robin'
                                    ? 'Round Robin'
                                    : mode.turnStrategy === 'moderator-selected'
                                    ? 'Moderator Led'
                                    : 'Free Form'}
                                </span>
                              </div>
                            </div>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
