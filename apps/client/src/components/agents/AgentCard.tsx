import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Trash2 } from 'lucide-react';
import type { AgentConfig, Persona, PersonalityTraits } from '@warroom/shared';
import { DEFAULT_PERSONALITY_TRAITS } from '@warroom/shared';
import { PersonaSelector } from './PersonaSelector';
import { LLMSelector } from './LLMSelector';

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

interface TraitSliderProps {
  label: string;
  leftLabel: string;
  rightLabel: string;
  value: number;
  onChange: (value: number) => void;
}

function TraitSlider({ label, leftLabel, rightLabel, value, onChange }: TraitSliderProps) {
  const getColor = () => {
    if (value <= -3) return 'bg-red-500';
    if (value <= -1) return 'bg-orange-500';
    if (value >= 3) return 'bg-green-500';
    if (value >= 1) return 'bg-blue-500';
    return 'bg-gray-500';
  };

  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        <span className="text-xs font-medium text-text-secondary">{label}</span>
        <span className={`text-xs px-1.5 py-0.5 rounded ${getColor()} text-white`}>
          {value > 0 ? `+${value}` : value}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-text-muted w-16 text-right">{leftLabel}</span>
        <input
          type="range"
          min="-5"
          max="5"
          step="1"
          value={value}
          onChange={(e) => onChange(parseInt(e.target.value))}
          className="flex-1 h-2 bg-bg-hover rounded-lg appearance-none cursor-pointer accent-accent-blue"
        />
        <span className="text-xs text-text-muted w-16">{rightLabel}</span>
      </div>
    </div>
  );
}

interface AgentCardProps {
  agent: AgentConfig;
  index: number;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onUpdate: (updates: Partial<AgentConfig>) => void;
  onRemove: () => void;
  canRemove: boolean;
  availablePersonas: Persona[];
}

export function AgentCard({
  agent,
  isExpanded,
  onToggleExpand,
  onUpdate,
  onRemove,
  canRemove,
  availablePersonas,
}: AgentCardProps) {
  const emoji = avatarEmojis[agent.persona.avatar] || '👤';
  const traits = agent.personalityTraits || DEFAULT_PERSONALITY_TRAITS;

  const updateTrait = (key: keyof PersonalityTraits, value: number) => {
    onUpdate({
      personalityTraits: {
        ...traits,
        [key]: value,
      },
    });
  };

  // Show indicator if traits are non-default
  const hasCustomTraits = Object.values(traits).some(v => v !== 0);

  return (
    <div
      className="bg-bg-card rounded-xl overflow-hidden border-2 transition-colors"
      style={{ borderColor: isExpanded ? agent.persona.color : 'transparent' }}
    >
      {/* Header */}
      <div className="w-full px-4 py-3 flex items-center gap-3 hover:bg-bg-hover transition-colors">
        {/* Clickable area for expand/collapse */}
        <div
          onClick={onToggleExpand}
          className="flex items-center gap-3 flex-1 cursor-pointer"
        >
          {/* Avatar */}
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
            style={{ backgroundColor: `${agent.persona.color}20` }}
          >
            {emoji}
          </div>

          {/* Info */}
          <div className="flex-1 text-left">
            <div className="flex items-center gap-2">
              <span className="font-medium">{agent.persona.name}</span>
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: agent.persona.color }}
              />
              {hasCustomTraits && (
                <span className="text-xs px-1.5 py-0.5 rounded bg-accent-purple/20 text-accent-purple">
                  Custom
                </span>
              )}
            </div>
            <p className="text-xs text-text-secondary">
              {agent.llmProvider} / {agent.llmModel.split('-').slice(0, 2).join('-')}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {canRemove && (
            <button
              onClick={onRemove}
              className="p-1.5 text-text-muted hover:text-accent-red hover:bg-accent-red/10 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onToggleExpand}
            className="p-1"
          >
            <motion.div
              animate={{ rotate: isExpanded ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronDown className="w-5 h-5 text-text-muted" />
            </motion.div>
          </button>
        </div>
      </div>

      {/* Expanded Content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="border-t border-bg-hover"
          >
            <div className="p-4 space-y-6">
              {/* Persona Selection */}
              <div>
                <label className="block text-sm font-medium mb-2">Persona</label>
                <PersonaSelector
                  currentPersona={agent.persona}
                  availablePersonas={availablePersonas}
                  onSelect={(persona) => onUpdate({ persona })}
                />
              </div>

              {/* Personality Traits */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-sm font-medium">Personality Traits</label>
                  {hasCustomTraits && (
                    <button
                      onClick={() => onUpdate({ personalityTraits: DEFAULT_PERSONALITY_TRAITS })}
                      className="text-xs text-text-muted hover:text-text-secondary"
                    >
                      Reset to defaults
                    </button>
                  )}
                </div>
                <div className="space-y-4 p-3 bg-bg-secondary rounded-lg">
                  <TraitSlider
                    label="Criticality"
                    leftLabel="Critical"
                    rightLabel="Supportive"
                    value={traits.criticality}
                    onChange={(v) => updateTrait('criticality', v)}
                  />
                  <TraitSlider
                    label="Detail Level"
                    leftLabel="Brief"
                    rightLabel="Detailed"
                    value={traits.detailLevel}
                    onChange={(v) => updateTrait('detailLevel', v)}
                  />
                  <TraitSlider
                    label="Risk Tolerance"
                    leftLabel="Cautious"
                    rightLabel="Bold"
                    value={traits.riskTolerance}
                    onChange={(v) => updateTrait('riskTolerance', v)}
                  />
                  <TraitSlider
                    label="Formality"
                    leftLabel="Formal"
                    rightLabel="Casual"
                    value={traits.formality}
                    onChange={(v) => updateTrait('formality', v)}
                  />
                </div>
              </div>

              {/* LLM Configuration */}
              <div>
                <label className="block text-sm font-medium mb-2">LLM Configuration</label>
                <LLMSelector
                  provider={agent.llmProvider}
                  model={agent.llmModel}
                  temperature={agent.temperature}
                  onProviderChange={(provider) => onUpdate({ llmProvider: provider })}
                  onModelChange={(model) => onUpdate({ llmModel: model })}
                  onTemperatureChange={(temp) => onUpdate({ temperature: temp })}
                />
              </div>

              {/* Persona Details */}
              <div className="pt-4 border-t border-bg-hover">
                <h4 className="text-sm font-medium mb-2">Persona Details</h4>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-text-muted">Personality:</span>{' '}
                    <span className="text-text-secondary">{agent.persona.personality}</span>
                  </div>
                  <div>
                    <span className="text-text-muted">Speaking Style:</span>{' '}
                    <span className="text-text-secondary">{agent.persona.speakingStyle}</span>
                  </div>
                  <div>
                    <span className="text-text-muted">Focus:</span>{' '}
                    <span className="text-text-secondary">{agent.persona.focus}</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
