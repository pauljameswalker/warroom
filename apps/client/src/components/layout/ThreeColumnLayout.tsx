import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen } from 'lucide-react';

interface ThreeColumnLayoutProps {
  leftPanel: React.ReactNode;
  centerPanel: React.ReactNode;
  rightPanel: React.ReactNode | null;
}

export function ThreeColumnLayout({
  leftPanel,
  centerPanel,
  rightPanel,
}: ThreeColumnLayoutProps) {
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(true);

  return (
    <div className="flex-1 flex overflow-hidden">
      {/* Left Panel - Document */}
      <AnimatePresence initial={false}>
        {!leftCollapsed && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 350, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-bg-secondary border-r border-bg-card overflow-hidden flex flex-col"
          >
            <div className="flex-1 overflow-y-auto p-4">
              {leftPanel}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Left Toggle Button */}
      <button
        onClick={() => setLeftCollapsed(!leftCollapsed)}
        className="absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-bg-card p-1.5 rounded-r-lg border border-l-0 border-bg-hover hover:bg-bg-hover transition-colors"
        style={{ left: leftCollapsed ? 0 : 350 }}
      >
        {leftCollapsed ? (
          <PanelLeftOpen className="w-4 h-4" />
        ) : (
          <PanelLeftClose className="w-4 h-4" />
        )}
      </button>

      {/* Center Panel - Arena + Conversation */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {centerPanel}
      </main>

      {/* Right Toggle Button (if right panel exists) */}
      {rightPanel && (
        <button
          onClick={() => setRightCollapsed(!rightCollapsed)}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-bg-card p-1.5 rounded-l-lg border border-r-0 border-bg-hover hover:bg-bg-hover transition-colors"
          style={{ right: rightCollapsed ? 0 : 300 }}
        >
          {rightCollapsed ? (
            <PanelRightOpen className="w-4 h-4" />
          ) : (
            <PanelRightClose className="w-4 h-4" />
          )}
        </button>
      )}

      {/* Right Panel - Optional */}
      {rightPanel && (
        <AnimatePresence initial={false}>
          {!rightCollapsed && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 300, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-bg-secondary border-l border-bg-card overflow-hidden flex flex-col"
            >
              <div className="flex-1 overflow-y-auto p-4">
                {rightPanel}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
