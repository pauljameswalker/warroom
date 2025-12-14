import { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, ChevronDown, ChevronRight, Search, ExternalLink } from 'lucide-react';
import { useDocumentStore } from '@/store/documentStore';
import type { DocumentChunk } from '@warroom/shared';

export function DocumentPreview() {
  const { document, selectedChunk, highlightedCitation, selectChunk } = useDocumentStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());

  if (!document) {
    return (
      <div className="h-full flex items-center justify-center text-text-muted">
        <div className="text-center">
          <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>No document loaded</p>
        </div>
      </div>
    );
  }

  const toggleSection = (chunkId: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(chunkId)) {
      newExpanded.delete(chunkId);
    } else {
      newExpanded.add(chunkId);
    }
    setExpandedSections(newExpanded);
  };

  const filteredChunks = searchQuery
    ? document.chunks.filter((chunk) =>
        chunk.content.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : document.chunks;

  const highlightText = (text: string, query: string) => {
    if (!query) return text;
    const parts = text.split(new RegExp(`(${query})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <mark key={i} className="bg-accent-gold/30 text-text-primary px-0.5 rounded">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  return (
    <div className="h-full flex flex-col">
      {/* Document Header */}
      <div className="pb-4 border-b border-bg-card">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-accent-blue/20 rounded-lg">
            <FileText className="w-5 h-5 text-accent-blue" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold truncate">{document.name}</h3>
            <p className="text-xs text-text-muted">
              {document.fileType.toUpperCase()} • {(document.size / 1024).toFixed(1)} KB
              {document.pageCount && ` • ${document.pageCount} pages`}
            </p>
          </div>
        </div>

        {/* Summary */}
        {document.summary && (
          <p className="mt-3 text-sm text-text-secondary line-clamp-3">
            {document.summary}
          </p>
        )}
      </div>

      {/* Search */}
      <div className="py-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search document..."
            className="input pl-10 py-2 text-sm"
          />
        </div>
      </div>

      {/* Chunks/Sections */}
      <div className="flex-1 overflow-y-auto space-y-2">
        {filteredChunks.map((chunk, index) => {
          const isExpanded = expandedSections.has(chunk.id);
          const isHighlighted = highlightedCitation === chunk.id;
          const isSelected = selectedChunk?.id === chunk.id;

          return (
            <motion.div
              key={chunk.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: index * 0.02 }}
              className={`rounded-lg border transition-all ${
                isHighlighted
                  ? 'border-accent-gold bg-accent-gold/10'
                  : isSelected
                  ? 'border-accent-blue bg-accent-blue/10'
                  : 'border-bg-hover bg-bg-card hover:border-bg-hover'
              }`}
            >
              {/* Chunk Header */}
              <button
                onClick={() => {
                  toggleSection(chunk.id);
                  selectChunk(chunk);
                }}
                className="w-full px-3 py-2 flex items-center gap-2 text-left"
              >
                {isExpanded ? (
                  <ChevronDown className="w-4 h-4 text-text-muted flex-shrink-0" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-text-muted flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  {chunk.sectionTitle ? (
                    <span className="text-sm font-medium truncate block">
                      {chunk.sectionTitle}
                    </span>
                  ) : (
                    <span className="text-sm text-text-secondary truncate block">
                      Section {index + 1}
                    </span>
                  )}
                  {chunk.pageNumber && (
                    <span className="text-xs text-text-muted">
                      Page {chunk.pageNumber}
                    </span>
                  )}
                </div>
              </button>

              {/* Chunk Content */}
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="px-3 pb-3"
                >
                  <p className="text-sm text-text-secondary whitespace-pre-wrap">
                    {highlightText(chunk.content, searchQuery)}
                  </p>
                </motion.div>
              )}
            </motion.div>
          );
        })}

        {filteredChunks.length === 0 && searchQuery && (
          <div className="text-center py-8 text-text-muted">
            <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No matches found</p>
          </div>
        )}
      </div>
    </div>
  );
}
