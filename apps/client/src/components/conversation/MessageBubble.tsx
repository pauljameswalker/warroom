import { motion } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';
import ReactMarkdown from 'react-markdown';
import type { Message, AgentConfig } from '@warroom/shared';
import { useDocumentStore } from '@/store/documentStore';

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

interface MessageBubbleProps {
  message: Message;
  agent?: AgentConfig;
  showAvatar: boolean;
  isModerator: boolean;
}

export function MessageBubble({
  message,
  agent,
  showAvatar,
  isModerator,
}: MessageBubbleProps) {
  const { highlightCitation } = useDocumentStore();

  const emoji = agent ? avatarEmojis[agent.persona.avatar] || '👤' : '🤖';
  const color = agent?.persona.color || '#6b7280';

  const handleCitationClick = (citationId: string) => {
    highlightCitation(citationId);
    // Scroll to document panel would be handled by the store
  };

  return (
    <div className={`flex gap-3 ${!showAvatar ? 'ml-12' : ''}`}>
      {/* Avatar */}
      {showAvatar && (
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: `${color}20` }}
        >
          <span className="text-lg">{emoji}</span>
        </div>
      )}

      {/* Message Content */}
      <div className="flex-1 min-w-0">
        {/* Header */}
        {showAvatar && (
          <div className="flex items-center gap-2 mb-1">
            <span className="font-medium text-sm" style={{ color }}>
              {message.agentName}
            </span>
            {isModerator && (
              <span className="px-1.5 py-0.5 bg-accent-gold/20 text-accent-gold text-xs rounded font-medium">
                MOD
              </span>
            )}
            <span className="text-xs text-text-muted">
              {message.llmProvider}
            </span>
            <span className="text-xs text-text-muted">
              {formatDistanceToNow(new Date(message.timestamp), { addSuffix: true })}
            </span>
          </div>
        )}

        {/* Message Body */}
        <div className="bg-bg-card rounded-xl px-4 py-3 border-l-2" style={{ borderColor: color }}>
          <div className="prose prose-sm prose-invert max-w-none">
            <ReactMarkdown
              components={{
                // Custom rendering for citations
                code: ({ children, className }) => {
                  const text = String(children);
                  // Check if this is a citation reference like [Page 1, Section 2]
                  if (text.match(/^\[.*\]$/)) {
                    const citationId = message.citations.find(
                      (c) => c.text === text
                    )?.id;
                    return (
                      <button
                        onClick={() => citationId && handleCitationClick(citationId)}
                        className="inline-flex items-center px-1.5 py-0.5 bg-accent-blue/20 text-accent-blue text-xs rounded hover:bg-accent-blue/30 transition-colors cursor-pointer"
                      >
                        {text}
                      </button>
                    );
                  }
                  return (
                    <code className={className}>{children}</code>
                  );
                },
                p: ({ children }) => (
                  <p className="text-text-primary mb-2 last:mb-0">{children}</p>
                ),
                strong: ({ children }) => (
                  <strong className="text-text-primary font-semibold">{children}</strong>
                ),
                em: ({ children }) => (
                  <em className="text-text-secondary">{children}</em>
                ),
                ul: ({ children }) => (
                  <ul className="list-disc list-inside space-y-1 text-text-secondary">{children}</ul>
                ),
                ol: ({ children }) => (
                  <ol className="list-decimal list-inside space-y-1 text-text-secondary">{children}</ol>
                ),
                blockquote: ({ children }) => (
                  <blockquote className="border-l-2 border-accent-gold pl-3 italic text-text-secondary">
                    {children}
                  </blockquote>
                ),
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>

          {/* Citations */}
          {message.citations.length > 0 && (
            <div className="mt-3 pt-3 border-t border-bg-hover">
              <div className="flex flex-wrap gap-2">
                {message.citations.map((citation) => (
                  <button
                    key={citation.id}
                    onClick={() => handleCitationClick(citation.id)}
                    className="inline-flex items-center gap-1 px-2 py-1 bg-accent-blue/10 text-accent-blue text-xs rounded hover:bg-accent-blue/20 transition-colors"
                  >
                    <span>📄</span>
                    {citation.pageNumber && <span>Page {citation.pageNumber}</span>}
                    {citation.sectionTitle && <span>: {citation.sectionTitle}</span>}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Reactions */}
        {message.reactions.length > 0 && (
          <div className="flex gap-1 mt-1">
            {message.reactions.map((reaction, index) => (
              <motion.span
                key={index}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="text-xs px-1.5 py-0.5 bg-bg-card rounded-full"
              >
                {reaction.type === 'agree' && '👍'}
                {reaction.type === 'disagree' && '🤔'}
                {reaction.type === 'question' && '❓'}
              </motion.span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
