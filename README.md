# AI Debate Arena

A sophisticated multi-agent document discussion platform where AI agents with unique personas engage in structured debates, analysis sessions, and discussions about uploaded documents.

## Features

- **Multi-LLM Support**: Mix Claude, GPT-4, Gemini, and local Ollama models in one session
- **10 Pre-built Legal Personas**: From Senior Partners to Junior Associates
- **7 Discussion Modes**: Open Discussion, Structured Debate, Devil's Advocate, Gap Analysis, Red Team Review, Socratic Dialogue, Negotiation
- **Animated Avatars**: Real-time animated cartoon avatars with multiple states
- **Document Processing**: Upload PDF, DOCX, TXT, or MD files
- **Real-time Streaming**: Live WebSocket updates with typing indicators
- **User Interjections**: Raise hand, ask questions, redirect discussions
- **Session Export**: Export transcripts to Markdown, PDF, or DOCX

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Zustand
- **Backend**: Node.js, Express, WebSocket (ws)
- **LLM Integrations**: Anthropic, OpenAI, Google AI, Ollama

## Getting Started

### Prerequisites

- Node.js 18+
- npm or pnpm
- API keys for at least one LLM provider (or Ollama installed locally)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/warroom.git
cd warroom
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example apps/server/.env
```

4. Add your API keys to `apps/server/.env`:
```env
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...
GOOGLE_AI_API_KEY=...
```

5. Start the development servers:
```bash
npm run dev
```

6. Open http://localhost:5173 in your browser

## Project Structure

```
warroom/
├── apps/
│   ├── client/          # React frontend
│   │   ├── src/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── pages/
│   │   │   ├── services/
│   │   │   └── store/
│   │   └── ...
│   └── server/          # Express backend
│       └── src/
│           ├── routes/
│           ├── services/
│           └── websocket/
└── packages/
    └── shared/          # Shared types and constants
```

## Usage

1. **Upload Document**: Drag and drop or click to upload a PDF, DOCX, TXT, or MD file
2. **Configure Agents**: Select 2-6 AI agents, assign personas and LLM backends
3. **Select Mode**: Choose from 7 discussion modes
4. **Launch Session**: Start the discussion and watch the AI agents debate
5. **Interject**: Use controls to ask questions, redirect, or challenge the discussion
6. **Export**: Download the transcript when finished

## Discussion Modes

| Mode | Description |
|------|-------------|
| Open Discussion | Free-flowing analysis and observations |
| Structured Debate | Pro/Con positions assigned to agents |
| Devil's Advocate | One agent challenges, others defend |
| Gap Analysis | Identify missing elements and risks |
| Red Team Review | Adversarial vulnerability assessment |
| Socratic Dialogue | Question-driven exploration |
| Negotiation | Stakeholder interest simulation |

## Personas

- Senior Partner (🦉) - Risk-aware, commercially focused
- Litigation Associate (🦊) - Aggressive, detail-oriented
- Corporate Counsel (🐻) - Pragmatic, solution-oriented
- Compliance Officer (🦅) - Cautious, rule-focused
- General Counsel (🦁) - Strategic, business-aligned
- Junior Associate (🐰) - Enthusiastic, thorough
- Opposing Counsel (🐺) - Adversarial, strategic
- Client Representative (🦡) - Business-focused, outcome-driven
- Regulatory Expert (🦉) - Technical, authoritative
- Ethics Advisor (🐘) - Principled, long-term thinking

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | Server port (default: 3001) | No |
| `ANTHROPIC_API_KEY` | Anthropic Claude API key | For Claude |
| `OPENAI_API_KEY` | OpenAI API key | For GPT-4 |
| `GOOGLE_AI_API_KEY` | Google AI API key | For Gemini |
| `OLLAMA_BASE_URL` | Ollama endpoint (default: http://localhost:11434) | For Ollama |

## Development

```bash
# Run both client and server
npm run dev

# Run only client
npm run dev:client

# Run only server
npm run dev:server

# Build for production
npm run build
```

## License

MIT
