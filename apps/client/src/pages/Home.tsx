import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MessageSquare,
  Upload,
  Users,
  Sparkles,
  SlidersHorizontal,
  Download,
  Zap,
  Brain,
  Linkedin,
} from 'lucide-react';
import { PERSONA_CATEGORIES, MODE_CATEGORIES } from '@warroom/shared';

export function Home() {
  const navigate = useNavigate();

  const features = [
    {
      icon: Users,
      title: '78+ Expert Personas',
      description: '13 categories from Legal to Healthcare - plus create custom agents from LinkedIn profiles',
    },
    {
      icon: MessageSquare,
      title: '36 Discussion Modes',
      description: 'From SWOT Analysis to Red Team Reviews, Negotiations to Crisis Simulations',
    },
    {
      icon: SlidersHorizontal,
      title: 'Personality Tuning',
      description: 'Adjust criticality, detail level, risk tolerance, and formality per agent',
    },
    {
      icon: Zap,
      title: 'Multi-LLM Support',
      description: 'Mix Claude, GPT-4, Gemini, and Ollama models in the same session',
    },
  ];

  const categoryIcons: Record<string, string> = {
    legal: '⚖️',
    finance: '💰',
    tech: '💻',
    marketing: '📢',
    operations: '⚙️',
    hr: '👥',
    healthcare: '🏥',
    consulting: '📊',
    product: '🎨',
    executive: '👔',
    research: '🔬',
    government: '🏛️',
    specialist: '🎯',
  };

  const modeIcons: Record<string, string> = {
    analysis: '🔍',
    debate: '⚔️',
    creative: '💡',
    strategic: '🎯',
    review: '📋',
    simulation: '🎭',
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-accent-blue/10 via-transparent to-accent-gold/10" />
        <div className="relative max-w-7xl mx-auto px-6 py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-accent-blue via-accent-gold to-accent-green bg-clip-text text-transparent">
              War Room
            </h1>
            <p className="text-xl md:text-2xl text-text-secondary max-w-3xl mx-auto mb-4">
              Multi-Agent Document Analysis Platform
            </p>
            <p className="text-md text-text-muted max-w-2xl mx-auto mb-8">
              Upload documents and let AI agents with customizable personalities
              debate, critique, and analyze from multiple expert perspectives.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/setup')}
                className="btn-primary text-lg px-8 py-4"
              >
                <Sparkles className="w-5 h-5" />
                Start New Session
              </motion.button>
            </div>
          </motion.div>
        </div>
      </header>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-bg-card rounded-xl p-6 border border-bg-hover"
            >
              <feature.icon className="w-10 h-10 text-accent-blue mb-4" />
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-text-secondary text-sm">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Persona Categories */}
      <section className="bg-bg-secondary py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-2">
              78 Expert Personas
            </h2>
            <p className="text-text-secondary">
              Across 13 professional categories
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {PERSONA_CATEGORIES.map((category, index) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: index * 0.03 }}
                className="bg-bg-card rounded-lg p-4 border border-bg-hover"
              >
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-2xl">{categoryIcons[category.id]}</span>
                  <div>
                    <h4 className="font-medium text-sm">{category.name}</h4>
                    <span className="text-xs text-text-muted">
                      {category.personas.length} personas
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Custom Agents Feature */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-[#0A66C2]/20 to-accent-purple/20 rounded-2xl p-8 border border-[#0A66C2]/30"
        >
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="w-20 h-20 bg-[#0A66C2] rounded-2xl flex items-center justify-center flex-shrink-0">
              <Linkedin className="w-10 h-10 text-white" />
            </div>
            <div className="text-center md:text-left">
              <h3 className="text-2xl font-bold mb-2">Create Agents from LinkedIn</h3>
              <p className="text-text-secondary mb-4">
                Paste a LinkedIn profile URL and let AI generate a realistic agent persona based on their
                professional background, expertise, and experience. Perfect for simulating real stakeholders.
              </p>
              <div className="flex flex-wrap gap-2 justify-center md:justify-start text-sm">
                <span className="px-3 py-1 bg-bg-card rounded-full">Auto-generate personality</span>
                <span className="px-3 py-1 bg-bg-card rounded-full">Infer expertise areas</span>
                <span className="px-3 py-1 bg-bg-card rounded-full">Create speaking style</span>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Discussion Modes */}
      <section className="bg-bg-secondary py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-2">
              36 Discussion Modes
            </h2>
            <p className="text-text-secondary">
              Structured frameworks for every type of analysis
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {MODE_CATEGORIES.map((category, index) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="bg-bg-card rounded-xl p-5 border border-bg-hover"
              >
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-3xl">{modeIcons[category.id]}</span>
                  <div>
                    <h3 className="font-semibold">{category.name}</h3>
                    <p className="text-xs text-text-muted">{category.description}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Personality Traits */}
      <section className="py-16">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-2">
              Fine-Tune Agent Behavior
            </h2>
            <p className="text-text-secondary">
              Customize how critical, detailed, and formal each agent should be
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                name: 'Criticality',
                left: 'Critical & Skeptical',
                right: 'Supportive & Positive',
                description: 'Control how harshly agents critique documents',
              },
              {
                name: 'Detail Level',
                left: 'Brief & Concise',
                right: 'Thorough & Detailed',
                description: 'Adjust response depth and comprehensiveness',
              },
              {
                name: 'Risk Tolerance',
                left: 'Cautious & Conservative',
                right: 'Bold & Risk-Taking',
                description: 'Set how agents evaluate risks and opportunities',
              },
              {
                name: 'Formality',
                left: 'Formal & Professional',
                right: 'Casual & Conversational',
                description: 'Control communication tone and style',
              },
            ].map((trait, index) => (
              <motion.div
                key={trait.name}
                initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="bg-bg-card rounded-xl p-5 border border-bg-hover"
              >
                <h4 className="font-semibold mb-1">{trait.name}</h4>
                <p className="text-xs text-text-muted mb-3">{trait.description}</p>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-accent-red">{trait.left}</span>
                  <div className="flex-1 h-2 bg-bg-hover rounded-full relative">
                    <div className="absolute inset-y-0 left-1/2 w-1 bg-text-muted rounded-full transform -translate-x-1/2" />
                  </div>
                  <span className="text-accent-green">{trait.right}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold mb-2">How It Works</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { step: '1', icon: Upload, title: 'Upload Document', desc: 'PDF, Word, or text files' },
            { step: '2', icon: Users, title: 'Configure Agents', desc: 'Select personas & tune traits' },
            { step: '3', icon: Brain, title: 'Choose Mode', desc: 'Pick discussion framework' },
            { step: '4', icon: Download, title: 'Get Insights', desc: 'Download full transcript' },
          ].map((item, index) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="text-center"
            >
              <div className="w-16 h-16 bg-accent-blue/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <item.icon className="w-8 h-8 text-accent-blue" />
              </div>
              <div className="text-xs text-accent-blue font-bold mb-1">STEP {item.step}</div>
              <h4 className="font-semibold mb-1">{item.title}</h4>
              <p className="text-sm text-text-muted">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-accent-blue/20 to-accent-gold/20 py-16">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Analyze Your Documents?
          </h2>
          <p className="text-text-secondary mb-8">
            Get critical feedback from multiple AI perspectives in minutes.
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/setup')}
            className="btn-primary text-lg px-8 py-4"
          >
            <Sparkles className="w-5 h-5" />
            Start New Session
          </motion.button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-bg-secondary py-8">
        <div className="max-w-7xl mx-auto px-6 text-center text-text-muted text-sm">
          <p>War Room - Multi-Agent Document Analysis Platform</p>
        </div>
      </footer>
    </div>
  );
}
