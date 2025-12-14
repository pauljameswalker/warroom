import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';
import type { WSMessage } from '@warroom/shared';

// Track connections by session
const sessionConnections = new Map<string, Set<WebSocket>>();

export function setupWebSocket(server: Server): void {
  const wss = new WebSocketServer({
    server,
    path: '/ws',
  });

  wss.on('connection', (ws, req) => {
    const url = new URL(req.url || '', `http://${req.headers.host}`);
    const sessionId = url.searchParams.get('sessionId');

    if (!sessionId) {
      ws.close(1008, 'Session ID required');
      return;
    }

    // Add to session connections
    if (!sessionConnections.has(sessionId)) {
      sessionConnections.set(sessionId, new Set());
    }
    sessionConnections.get(sessionId)!.add(ws);

    console.log(`Client connected to session: ${sessionId}`);

    // Handle incoming messages
    ws.on('message', (data) => {
      try {
        const message: WSMessage = JSON.parse(data.toString());
        handleClientMessage(sessionId, ws, message);
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    });

    // Handle disconnect
    ws.on('close', () => {
      const connections = sessionConnections.get(sessionId);
      if (connections) {
        connections.delete(ws);
        if (connections.size === 0) {
          sessionConnections.delete(sessionId);
        }
      }
      console.log(`Client disconnected from session: ${sessionId}`);
    });

    // Handle errors
    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
    });

    // Send connection confirmation
    ws.send(JSON.stringify({
      type: 'connected',
      sessionId,
      timestamp: new Date().toISOString(),
    }));
  });

  // Heartbeat to keep connections alive
  const interval = setInterval(() => {
    wss.clients.forEach((ws) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.ping();
      }
    });
  }, 30000);

  wss.on('close', () => {
    clearInterval(interval);
  });
}

function handleClientMessage(sessionId: string, _ws: WebSocket, message: WSMessage): void {
  // Handle different message types from client
  switch (message.type) {
    case 'user_interjection':
      // Will be handled via REST API, but could also support WebSocket
      console.log('User interjection:', message.payload);
      break;

    default:
      console.log('Unknown message type:', message.type);
  }
}

export function broadcastToSession(sessionId: string, message: WSMessage): void {
  const connections = sessionConnections.get(sessionId);
  if (!connections) return;

  const data = JSON.stringify(message);

  connections.forEach((ws) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(data);
    }
  });
}

export function getSessionConnectionCount(sessionId: string): number {
  return sessionConnections.get(sessionId)?.size || 0;
}
