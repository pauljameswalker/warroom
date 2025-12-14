import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Linkedin,
  Loader2,
  User,
  Briefcase,
  Sparkles,
  X,
  Check
} from 'lucide-react';
import type { Persona, AvatarType } from '@warroom/shared';

const avatarOptions: { type: AvatarType; emoji: string }[] = [
  { type: 'owl', emoji: '🦉' },
  { type: 'fox', emoji: '🦊' },
  { type: 'bear', emoji: '🐻' },
  { type: 'hawk', emoji: '🦅' },
  { type: 'lion', emoji: '🦁' },
  { type: 'rabbit', emoji: '🐰' },
  { type: 'wolf', emoji: '🐺' },
  { type: 'badger', emoji: '🦡' },
  { type: 'elephant', emoji: '🐘' },
];

const colorOptions = [
  '#8b5cf6', '#06b6d4', '#f97316', '#ec4899', '#84cc16',
  '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#6366f1',
];

interface CustomAgentCreatorProps {
  onCreateAgent: (persona: Persona) => void;
  onClose: () => void;
}

export function CustomAgentCreator({ onCreateAgent, onClose }: CustomAgentCreatorProps) {
  const [mode, setMode] = useState<'choose' | 'linkedin' | 'manual'>('choose');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Manual form fields
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [company, setCompany] = useState('');
  const [expertise, setExpertise] = useState('');
  const [background, setBackground] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState<AvatarType>('owl');
  const [selectedColor, setSelectedColor] = useState(colorOptions[0]);

  const generateFromLinkedIn = async () => {
    if (!linkedinUrl.trim()) {
      setError('Please enter a LinkedIn URL');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/agents/generate-from-linkedin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ linkedinUrl }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to generate agent');
      }

      const persona = await response.json();
      onCreateAgent(persona);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate agent');
    } finally {
      setIsLoading(false);
    }
  };

  const generateFromManual = async () => {
    if (!name.trim() || !role.trim()) {
      setError('Please enter at least a name and role');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/agents/generate-from-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          role,
          company,
          expertise: expertise.split(',').map(e => e.trim()).filter(Boolean),
          background,
          avatar: selectedAvatar,
          color: selectedColor,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to generate agent');
      }

      const persona = await response.json();
      onCreateAgent(persona);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate agent');
    } finally {
      setIsLoading(false);
    }
  };

  const createBasicAgent = () => {
    if (!name.trim() || !role.trim()) {
      setError('Please enter at least a name and role');
      return;
    }

    const persona: Persona = {
      id: `custom-${Date.now()}`,
      name: name.trim(),
      role: role.trim(),
      avatar: selectedAvatar,
      color: selectedColor,
      personality: background.trim() || 'Professional, knowledgeable, engaged',
      speakingStyle: 'Clear and articulate, draws from professional experience',
      focus: expertise.trim() || role.trim(),
      expertise: expertise.split(',').map(e => e.trim()).filter(Boolean),
    };

    onCreateAgent(persona);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-bg-card rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-bg-hover">
          <h2 className="text-lg font-semibold">Create Custom Agent</h2>
          <button onClick={onClose} className="p-1 hover:bg-bg-hover rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4">
          {/* Mode Selection */}
          {mode === 'choose' && (
            <div className="space-y-4">
              <p className="text-text-secondary text-sm mb-4">
                Create a custom AI agent based on a real person or from scratch.
              </p>

              <button
                onClick={() => setMode('linkedin')}
                className="w-full p-4 bg-bg-secondary rounded-xl border-2 border-transparent hover:border-accent-blue transition-all text-left flex items-center gap-4"
              >
                <div className="w-12 h-12 bg-[#0A66C2] rounded-xl flex items-center justify-center">
                  <Linkedin className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold">From LinkedIn Profile</h3>
                  <p className="text-sm text-text-muted">
                    Generate an agent based on someone's LinkedIn profile
                  </p>
                </div>
              </button>

              <button
                onClick={() => setMode('manual')}
                className="w-full p-4 bg-bg-secondary rounded-xl border-2 border-transparent hover:border-accent-blue transition-all text-left flex items-center gap-4"
              >
                <div className="w-12 h-12 bg-accent-purple rounded-xl flex items-center justify-center">
                  <User className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold">Create Manually</h3>
                  <p className="text-sm text-text-muted">
                    Define the agent's profile yourself
                  </p>
                </div>
              </button>
            </div>
          )}

          {/* LinkedIn Mode */}
          {mode === 'linkedin' && (
            <div className="space-y-4">
              <button
                onClick={() => setMode('choose')}
                className="text-sm text-text-muted hover:text-text-secondary"
              >
                ← Back
              </button>

              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-[#0A66C2] rounded-lg flex items-center justify-center">
                  <Linkedin className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold">LinkedIn Profile</h3>
                  <p className="text-xs text-text-muted">
                    Paste a LinkedIn profile URL
                  </p>
                </div>
              </div>

              <div>
                <input
                  type="url"
                  placeholder="https://linkedin.com/in/username"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  className="w-full px-4 py-3 bg-bg-secondary rounded-lg border border-bg-hover focus:border-accent-blue focus:outline-none"
                />
              </div>

              <div className="bg-bg-secondary rounded-lg p-3 text-xs text-text-muted">
                <p className="font-medium text-text-secondary mb-1">How it works:</p>
                <ul className="space-y-1 list-disc list-inside">
                  <li>We'll fetch the public profile information</li>
                  <li>AI generates personality, speaking style, and focus areas</li>
                  <li>You can edit the result before adding</li>
                </ul>
              </div>

              {error && (
                <div className="text-sm text-accent-red bg-accent-red/10 p-3 rounded-lg">
                  {error}
                </div>
              )}

              <button
                onClick={generateFromLinkedIn}
                disabled={isLoading || !linkedinUrl.trim()}
                className="w-full btn-primary py-3 disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate Agent
                  </>
                )}
              </button>

              <p className="text-xs text-text-muted text-center">
                Or{' '}
                <button
                  onClick={() => setMode('manual')}
                  className="text-accent-blue hover:underline"
                >
                  enter details manually
                </button>
              </p>
            </div>
          )}

          {/* Manual Mode */}
          {mode === 'manual' && (
            <div className="space-y-4">
              <button
                onClick={() => setMode('choose')}
                className="text-sm text-text-muted hover:text-text-secondary"
              >
                ← Back
              </button>

              {/* Avatar Selection */}
              <div>
                <label className="block text-sm font-medium mb-2">Avatar</label>
                <div className="flex flex-wrap gap-2">
                  {avatarOptions.map((opt) => (
                    <button
                      key={opt.type}
                      onClick={() => setSelectedAvatar(opt.type)}
                      className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl transition-all ${
                        selectedAvatar === opt.type
                          ? 'ring-2 ring-accent-blue bg-accent-blue/20'
                          : 'bg-bg-secondary hover:bg-bg-hover'
                      }`}
                    >
                      {opt.emoji}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Selection */}
              <div>
                <label className="block text-sm font-medium mb-2">Color</label>
                <div className="flex flex-wrap gap-2">
                  {colorOptions.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`w-8 h-8 rounded-full transition-all ${
                        selectedColor === color ? 'ring-2 ring-offset-2 ring-offset-bg-card ring-white' : ''
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              {/* Name & Role */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Name *</label>
                  <input
                    type="text"
                    placeholder="John Smith"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 bg-bg-secondary rounded-lg border border-bg-hover focus:border-accent-blue focus:outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Role *</label>
                  <input
                    type="text"
                    placeholder="CFO"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full px-3 py-2 bg-bg-secondary rounded-lg border border-bg-hover focus:border-accent-blue focus:outline-none text-sm"
                  />
                </div>
              </div>

              {/* Company */}
              <div>
                <label className="block text-sm font-medium mb-1">Company</label>
                <input
                  type="text"
                  placeholder="Acme Corp"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full px-3 py-2 bg-bg-secondary rounded-lg border border-bg-hover focus:border-accent-blue focus:outline-none text-sm"
                />
              </div>

              {/* Expertise */}
              <div>
                <label className="block text-sm font-medium mb-1">Expertise (comma-separated)</label>
                <input
                  type="text"
                  placeholder="Financial modeling, M&A, Risk management"
                  value={expertise}
                  onChange={(e) => setExpertise(e.target.value)}
                  className="w-full px-3 py-2 bg-bg-secondary rounded-lg border border-bg-hover focus:border-accent-blue focus:outline-none text-sm"
                />
              </div>

              {/* Background */}
              <div>
                <label className="block text-sm font-medium mb-1">Background / Personality</label>
                <textarea
                  placeholder="20 years in investment banking, detail-oriented, skeptical of optimistic projections..."
                  value={background}
                  onChange={(e) => setBackground(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 bg-bg-secondary rounded-lg border border-bg-hover focus:border-accent-blue focus:outline-none text-sm resize-none"
                />
              </div>

              {error && (
                <div className="text-sm text-accent-red bg-accent-red/10 p-3 rounded-lg">
                  {error}
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={createBasicAgent}
                  disabled={!name.trim() || !role.trim()}
                  className="flex-1 btn-secondary py-2.5 disabled:opacity-50"
                >
                  <Check className="w-4 h-4" />
                  Create Basic
                </button>
                <button
                  onClick={generateFromManual}
                  disabled={isLoading || !name.trim() || !role.trim()}
                  className="flex-1 btn-primary py-2.5 disabled:opacity-50"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      AI Enhance
                    </>
                  )}
                </button>
              </div>
              <p className="text-xs text-text-muted text-center">
                "AI Enhance" uses AI to generate personality and speaking style
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
