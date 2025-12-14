import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronRight, Check, Search } from 'lucide-react';
import type { Persona } from '@warroom/shared';
import { PERSONA_CATEGORIES } from '@warroom/shared';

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

interface PersonaSelectorProps {
  currentPersona: Persona;
  availablePersonas: Persona[];
  onSelect: (persona: Persona) => void;
}

export function PersonaSelector({
  currentPersona,
  availablePersonas,
  onSelect,
}: PersonaSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(['legal']));

  const allPersonas = useMemo(() => [currentPersona, ...availablePersonas], [currentPersona, availablePersonas]);
  const availablePersonaIds = useMemo(() => new Set(allPersonas.map(p => p.id)), [allPersonas]);

  // Group personas by category, filtering by search and availability
  const groupedPersonas = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();

    return PERSONA_CATEGORIES.map(category => {
      const filteredPersonas = category.personas.filter(persona => {
        // Must be in available list
        if (!availablePersonaIds.has(persona.id)) return false;

        // If searching, filter by query
        if (query) {
          return (
            persona.name.toLowerCase().includes(query) ||
            persona.role.toLowerCase().includes(query) ||
            persona.personality.toLowerCase().includes(query) ||
            persona.expertise.some(e => e.toLowerCase().includes(query))
          );
        }
        return true;
      });

      return {
        ...category,
        personas: filteredPersonas,
      };
    }).filter(category => category.personas.length > 0);
  }, [availablePersonaIds, searchQuery]);

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories(prev => {
      const next = new Set(prev);
      if (next.has(categoryId)) {
        next.delete(categoryId);
      } else {
        next.add(categoryId);
      }
      return next;
    });
  };

  // Expand all categories when searching
  const effectiveExpanded = searchQuery.trim()
    ? new Set(PERSONA_CATEGORIES.map(c => c.id))
    : expandedCategories;

  return (
    <div className="relative">
      {/* Trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 bg-bg-secondary rounded-lg flex items-center gap-3 hover:bg-bg-hover transition-colors"
      >
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-lg"
          style={{ backgroundColor: `${currentPersona.color}20` }}
        >
          {avatarEmojis[currentPersona.avatar] || '👤'}
        </div>
        <div className="flex-1 text-left">
          <span className="font-medium">{currentPersona.name}</span>
          <p className="text-xs text-text-secondary">{currentPersona.role}</p>
        </div>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="w-5 h-5 text-text-muted" />
        </motion.div>
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 z-10"
              onClick={() => setIsOpen(false)}
            />

            {/* Options */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="absolute top-full left-0 right-0 mt-2 bg-bg-secondary rounded-lg border border-bg-hover shadow-xl z-20 max-h-96 overflow-hidden flex flex-col"
            >
              {/* Search */}
              <div className="p-3 border-b border-bg-hover">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                  <input
                    type="text"
                    placeholder="Search personas..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-bg-primary rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-accent-blue"
                    autoFocus
                  />
                </div>
              </div>

              {/* Categories */}
              <div className="overflow-y-auto flex-1">
                {groupedPersonas.map((category) => (
                  <div key={category.id}>
                    {/* Category Header */}
                    <button
                      onClick={() => toggleCategory(category.id)}
                      className="w-full px-4 py-2 flex items-center gap-2 bg-bg-primary/50 hover:bg-bg-hover transition-colors sticky top-0"
                    >
                      <motion.div
                        animate={{ rotate: effectiveExpanded.has(category.id) ? 90 : 0 }}
                        transition={{ duration: 0.15 }}
                      >
                        <ChevronRight className="w-4 h-4 text-text-muted" />
                      </motion.div>
                      <span className="text-base">{categoryIcons[category.id] || '📁'}</span>
                      <span className="text-sm font-medium text-text-secondary">{category.name}</span>
                      <span className="text-xs text-text-muted ml-auto">
                        {category.personas.length}
                      </span>
                    </button>

                    {/* Personas in Category */}
                    <AnimatePresence>
                      {effectiveExpanded.has(category.id) && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.15 }}
                        >
                          {category.personas.map((persona) => {
                            const isSelected = persona.id === currentPersona.id;

                            return (
                              <button
                                key={persona.id}
                                onClick={() => {
                                  if (!isSelected) {
                                    onSelect(persona);
                                  }
                                  setIsOpen(false);
                                  setSearchQuery('');
                                }}
                                className={`w-full px-4 py-2.5 flex items-center gap-3 text-left transition-colors ${
                                  isSelected
                                    ? 'bg-accent-blue/10'
                                    : 'hover:bg-bg-hover'
                                }`}
                              >
                                <div
                                  className="w-7 h-7 rounded-full flex items-center justify-center text-sm"
                                  style={{ backgroundColor: `${persona.color}20` }}
                                >
                                  {avatarEmojis[persona.avatar] || '👤'}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <span className="font-medium text-sm">{persona.name}</span>
                                  <p className="text-xs text-text-muted truncate">
                                    {persona.role}
                                  </p>
                                </div>
                                {isSelected && (
                                  <Check className="w-4 h-4 text-accent-blue flex-shrink-0" />
                                )}
                              </button>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}

                {groupedPersonas.length === 0 && (
                  <div className="px-4 py-8 text-center text-text-muted text-sm">
                    No personas found matching "{searchQuery}"
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
