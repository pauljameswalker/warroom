import { useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Pause,
  Play,
  Square,
  Download,
} from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { ThreeColumnLayout } from '@/components/layout/ThreeColumnLayout';
import { DocumentPreview } from '@/components/document/DocumentPreview';
import { ArenaView } from '@/components/arena/ArenaView';
import { ConversationStream } from '@/components/conversation/ConversationStream';
import { UserControls } from '@/components/layout/UserControls';
import { useSessionStore } from '@/store/sessionStore';
import { useWebSocket } from '@/hooks/useWebSocket';

export function Arena() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const { session, status, progress, loadSession, pauseSession, resumeSession, endSession } = useSessionStore();
  const { connect, disconnect, isConnected } = useWebSocket();

  // Format time for display
  const formatTime = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    if (sessionId) {
      loadSession(sessionId).then(() => {
        // Start the session after loading
        startSession(sessionId);
      });
      connect(sessionId);
    }

    return () => {
      disconnect();
    };
  }, [sessionId]);

  const startSession = async (id: string) => {
    try {
      const response = await fetch(`/api/sessions/${id}/start`, { method: 'POST' });
      if (!response.ok) {
        console.error('Failed to start session');
      }
    } catch (error) {
      console.error('Error starting session:', error);
    }
  };

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-accent-blue border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-text-secondary">Loading session...</p>
        </div>
      </div>
    );
  }

  const handlePauseResume = () => {
    if (status === 'paused') {
      resumeSession();
    } else {
      pauseSession();
    }
  };

  const handleEnd = () => {
    if (window.confirm('Are you sure you want to end this session?')) {
      endSession();
    }
  };

  const handleDownloadTranscript = useCallback(() => {
    if (!session) return;

    const formatTimestamp = (iso: string) => {
      return new Date(iso).toLocaleString();
    };

    // Build markdown content
    let markdown = `# ${session.title}\n\n`;
    markdown += `**Mode:** ${session.mode}\n`;
    markdown += `**Created:** ${session.createdAt ? formatTimestamp(session.createdAt) : 'N/A'}\n`;
    if (session.startedAt) markdown += `**Started:** ${formatTimestamp(session.startedAt)}\n`;
    if (session.endedAt) markdown += `**Ended:** ${formatTimestamp(session.endedAt)}\n`;
    markdown += `\n---\n\n`;

    // Document info
    if (session.document) {
      markdown += `## Document\n`;
      markdown += `**Name:** ${session.document.name}\n`;
      markdown += `**Type:** ${session.document.fileType}\n\n`;
      markdown += `---\n\n`;
    }

    // Participants
    markdown += `## Participants\n\n`;
    markdown += `| Role | Name | LLM |\n`;
    markdown += `|------|------|-----|\n`;
    markdown += `| Moderator | ${session.moderator.persona.name} | ${session.moderator.llmProvider}/${session.moderator.llmModel} |\n`;
    session.participants.forEach(p => {
      markdown += `| Participant | ${p.persona.name} | ${p.llmProvider}/${p.llmModel} |\n`;
    });
    markdown += `\n---\n\n`;

    // Transcript
    markdown += `## Transcript\n\n`;
    if (session.messages.length === 0) {
      markdown += `*No messages yet*\n`;
    } else {
      session.messages.forEach(msg => {
        const time = msg.timestamp ? formatTimestamp(msg.timestamp) : '';
        markdown += `### ${msg.agentName}\n`;
        markdown += `*${time}* | ${msg.llmProvider}/${msg.llmModel}\n\n`;
        markdown += `${msg.content}\n\n`;
        markdown += `---\n\n`;
      });
    }

    // Summary if available
    if (session.summary) {
      markdown += `## Summary\n\n${session.summary}\n`;
    }

    // Create and trigger download
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safeTitle = session.title.replace(/[^a-z0-9]/gi, '_').substring(0, 50);
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    a.download = `${safeTitle}_${timestamp}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [session]);

  return (
    <div className="h-screen flex flex-col bg-bg-primary">
      {/* Header */}
      <Header
        title={session.title}
        mode={session.mode}
        status={status}
        onBack={() => navigate('/')}
        actions={
          <div className="flex items-center gap-3">
            {/* Progress Indicator */}
            {progress && (
              <div className="flex items-center gap-3 text-xs text-text-secondary">
                <div className="flex items-center gap-1.5">
                  <span className="text-text-muted">Turn:</span>
                  <span className="font-medium text-text-primary">
                    {progress.turnCount}/{progress.maxTurns}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-text-muted">Time:</span>
                  <span className="font-medium text-text-primary">
                    {formatTime(progress.elapsedMs)}/{formatTime(progress.maxTimeMs)}
                  </span>
                </div>
              </div>
            )}

            {/* Connection Status */}
            <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs ${
              isConnected ? 'bg-accent-green/20 text-accent-green' : 'bg-accent-red/20 text-accent-red'
            }`}>
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-accent-green' : 'bg-accent-red'}`} />
              {isConnected ? 'Connected' : 'Disconnected'}
            </div>

            {/* Status Badge */}
            {status === 'paused' && (
              <div className="px-2 py-1 rounded-full text-xs bg-accent-gold/20 text-accent-gold font-medium">
                PAUSED
              </div>
            )}
            {status === 'ended' && (
              <div className="px-2 py-1 rounded-full text-xs bg-accent-blue/20 text-accent-blue font-medium">
                ENDED
              </div>
            )}

            {/* Pause/Resume */}
            {status !== 'ended' && (
              <button
                onClick={handlePauseResume}
                className={`btn-ghost p-2 ${status === 'paused' ? 'text-accent-green hover:bg-accent-green/20' : ''}`}
                title={status === 'paused' ? 'Resume' : 'Pause'}
              >
                {status === 'paused' ? (
                  <Play className="w-4 h-4" />
                ) : (
                  <Pause className="w-4 h-4" />
                )}
              </button>
            )}

            {/* End Session */}
            {status !== 'ended' && (
              <button
                onClick={handleEnd}
                className="btn-ghost p-2 text-accent-red hover:bg-accent-red/20"
                title="End Session"
              >
                <Square className="w-4 h-4" />
              </button>
            )}

            {/* Download Transcript */}
            {session.messages.length > 0 && (
              <button
                onClick={handleDownloadTranscript}
                className="btn-secondary text-sm py-1.5 px-3 flex items-center gap-2"
                title="Download Transcript"
              >
                <Download className="w-4 h-4" />
                Download
              </button>
            )}
          </div>
        }
      />

      {/* Main Content */}
      <ThreeColumnLayout
        leftPanel={<DocumentPreview />}
        centerPanel={
          <div className="h-full flex flex-col">
            <ArenaView />
            <div className="flex-1 min-h-0">
              <ConversationStream />
            </div>
          </div>
        }
        rightPanel={null}
      />

      {/* User Controls */}
      <UserControls />
    </div>
  );
}
