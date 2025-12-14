import { ArrowLeft } from 'lucide-react';
import type { DiscussionMode, SessionStatus } from '@warroom/shared';
import { getDiscussionModeById } from '@warroom/shared';

interface HeaderProps {
  title: string;
  mode: DiscussionMode;
  status: SessionStatus;
  onBack: () => void;
  actions?: React.ReactNode;
}

const statusColors: Record<SessionStatus, string> = {
  setup: 'bg-text-muted',
  reading: 'bg-accent-blue',
  discussing: 'bg-accent-green',
  paused: 'bg-accent-gold',
  ended: 'bg-accent-red',
};

const statusLabels: Record<SessionStatus, string> = {
  setup: 'Setting Up',
  reading: 'Reading Document',
  discussing: 'In Discussion',
  paused: 'Paused',
  ended: 'Ended',
};

export function Header({ title, mode, status, onBack, actions }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 bg-bg-secondary/80 backdrop-blur-lg border-b border-bg-card">
      <div className="px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Left: Back + Title */}
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="p-2 hover:bg-bg-card rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-semibold truncate max-w-md">{title}</h1>
              <div className="flex items-center gap-2 text-sm">
                <span className="badge-default">{getDiscussionModeById(mode)?.name || mode}</span>
              </div>
            </div>
          </div>

          {/* Center: Status */}
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${statusColors[status]}`} />
            <span className="text-sm text-text-secondary">{statusLabels[status]}</span>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2">
            {actions}
          </div>
        </div>
      </div>
    </header>
  );
}
