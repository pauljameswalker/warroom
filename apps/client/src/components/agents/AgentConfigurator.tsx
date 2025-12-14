import { motion, AnimatePresence } from 'framer-motion';
import { Plus, ChevronDown, UserPlus, Linkedin } from 'lucide-react';
import { useAgentStore } from '@/store/agentStore';
import { AgentCard } from './AgentCard';
import { LLMSelector } from './LLMSelector';
import { CustomAgentCreator } from './CustomAgentCreator';
import { ALL_PERSONAS } from '@warroom/shared';
import type { Persona } from '@warroom/shared';
import { useState } from 'react';

export function AgentConfigurator() {
  const {
    moderator,
    participants,
    addParticipant,
    removeParticipant,
    updateParticipant,
    updateModerator,
    maxParticipants,
    minParticipants,
  } = useAgentStore();

  const [expandedAgentId, setExpandedAgentId] = useState<string | null>(null);
  const [showModeratorSettings, setShowModeratorSettings] = useState(false);
  const [showCustomCreator, setShowCustomCreator] = useState(false);
  const [customPersonas, setCustomPersonas] = useState<Persona[]>([]);

  const canAdd = participants.length < maxParticipants;
  const canRemove = participants.length > minParticipants;

  const usedPersonaIds = new Set([
    moderator.persona.id,
    ...participants.map((p) => p.persona.id),
  ]);

  // Combine built-in personas with custom ones
  const allAvailablePersonas = [...ALL_PERSONAS, ...customPersonas];
  const availablePersonas = allAvailablePersonas.filter((p) => !usedPersonaIds.has(p.id));

  const handleCreateCustomAgent = (persona: Persona) => {
    setCustomPersonas((prev) => [...prev, persona]);
    addParticipant(persona);
    setShowCustomCreator(false);
  };

  return (
    <div className="space-y-6">
      {/* Moderator Section */}
      <div className="bg-bg-card rounded-xl overflow-hidden">
        <button
          onClick={() => setShowModeratorSettings(!showModeratorSettings)}
          className="w-full px-6 py-4 flex items-center justify-between hover:bg-bg-hover transition-colors"
        >
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
              style={{ backgroundColor: `${moderator.persona.color}20` }}
            >
              🦉
            </div>
            <div className="text-left">
              <h3 className="font-semibold">Moderator</h3>
              <p className="text-sm text-text-secondary">
                {moderator.llmProvider} / {moderator.llmModel.split('-').slice(0, 2).join('-')}
              </p>
            </div>
          </div>
          <motion.div
            animate={{ rotate: showModeratorSettings ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown className="w-5 h-5 text-text-muted" />
          </motion.div>
        </button>

        <AnimatePresence>
          {showModeratorSettings && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="border-t border-bg-hover"
            >
              <div className="p-6 space-y-4">
                <LLMSelector
                  provider={moderator.llmProvider}
                  model={moderator.llmModel}
                  temperature={moderator.temperature}
                  onProviderChange={(provider) => updateModerator({ llmProvider: provider })}
                  onModelChange={(model) => updateModerator({ llmModel: model })}
                  onTemperatureChange={(temp) => updateModerator({ temperature: temp })}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Participants Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">
            Participants ({participants.length}/{maxParticipants})
          </h3>
          <div className="flex gap-2">
            <button
              onClick={() => setShowCustomCreator(true)}
              disabled={!canAdd}
              className="btn-ghost text-sm py-1.5 px-3 text-accent-purple hover:bg-accent-purple/10"
            >
              <Linkedin className="w-4 h-4" />
              Custom
            </button>
            <button
              onClick={() => addParticipant()}
              disabled={!canAdd}
              className="btn-secondary text-sm py-1.5"
            >
              <Plus className="w-4 h-4" />
              Add Agent
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {participants.map((agent, index) => (
              <motion.div
                key={agent.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ duration: 0.2 }}
              >
                <AgentCard
                  agent={agent}
                  index={index + 1}
                  isExpanded={expandedAgentId === agent.id}
                  onToggleExpand={() =>
                    setExpandedAgentId(expandedAgentId === agent.id ? null : agent.id)
                  }
                  onUpdate={(updates) => updateParticipant(agent.id, updates)}
                  onRemove={() => removeParticipant(agent.id)}
                  canRemove={canRemove}
                  availablePersonas={availablePersonas}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Add More Options */}
        {canAdd && (
          <div className="grid grid-cols-2 gap-3 mt-4">
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={() => addParticipant()}
              className="py-4 border-2 border-dashed border-bg-hover rounded-xl text-text-muted hover:text-text-secondary hover:border-accent-blue transition-all"
            >
              <Plus className="w-5 h-5 mx-auto mb-1" />
              <span className="text-sm">From Library</span>
            </motion.button>
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={() => setShowCustomCreator(true)}
              className="py-4 border-2 border-dashed border-bg-hover rounded-xl text-text-muted hover:text-accent-purple hover:border-accent-purple transition-all"
            >
              <UserPlus className="w-5 h-5 mx-auto mb-1" />
              <span className="text-sm">Create Custom</span>
            </motion.button>
          </div>
        )}
      </div>

      {/* Custom Personas List */}
      {customPersonas.length > 0 && (
        <div className="bg-accent-purple/10 rounded-xl p-4 border border-accent-purple/20">
          <h4 className="text-sm font-medium mb-2 text-accent-purple">Custom Agents Created</h4>
          <div className="flex flex-wrap gap-2">
            {customPersonas.map((p) => (
              <span key={p.id} className="text-xs bg-bg-card px-2 py-1 rounded-full">
                {p.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Quick Tips */}
      <div className="bg-bg-secondary rounded-xl p-4 border border-bg-card">
        <h4 className="text-sm font-medium mb-2">Tips</h4>
        <ul className="text-sm text-text-secondary space-y-1">
          <li>• Create custom agents from LinkedIn profiles for realistic personas</li>
          <li>• Adjust personality traits to make agents more critical or supportive</li>
          <li>• Mix different LLM providers for diverse perspectives</li>
        </ul>
      </div>

      {/* Custom Agent Creator Modal */}
      <AnimatePresence>
        {showCustomCreator && (
          <CustomAgentCreator
            onCreateAgent={handleCreateCustomAgent}
            onClose={() => setShowCustomCreator(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
