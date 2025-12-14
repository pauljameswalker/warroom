import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check, Cpu, Thermometer } from 'lucide-react';
import { LLM_PROVIDERS, getProviderById } from '@warroom/shared';

interface LLMSelectorProps {
  provider: string;
  model: string;
  temperature: number;
  onProviderChange: (provider: string) => void;
  onModelChange: (model: string) => void;
  onTemperatureChange: (temperature: number) => void;
}

export function LLMSelector({
  provider,
  model,
  temperature,
  onProviderChange,
  onModelChange,
  onTemperatureChange,
}: LLMSelectorProps) {
  const [showProviderDropdown, setShowProviderDropdown] = useState(false);
  const [showModelDropdown, setShowModelDropdown] = useState(false);

  const currentProvider = getProviderById(provider);
  const currentModel = currentProvider?.models.find((m) => m.id === model);

  return (
    <div className="space-y-4">
      {/* Provider & Model Selection */}
      <div className="grid grid-cols-2 gap-3">
        {/* Provider Dropdown */}
        <div className="relative">
          <label className="block text-xs text-text-muted mb-1">Provider</label>
          <button
            onClick={() => setShowProviderDropdown(!showProviderDropdown)}
            className="w-full px-3 py-2 bg-bg-secondary rounded-lg flex items-center justify-between hover:bg-bg-hover transition-colors"
          >
            <span className="text-sm truncate">{currentProvider?.name || provider}</span>
            <ChevronDown className="w-4 h-4 text-text-muted flex-shrink-0" />
          </button>

          <AnimatePresence>
            {showProviderDropdown && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowProviderDropdown(false)}
                />
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute top-full left-0 right-0 mt-1 bg-bg-secondary rounded-lg border border-bg-hover shadow-xl z-20"
                >
                  {LLM_PROVIDERS.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        onProviderChange(p.id);
                        // Set default model for new provider
                        if (p.models[0]) {
                          onModelChange(p.models[0].id);
                        }
                        setShowProviderDropdown(false);
                      }}
                      className={`w-full px-3 py-2 flex items-center justify-between text-left transition-colors ${
                        p.id === provider ? 'bg-accent-blue/10' : 'hover:bg-bg-hover'
                      }`}
                    >
                      <span className="text-sm">{p.name}</span>
                      {p.id === provider && <Check className="w-4 h-4 text-accent-blue" />}
                    </button>
                  ))}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Model Dropdown */}
        <div className="relative">
          <label className="block text-xs text-text-muted mb-1">Model</label>
          <button
            onClick={() => setShowModelDropdown(!showModelDropdown)}
            className="w-full px-3 py-2 bg-bg-secondary rounded-lg flex items-center justify-between hover:bg-bg-hover transition-colors"
          >
            <span className="text-sm truncate">{currentModel?.name || model}</span>
            <ChevronDown className="w-4 h-4 text-text-muted flex-shrink-0" />
          </button>

          <AnimatePresence>
            {showModelDropdown && currentProvider && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowModelDropdown(false)}
                />
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute top-full left-0 right-0 mt-1 bg-bg-secondary rounded-lg border border-bg-hover shadow-xl z-20"
                >
                  {currentProvider.models.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => {
                        onModelChange(m.id);
                        setShowModelDropdown(false);
                      }}
                      className={`w-full px-3 py-2 flex items-center justify-between text-left transition-colors ${
                        m.id === model ? 'bg-accent-blue/10' : 'hover:bg-bg-hover'
                      }`}
                    >
                      <div>
                        <span className="text-sm block">{m.name}</span>
                        <span className="text-xs text-text-muted">
                          {(m.contextWindow / 1000).toFixed(0)}k context
                        </span>
                      </div>
                      {m.id === model && <Check className="w-4 h-4 text-accent-blue" />}
                    </button>
                  ))}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Temperature Slider */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs text-text-muted flex items-center gap-1">
            <Thermometer className="w-3 h-3" />
            Temperature
          </label>
          <span className="text-xs font-mono text-text-secondary">{temperature.toFixed(1)}</span>
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.1"
          value={temperature}
          onChange={(e) => onTemperatureChange(parseFloat(e.target.value))}
          className="w-full h-2 bg-bg-secondary rounded-lg appearance-none cursor-pointer accent-accent-blue"
        />
        <div className="flex justify-between text-xs text-text-muted mt-1">
          <span>Precise</span>
          <span>Creative</span>
        </div>
      </div>

      {/* Provider Info */}
      {currentProvider && !currentProvider.requiresKey && (
        <div className="flex items-center gap-2 text-xs text-accent-green bg-accent-green/10 px-3 py-2 rounded-lg">
          <Cpu className="w-4 h-4" />
          <span>Local model - no API key required</span>
        </div>
      )}
    </div>
  );
}
