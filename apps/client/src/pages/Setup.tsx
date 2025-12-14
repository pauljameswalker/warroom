import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Upload,
  Users,
  Play,
  FileText,
  Check,
  Plus,
  Minus,
  Settings2,
} from 'lucide-react';
import { DocumentUpload } from '@/components/document/DocumentUpload';
import { ModeSelector } from '@/components/session/ModeSelector';
import { AgentConfigurator } from '@/components/agents/AgentConfigurator';
import { useSessionStore } from '@/store/sessionStore';
import { useDocumentStore } from '@/store/documentStore';
import { useAgentStore } from '@/store/agentStore';
import type { DiscussionMode } from '@warroom/shared';

type SetupStep = 'document' | 'agents' | 'mode' | 'review';

const STEPS: { id: SetupStep; title: string; icon: React.ElementType }[] = [
  { id: 'document', title: 'Upload Document', icon: Upload },
  { id: 'agents', title: 'Configure Agents', icon: Users },
  { id: 'mode', title: 'Select Mode', icon: Settings2 },
  { id: 'review', title: 'Review & Launch', icon: Play },
];

export function Setup() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState<SetupStep>('document');
  const [sessionTitle, setSessionTitle] = useState('');

  const { document } = useDocumentStore();
  const { participants, moderator } = useAgentStore();
  const { selectedMode, setMode, createSession } = useSessionStore();

  const currentStepIndex = STEPS.findIndex((s) => s.id === currentStep);

  const canProceed = () => {
    switch (currentStep) {
      case 'document':
        return document !== null;
      case 'agents':
        return participants.length >= 2;
      case 'mode':
        return selectedMode !== null;
      case 'review':
        return true;
      default:
        return false;
    }
  };

  const handleNext = () => {
    const nextIndex = currentStepIndex + 1;
    if (nextIndex < STEPS.length) {
      setCurrentStep(STEPS[nextIndex].id);
    }
  };

  const handleBack = () => {
    const prevIndex = currentStepIndex - 1;
    if (prevIndex >= 0) {
      setCurrentStep(STEPS[prevIndex].id);
    } else {
      navigate('/');
    }
  };

  const handleLaunch = async () => {
    if (!document || !selectedMode) return;

    const session = await createSession({
      title: sessionTitle || `Session: ${document.name}`,
      mode: selectedMode,
      documentId: document.id,
      moderatorConfig: moderator,
      participantConfigs: participants,
    });

    if (session) {
      navigate(`/arena/${session.id}`);
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-bg-secondary/80 backdrop-blur-lg border-b border-bg-card">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={handleBack}
              className="flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Back
            </button>
            <h1 className="text-xl font-semibold">New Session Setup</h1>
            <div className="w-20" /> {/* Spacer for centering */}
          </div>
        </div>
      </header>

      {/* Progress Steps */}
      <div className="bg-bg-secondary border-b border-bg-card">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {STEPS.map((step, index) => {
              const isActive = step.id === currentStep;
              const isComplete = index < currentStepIndex;
              const Icon = step.icon;

              return (
                <div key={step.id} className="flex items-center">
                  <button
                    onClick={() => index <= currentStepIndex && setCurrentStep(step.id)}
                    className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-all ${
                      isActive
                        ? 'bg-accent-blue text-white'
                        : isComplete
                        ? 'bg-accent-green/20 text-accent-green'
                        : 'text-text-muted hover:text-text-secondary'
                    }`}
                    disabled={index > currentStepIndex}
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      isActive
                        ? 'bg-white/20'
                        : isComplete
                        ? 'bg-accent-green/20'
                        : 'bg-bg-card'
                    }`}>
                      {isComplete ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Icon className="w-4 h-4" />
                      )}
                    </div>
                    <span className="font-medium hidden md:block">{step.title}</span>
                  </button>
                  {index < STEPS.length - 1 && (
                    <div className={`w-12 h-0.5 mx-2 ${
                      index < currentStepIndex ? 'bg-accent-green' : 'bg-bg-card'
                    }`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            {currentStep === 'document' && (
              <div className="space-y-6">
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold mb-2">Upload Your Document</h2>
                  <p className="text-text-secondary">
                    Select a document for the AI agents to analyze and discuss
                  </p>
                </div>
                <DocumentUpload />
                {document && (
                  <div className="bg-bg-card rounded-xl p-6">
                    <div className="flex items-start gap-4">
                      <FileText className="w-10 h-10 text-accent-blue" />
                      <div className="flex-1">
                        <h3 className="font-semibold">{document.name}</h3>
                        <p className="text-sm text-text-secondary">
                          {(document.size / 1024).toFixed(1)} KB • {document.fileType.toUpperCase()}
                        </p>
                        {document.summary && (
                          <p className="text-sm text-text-secondary mt-2 line-clamp-3">
                            {document.summary}
                          </p>
                        )}
                      </div>
                      <Check className="w-6 h-6 text-accent-green" />
                    </div>
                  </div>
                )}
              </div>
            )}

            {currentStep === 'agents' && (
              <div className="space-y-6">
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold mb-2">Configure AI Agents</h2>
                  <p className="text-text-secondary">
                    Select personas and assign LLM backends for each participant
                  </p>
                </div>
                <AgentConfigurator />
              </div>
            )}

            {currentStep === 'mode' && (
              <div className="space-y-6">
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold mb-2">Select Discussion Mode</h2>
                  <p className="text-text-secondary">
                    Choose how the AI agents will interact with the document
                  </p>
                </div>
                <ModeSelector
                  selectedMode={selectedMode}
                  onSelectMode={setMode}
                />
              </div>
            )}

            {currentStep === 'review' && (
              <div className="space-y-6">
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold mb-2">Review & Launch</h2>
                  <p className="text-text-secondary">
                    Confirm your session configuration and start the discussion
                  </p>
                </div>

                {/* Session Title */}
                <div className="bg-bg-card rounded-xl p-6">
                  <label className="block text-sm font-medium mb-2">
                    Session Title (optional)
                  </label>
                  <input
                    type="text"
                    value={sessionTitle}
                    onChange={(e) => setSessionTitle(e.target.value)}
                    placeholder={document ? `Session: ${document.name}` : 'Enter session title'}
                    className="input"
                  />
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Document */}
                  <div className="bg-bg-card rounded-xl p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <FileText className="w-5 h-5 text-accent-blue" />
                      <h3 className="font-semibold">Document</h3>
                    </div>
                    {document && (
                      <div>
                        <p className="font-medium truncate">{document.name}</p>
                        <p className="text-sm text-text-secondary">
                          {document.fileType.toUpperCase()}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Agents */}
                  <div className="bg-bg-card rounded-xl p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Users className="w-5 h-5 text-accent-gold" />
                      <h3 className="font-semibold">Agents</h3>
                    </div>
                    <p className="font-medium">{participants.length} participants</p>
                    <p className="text-sm text-text-secondary">+ 1 moderator</p>
                  </div>

                  {/* Mode */}
                  <div className="bg-bg-card rounded-xl p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Settings2 className="w-5 h-5 text-accent-green" />
                      <h3 className="font-semibold">Mode</h3>
                    </div>
                    <p className="font-medium capitalize">
                      {selectedMode?.replace('-', ' ')}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer Actions */}
      <footer className="sticky bottom-0 bg-bg-secondary/80 backdrop-blur-lg border-t border-bg-card">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={handleBack}
              className="btn-ghost"
            >
              <ArrowLeft className="w-4 h-4" />
              {currentStepIndex === 0 ? 'Cancel' : 'Back'}
            </button>

            {currentStep === 'review' ? (
              <button
                onClick={handleLaunch}
                disabled={!canProceed()}
                className="btn-primary"
              >
                <Play className="w-4 h-4" />
                Launch Session
              </button>
            ) : (
              <button
                onClick={handleNext}
                disabled={!canProceed()}
                className="btn-primary"
              >
                Next
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
