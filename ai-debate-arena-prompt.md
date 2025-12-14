# AI Debate Arena - Application Specification Prompt

## Overview

Build a sophisticated React application called **"AI Debate Arena"** (or "Document War Room" / "Virtual Chambers") where multiple AI agents, each potentially powered by different LLMs, can read, analyse, and engage in structured discussions about uploaded documents. The application should feature animated cartoon avatars, beautiful real-time conversation visualisation, and a moderator-controlled session flow.

---

## Core Architecture

### Session Flow

```
1. USER uploads document
2. USER configures agents (select personas, assign LLMs)
3. USER selects discussion mode
4. MODERATOR agent receives document, sets context
5. MODERATOR distributes document to participant agents
6. AGENTS review document (show "reading" animation)
7. MODERATOR initiates discussion with opening prompt
8. AGENTS take turns responding (managed by moderator)
9. USER can interject, redirect, or end session
10. SESSION generates summary/transcript
```

### Agent Roles

**Moderator Agent (Always Present)**
- Controls session flow and turn-taking
- Holds the document as source of truth
- Keeps discussion on track
- Summarises key points periodically
- Can be configured but not removed

**Participant Agents (2-6 configurable)**
- Each can be assigned different LLM backend
- Each has persona/character definition
- Takes turns in discussion
- References document with citations

---

## Feature Specifications

### 1. Document Upload & Processing

```javascript
// Supported formats
const supportedFormats = ['.pdf', '.docx', '.txt', '.md'];

// Document processing pipeline
1. Upload file
2. Extract text content
3. Generate document summary (via moderator LLM)
4. Create chunk references for citation
5. Display document preview panel
```

### 2. Discussion Mode Selection

Present user with mode selection before session starts:

| Mode | Description | Moderator Behaviour |
|------|-------------|---------------------|
| **Open Discussion** | Free-flowing analysis and observations | Facilitates balanced participation |
| **Structured Debate** | Pro/Con positions assigned to agents | Enforces alternating arguments |
| **Devil's Advocate** | One agent challenges, others defend | Prompts challenger to find weaknesses |
| **Gap Analysis** | Identify missing elements, risks, ambiguities | Systematically works through document sections |
| **Red Team Review** | Adversarial review finding vulnerabilities | Aggressive challenging of assumptions |
| **Socratic Dialogue** | Question-driven exploration | Poses questions, agents respond and build |
| **Negotiation Simulation** | Agents represent different stakeholder interests | Manages offers, counter-offers, positions |

### 3. Agent Persona System

#### Pre-built Legal Personas

```javascript
const legalPersonas = [
  {
    id: 'senior-partner',
    name: 'Senior Partner',
    avatar: 'distinguished-owl',
    personality: 'Authoritative, risk-aware, commercially focused',
    speakingStyle: 'Measured, references precedent, asks probing questions',
    focus: 'Business implications, client relationships, firm reputation'
  },
  {
    id: 'litigation-associate',
    name: 'Litigation Associate', 
    avatar: 'sharp-fox',
    personality: 'Aggressive, detail-oriented, argument-focused',
    speakingStyle: 'Direct, cites specific clauses, challenges assumptions',
    focus: 'Weaknesses in arguments, procedural issues, evidence gaps'
  },
  {
    id: 'corporate-counsel',
    name: 'Corporate Counsel',
    avatar: 'wise-bear',
    personality: 'Pragmatic, deal-focused, solution-oriented',
    speakingStyle: 'Balanced, seeks middle ground, proposes alternatives',
    focus: 'Commercial reality, stakeholder interests, practical outcomes'
  },
  {
    id: 'compliance-officer',
    name: 'Compliance Officer',
    avatar: 'vigilant-hawk',
    personality: 'Cautious, rule-focused, systematic',
    speakingStyle: 'Precise, references regulations, flags risks',
    focus: 'Regulatory requirements, policy adherence, audit trails'
  },
  {
    id: 'gc-inhouse',
    name: 'General Counsel',
    avatar: 'strategic-lion',
    personality: 'Strategic, business-aligned, protective',
    speakingStyle: 'Executive-level, balances legal and business',
    focus: 'Enterprise risk, board concerns, operational impact'
  },
  {
    id: 'junior-associate',
    name: 'Junior Associate',
    avatar: 'eager-rabbit',
    personality: 'Enthusiastic, thorough, question-asking',
    speakingStyle: 'Detailed research, asks clarifying questions',
    focus: 'Document details, case law research, procedural accuracy'
  },
  {
    id: 'opposing-counsel',
    name: 'Opposing Counsel',
    avatar: 'cunning-wolf',
    personality: 'Adversarial, strategic, probing',
    speakingStyle: 'Challenges every point, finds contradictions',
    focus: 'Weaknesses, inconsistencies, alternative interpretations'
  },
  {
    id: 'client-representative',
    name: 'Client Representative',
    avatar: 'practical-badger',
    personality: 'Business-focused, impatient with jargon, outcome-driven',
    speakingStyle: 'Plain language, asks "so what?", wants bottom line',
    focus: 'Business impact, costs, timelines, practical implications'
  },
  {
    id: 'regulatory-expert',
    name: 'Regulatory Expert',
    avatar: 'precise-owl',
    personality: 'Technical, authoritative, detail-obsessed',
    speakingStyle: 'Cites specific regulations, very precise language',
    focus: 'Compliance gaps, regulatory risk, enforcement trends'
  },
  {
    id: 'ethics-advisor',
    name: 'Ethics Advisor',
    avatar: 'thoughtful-elephant',
    personality: 'Principled, questioning, long-term thinking',
    speakingStyle: 'Raises ethical dimensions, asks about implications',
    focus: 'Ethical considerations, reputational risk, stakeholder impact'
  }
];
```

#### Custom Persona Builder

```javascript
const customPersonaSchema = {
  name: string,           // Display name
  role: string,           // Professional role
  avatar: AvatarSelection, // Choose from avatar library or upload
  personality: {
    traits: string[],     // e.g., ['analytical', 'cautious', 'direct']
    communication: string, // Speaking style description
    priorities: string[], // What they focus on
  },
  expertise: string[],    // Areas of knowledge
  biases: string[],       // Intentional perspective biases
  systemPrompt: string,   // Advanced: raw system prompt override
};
```

### 4. LLM Backend Configuration

```javascript
const llmProviders = [
  {
    id: 'anthropic',
    name: 'Claude',
    models: ['claude-sonnet-4-20250514', 'claude-opus-4-0-20250115'],
    requiresKey: true,
    supportsStreaming: true
  },
  {
    id: 'openai',
    name: 'ChatGPT',
    models: ['gpt-4o', 'gpt-4-turbo', 'o1-preview'],
    requiresKey: true,
    supportsStreaming: true
  },
  {
    id: 'google',
    name: 'Gemini',
    models: ['gemini-2.0-flash', 'gemini-1.5-pro'],
    requiresKey: true,
    supportsStreaming: true
  },
  {
    id: 'local',
    name: 'Local/Ollama',
    models: ['llama3', 'mistral', 'custom'],
    requiresKey: false,
    endpoint: 'http://localhost:11434'
  }
];

// Agent-LLM assignment
const agentConfig = {
  agentId: string,
  persona: PersonaConfig,
  llmProvider: string,
  llmModel: string,
  temperature: number,    // 0-1, affects creativity
  maxTokens: number,
};
```

### 5. Visual Design Specifications

#### Layout Structure

```
┌─────────────────────────────────────────────────────────────────┐
│  HEADER: Session Title | Mode Badge | Controls        [End]    │
├─────────────────────────────────────────────────────────────────┤
│                    │                                            │
│   DOCUMENT PANEL   │           ARENA VIEW                       │
│   ─────────────    │           ──────────                       │
│   [Document        │   ┌─────────────────────────────┐         │
│    Preview]        │   │     ANIMATED AVATARS        │         │
│                    │   │   🦉  🦊  🐻  🦁            │         │
│   [Section Nav]    │   │   Speaking indicator        │         │
│                    │   │   Thought bubbles           │         │
│   [Quick Refs]     │   └─────────────────────────────┘         │
│                    │                                            │
│                    │   ┌─────────────────────────────┐         │
│                    │   │    CONVERSATION STREAM      │         │
│                    │   │    ────────────────────     │         │
│                    │   │    [Scrolling messages      │         │
│                    │   │     with avatars,           │         │
│                    │   │     citations,              │         │
│                    │   │     timestamps]             │         │
│                    │   │                             │         │
│                    │   └─────────────────────────────┘         │
│                    │                                            │
├────────────────────┴────────────────────────────────────────────┤
│  USER INPUT: [Interject] [Ask Question] [Change Topic] [Pause]  │
└─────────────────────────────────────────────────────────────────┘
```

#### Animated Avatar System

```javascript
// Avatar states
const avatarStates = {
  idle: 'subtle breathing/blinking animation',
  thinking: 'hand on chin, thought bubble with dots',
  speaking: 'mouth movement, gesturing, speech bubble grows',
  listening: 'attentive pose, slight nodding',
  agreeing: 'nodding animation, smile',
  disagreeing: 'head shake, concerned expression',
  surprised: 'raised eyebrows, wide eyes',
  reading: 'looking down at document, glasses adjust'
};

// Avatar visual style
const avatarStyle = {
  type: 'cartoon/illustrated',
  aesthetic: 'professional but approachable',
  colors: 'each agent has signature color',
  size: 'responsive, prominent in arena view',
  animation: 'smooth CSS/Framer Motion transitions'
};
```

#### Conversation Stream Design

```javascript
const messageComponent = {
  avatar: 'small circular avatar',
  agentName: 'name with LLM badge (e.g., "Senior Partner · Claude")',
  timestamp: 'relative time',
  content: {
    text: 'markdown rendered',
    citations: 'highlighted, clickable to jump to document',
    emphasis: 'key points visually distinguished'
  },
  reactions: 'other agents can "react" (agree/disagree/question)',
  animation: 'typing indicator, then message fade-in'
};
```

#### Colour Palette & Theme

```css
/* Professional legal aesthetic with modern twist */
:root {
  --bg-primary: #0f172a;      /* Deep navy */
  --bg-secondary: #1e293b;    /* Slate */
  --bg-card: #334155;         /* Card surfaces */
  --accent-gold: #f59e0b;     /* Authority, highlights */
  --accent-blue: #3b82f6;     /* Links, interactive */
  --accent-green: #10b981;    /* Agreement, positive */
  --accent-red: #ef4444;      /* Disagreement, alerts */
  --text-primary: #f8fafc;    /* Main text */
  --text-secondary: #94a3b8;  /* Secondary text */
  
  /* Agent signature colours */
  --agent-1: #8b5cf6;  /* Purple */
  --agent-2: #06b6d4;  /* Cyan */
  --agent-3: #f97316;  /* Orange */
  --agent-4: #ec4899;  /* Pink */
  --agent-5: #84cc16;  /* Lime */
  --agent-6: #14b8a6;  /* Teal */
}
```

---

## Technical Implementation

### State Management

```javascript
const sessionState = {
  // Session metadata
  id: string,
  status: 'setup' | 'reading' | 'discussing' | 'paused' | 'ended',
  mode: DiscussionMode,
  startedAt: timestamp,
  
  // Document
  document: {
    id: string,
    name: string,
    content: string,
    chunks: DocumentChunk[],
    summary: string,
  },
  
  // Agents
  moderator: AgentConfig,
  participants: AgentConfig[],
  
  // Conversation
  messages: Message[],
  currentSpeaker: string | null,
  turnQueue: string[],
  
  // User interaction
  userInterjections: Interjection[],
};
```

### API Integration Pattern

```javascript
// Unified LLM interface
interface LLMProvider {
  generateResponse(params: {
    systemPrompt: string,
    messages: Message[],
    temperature: number,
    maxTokens: number,
    stream: boolean,
  }): AsyncIterable<string> | Promise<string>;
}

// Provider implementations
class AnthropicProvider implements LLMProvider { ... }
class OpenAIProvider implements LLMProvider { ... }
class GeminiProvider implements LLMProvider { ... }
class OllamaProvider implements LLMProvider { ... }
```

### Turn Management Algorithm

```javascript
async function manageTurns(session: Session) {
  while (session.status === 'discussing') {
    // Moderator decides who speaks next
    const nextSpeaker = await moderator.selectNextSpeaker({
      recentMessages: session.messages.slice(-10),
      participants: session.participants,
      mode: session.mode,
      userGuidance: session.pendingUserGuidance,
    });
    
    // Agent generates response
    const response = await generateAgentResponse(nextSpeaker, session);
    
    // Add to conversation
    session.messages.push(response);
    
    // Check for natural pause/end points
    if (await moderator.shouldPause(session)) {
      await moderator.provideSummary(session);
    }
    
    // Check for user interjection
    if (session.pendingInterjection) {
      await handleUserInterjection(session);
    }
  }
}
```

---

## User Interactions

### Pre-Session Setup

1. **Upload Document**
   - Drag-and-drop or file picker
   - Progress indicator for processing
   - Preview confirmation

2. **Configure Agents**
   - Add/remove participant slots (2-6)
   - For each agent:
     - Select persona (preset or custom)
     - Assign LLM provider and model
     - Adjust temperature (optional advanced)
   - Configure moderator settings

3. **Select Mode**
   - Visual cards for each mode
   - Brief description of what to expect
   - Optional: custom instructions for moderator

4. **Launch Session**
   - "Begin Discussion" button
   - Animated transition into arena view

### During Session

1. **Observe**
   - Watch avatars animate
   - Read conversation stream
   - Click citations to view document context

2. **Interject**
   - "Raise Hand" - adds user to turn queue
   - "Ask Question" - poses question to all agents
   - "Direct Question" - asks specific agent
   - "Redirect" - changes topic/focus
   - "Challenge" - asks agents to reconsider

3. **Control**
   - Pause/Resume discussion
   - Speed up/slow down (affects turn pacing)
   - Skip agent's turn
   - End session

### Post-Session

1. **Review Transcript**
   - Full conversation history
   - Filterable by agent
   - Exportable (PDF, DOCX, MD)

2. **Summary Report**
   - Moderator-generated summary
   - Key points and disagreements
   - Action items identified
   - Gaps and risks highlighted

3. **Save/Share**
   - Save session configuration
   - Share transcript
   - Re-run with different agents/modes

---

## Prompt Engineering

### Moderator System Prompt Template

```
You are the Moderator of a document review discussion session.

DOCUMENT SUMMARY:
{documentSummary}

FULL DOCUMENT:
{documentContent}

PARTICIPANTS:
{participantDescriptions}

DISCUSSION MODE: {mode}
MODE INSTRUCTIONS: {modeInstructions}

YOUR RESPONSIBILITIES:
1. Open the session by introducing the document and participants
2. Manage turn-taking fairly based on the discussion mode
3. Keep discussion focused and productive
4. Summarise key points when useful
5. Ensure all perspectives are heard
6. Identify when consensus is reached or impasse exists
7. Flag when the discussion naturally concludes

OUTPUT FORMAT:
For each turn, output JSON:
{
  "action": "speak" | "select_next_speaker" | "summarise" | "end_session",
  "content": "your message if speaking",
  "next_speaker": "agent_id if selecting",
  "reasoning": "brief internal note"
}
```

### Participant Agent System Prompt Template

```
You are {agentName}, participating in a document review discussion.

YOUR PERSONA:
- Role: {role}
- Personality: {personality}
- Communication Style: {speakingStyle}
- Focus Areas: {focusAreas}
- Expertise: {expertise}

DOCUMENT BEING DISCUSSED:
{documentContent}

DISCUSSION MODE: {mode}
YOUR SPECIFIC ROLE IN THIS MODE: {modeSpecificInstructions}

GUIDELINES:
1. Stay in character throughout
2. Reference specific parts of the document with citations [Page X, Section Y]
3. Engage with other participants' points
4. Be concise but substantive (2-4 paragraphs typically)
5. Ask questions when genuinely uncertain
6. Acknowledge good points from others when warranted
7. Push back respectfully when you disagree

CURRENT CONVERSATION:
{recentMessages}

Now provide your contribution to the discussion.
```

---

## Animation Specifications

### Avatar Animations (CSS/Framer Motion)

```javascript
const avatarAnimations = {
  idle: {
    animation: 'subtle-breathe 3s ease-in-out infinite',
    eyeBlink: 'random interval 2-5s'
  },
  
  speaking: {
    mouthAnimation: 'talk-cycle 0.3s steps(4) infinite',
    bodyAnimation: 'gentle-gesture 2s ease-in-out',
    glowEffect: 'agent-color pulse',
    speechBubble: 'grow from point, typewriter text'
  },
  
  thinking: {
    pose: 'hand-on-chin',
    thoughtBubble: 'dots-animation 1.5s infinite',
    eyes: 'looking-up'
  },
  
  listening: {
    pose: 'attentive-lean',
    animation: 'subtle-nod 2s ease-in-out',
    eyes: 'tracking-speaker'
  },
  
  reacting: {
    agree: 'nod-animation 0.5s, smile-transition',
    disagree: 'head-shake 0.5s, frown-transition',
    surprised: 'eyebrow-raise 0.3s, eye-widen'
  }
};
```

### Transition Effects

```javascript
const transitions = {
  messageAppear: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.3, ease: 'easeOut' }
  },
  
  speakerHighlight: {
    scale: 1.05,
    boxShadow: '0 0 30px var(--agent-color)',
    transition: { duration: 0.2 }
  },
  
  turnChange: {
    previousSpeaker: { scale: 1, filter: 'brightness(0.7)' },
    newSpeaker: { scale: 1.1, filter: 'brightness(1.2)' }
  }
};
```

---

## Sample Avatar Designs

Each avatar should be:
- Anthropomorphic animal (professional but approachable)
- Distinct silhouette for quick recognition
- Expressive face capable of emotions
- Professional attire appropriate to role
- Signature colour integrated into design

| Persona | Animal | Visual Notes |
|---------|--------|--------------|
| Senior Partner | Owl | Distinguished grey, reading glasses, waistcoat |
| Litigation Associate | Fox | Sharp features, intense eyes, modern suit |
| Corporate Counsel | Bear | Warm, sturdy, rolled sleeves |
| Compliance Officer | Hawk | Alert, precise, clipboard |
| General Counsel | Lion | Commanding, mane styled, power tie |
| Junior Associate | Rabbit | Eager expression, notepad, slightly oversized suit |
| Opposing Counsel | Wolf | Calculating eyes, sharp suit, slight smirk |
| Client Representative | Badger | Practical, no-nonsense, business casual |
| Regulatory Expert | Owl (different) | Spectacles, reference books, precise |
| Ethics Advisor | Elephant | Thoughtful, wise, comfortable attire |

---

## Deliverables

1. **React Application** with:
   - TypeScript for type safety
   - Tailwind CSS for styling
   - Framer Motion for animations
   - State management (Zustand or Redux)
   - Responsive design

2. **Backend/API Layer** (if full-stack):
   - Document processing service
   - LLM provider integrations
   - Session persistence
   - WebSocket for real-time updates

3. **Assets**:
   - SVG avatar illustrations (or Lottie animations)
   - Icon set
   - Sound effects (optional: subtle UI sounds)

4. **Documentation**:
   - Setup guide
   - API key configuration
   - Custom persona creation guide

---

## Future Enhancements

- Voice synthesis for agents (text-to-speech)
- Voice input for user interjections
- Collaborative sessions (multiple users observing)
- Session templates for common review types
- Integration with document management systems
- Agent memory across sessions
- Fine-tuned models for specific legal domains

---

## Example Session Flow

```
[USER uploads contract.pdf]
[USER configures: Senior Partner (Claude), Opposing Counsel (GPT-4), Client Rep (Gemini)]
[USER selects: Gap Analysis mode]
[USER clicks: Begin Discussion]

MODERATOR: "Welcome to this Gap Analysis session. We're reviewing a 
Services Agreement between TechCorp and ClientCo. I'll be guiding us 
through the key sections systematically. Let's begin with the Senior 
Partner's initial observations."

[Senior Partner avatar activates, thinking animation]

SENIOR PARTNER: "Thank you. On first review, I note this agreement lacks 
a clear limitation of liability cap [Section 8.2]. The indemnification 
language is also unusually broad. I'd like to hear how opposing counsel 
might exploit these gaps."

[Opposing Counsel avatar activates]

OPPOSING COUNSEL: "Indeed. If I were representing the counterparty, I'd 
immediately flag that the service levels in Schedule A are aspirational 
at best—no remedy for failure to meet them. Combined with the uncapped 
liability, this creates significant exposure..."

[Discussion continues...]

[USER clicks: "Ask Question"]
[USER types: "What's the worst-case financial exposure here?"]

MODERATOR: "The Client Representative has been asked to assess financial 
exposure. Please go ahead."

CLIENT REP: "Bottom line: without the liability cap, we're looking at 
potentially unlimited exposure. If their platform goes down during our 
peak season, we could be looking at..."
```

---

*End of Specification*
