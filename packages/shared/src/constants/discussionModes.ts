import type { DiscussionMode } from '../types/session';

export interface DiscussionModeConfig {
  id: DiscussionMode;
  name: string;
  description: string;
  category: 'analysis' | 'debate' | 'creative' | 'strategic' | 'review' | 'simulation';
  moderatorBehavior: string;
  icon: string;
  participantInstructions: string;
  turnStrategy: 'round-robin' | 'moderator-selected' | 'free-form';
  suggestedParticipants?: number;
}

export const DISCUSSION_MODES: DiscussionModeConfig[] = [
  // ============================================================================
  // ANALYSIS MODES
  // ============================================================================
  {
    id: 'open-discussion',
    name: 'Open Discussion',
    description: 'Free-flowing analysis and observations about the document',
    category: 'analysis',
    moderatorBehavior: 'Facilitates balanced participation, ensures all voices are heard',
    icon: 'MessageCircle',
    participantInstructions: 'Share your observations, insights, and analysis freely. Build on others\' points.',
    turnStrategy: 'moderator-selected',
  },
  {
    id: 'gap-analysis',
    name: 'Gap Analysis',
    description: 'Systematically identify missing elements, risks, and ambiguities',
    category: 'analysis',
    moderatorBehavior: 'Works through document sections systematically, tracks identified gaps',
    icon: 'Search',
    participantInstructions: 'Focus on what\'s missing, unclear, or incomplete. Identify risks and ambiguities.',
    turnStrategy: 'round-robin',
  },
  {
    id: 'swot-analysis',
    name: 'SWOT Analysis',
    description: 'Analyze Strengths, Weaknesses, Opportunities, and Threats',
    category: 'analysis',
    moderatorBehavior: 'Guides discussion through each SWOT quadrant, ensures balanced coverage',
    icon: 'Grid',
    participantInstructions: 'Contribute to each SWOT category based on your expertise. Be specific and evidence-based.',
    turnStrategy: 'round-robin',
    suggestedParticipants: 4,
  },
  {
    id: 'root-cause',
    name: 'Root Cause Analysis',
    description: 'Dig deep to find underlying causes of issues using 5 Whys methodology',
    category: 'analysis',
    moderatorBehavior: 'Asks successive "why" questions, prevents surface-level answers',
    icon: 'GitBranch',
    participantInstructions: 'Keep asking why until you reach fundamental causes. Challenge surface-level explanations.',
    turnStrategy: 'moderator-selected',
  },
  {
    id: 'stakeholder-analysis',
    name: 'Stakeholder Analysis',
    description: 'Analyze impact on and perspectives of different stakeholders',
    category: 'analysis',
    moderatorBehavior: 'Ensures each stakeholder perspective is represented and considered',
    icon: 'Users',
    participantInstructions: 'Consider how different stakeholders will be affected. Represent their concerns and interests.',
    turnStrategy: 'round-robin',
  },
  {
    id: 'risk-assessment',
    name: 'Risk Assessment',
    description: 'Identify, evaluate, and prioritize risks with mitigation strategies',
    category: 'analysis',
    moderatorBehavior: 'Tracks risks by likelihood and impact, ensures mitigations are proposed',
    icon: 'AlertTriangle',
    participantInstructions: 'Identify risks, assess likelihood and impact, propose mitigations. Be thorough.',
    turnStrategy: 'round-robin',
  },
  {
    id: 'compliance-review',
    name: 'Compliance Review',
    description: 'Systematic review against regulatory and policy requirements',
    category: 'analysis',
    moderatorBehavior: 'Works through compliance checklist, documents findings',
    icon: 'ClipboardCheck',
    participantInstructions: 'Check document against relevant regulations, policies, and standards. Flag non-compliance.',
    turnStrategy: 'round-robin',
  },

  // ============================================================================
  // DEBATE MODES
  // ============================================================================
  {
    id: 'structured-debate',
    name: 'Structured Debate',
    description: 'Pro/Con positions assigned to agents for balanced argumentation',
    category: 'debate',
    moderatorBehavior: 'Enforces alternating arguments, ensures fair time allocation',
    icon: 'Scale',
    participantInstructions: 'Argue your assigned position with evidence from the document. Counter opposing arguments directly.',
    turnStrategy: 'round-robin',
    suggestedParticipants: 2,
  },
  {
    id: 'devils-advocate',
    name: "Devil's Advocate",
    description: 'One agent challenges while others defend the document',
    category: 'debate',
    moderatorBehavior: 'Prompts challenger to find weaknesses, allows defenders to respond',
    icon: 'Swords',
    participantInstructions: 'Challengers: Find every flaw, weakness, and risk. Defenders: Justify and explain.',
    turnStrategy: 'moderator-selected',
  },
  {
    id: 'red-team',
    name: 'Red Team Review',
    description: 'Adversarial review finding vulnerabilities and weaknesses',
    category: 'debate',
    moderatorBehavior: 'Aggressive challenging of assumptions, tracks vulnerabilities found',
    icon: 'Shield',
    participantInstructions: 'Attack the document from all angles. Find exploitable weaknesses. Be adversarial.',
    turnStrategy: 'free-form',
  },
  {
    id: 'blue-team',
    name: 'Blue Team Defense',
    description: 'Defend and strengthen the document against anticipated attacks',
    category: 'debate',
    moderatorBehavior: 'Anticipates attacks, guides defensive improvements',
    icon: 'ShieldCheck',
    participantInstructions: 'Anticipate how this could be attacked or criticized. Propose defenses and improvements.',
    turnStrategy: 'moderator-selected',
  },
  {
    id: 'point-counterpoint',
    name: 'Point-Counterpoint',
    description: 'Each point is immediately followed by a counterargument',
    category: 'debate',
    moderatorBehavior: 'Ensures every argument receives immediate counter',
    icon: 'ArrowLeftRight',
    participantInstructions: 'Make a clear point, then hear the counterpoint. Build your response on specific claims.',
    turnStrategy: 'round-robin',
    suggestedParticipants: 2,
  },

  // ============================================================================
  // CREATIVE MODES
  // ============================================================================
  {
    id: 'brainstorm',
    name: 'Brainstorming',
    description: 'Generate ideas freely without criticism - quantity over quality',
    category: 'creative',
    moderatorBehavior: 'Encourages wild ideas, prevents criticism, captures all suggestions',
    icon: 'Lightbulb',
    participantInstructions: 'Generate as many ideas as possible. No idea is too crazy. Build on others\' ideas. No criticism allowed.',
    turnStrategy: 'free-form',
  },
  {
    id: 'innovation-lab',
    name: 'Innovation Lab',
    description: 'Explore creative possibilities and unconventional solutions',
    category: 'creative',
    moderatorBehavior: 'Pushes boundaries, asks "what if" questions, encourages experimentation',
    icon: 'Sparkles',
    participantInstructions: 'Think outside the box. Propose unconventional approaches. Challenge the status quo.',
    turnStrategy: 'free-form',
  },
  {
    id: 'reverse-brainstorm',
    name: 'Reverse Brainstorming',
    description: 'Brainstorm ways to cause the problem, then reverse for solutions',
    category: 'creative',
    moderatorBehavior: 'First collects "how to fail" ideas, then guides reversal to solutions',
    icon: 'RotateCcw',
    participantInstructions: 'First: How could we make this fail? Then: Reverse each to find solutions.',
    turnStrategy: 'round-robin',
  },
  {
    id: 'six-hats',
    name: 'Six Thinking Hats',
    description: 'Structured thinking using de Bono\'s six perspectives',
    category: 'creative',
    moderatorBehavior: 'Assigns and rotates thinking hats: White (facts), Red (emotions), Black (caution), Yellow (optimism), Green (creativity), Blue (process)',
    icon: 'Palette',
    participantInstructions: 'Think only from your assigned hat perspective. White=facts, Red=feelings, Black=caution, Yellow=benefits, Green=creativity, Blue=process.',
    turnStrategy: 'round-robin',
    suggestedParticipants: 6,
  },
  {
    id: 'what-if',
    name: 'What-If Scenarios',
    description: 'Explore hypothetical scenarios and their implications',
    category: 'creative',
    moderatorBehavior: 'Poses "what if" scenarios, guides exploration of implications',
    icon: 'HelpCircle',
    participantInstructions: 'Explore hypothetical scenarios. What if assumptions change? What if constraints were different?',
    turnStrategy: 'moderator-selected',
  },

  // ============================================================================
  // STRATEGIC MODES
  // ============================================================================
  {
    id: 'socratic-dialogue',
    name: 'Socratic Dialogue',
    description: 'Question-driven exploration to deepen understanding',
    category: 'strategic',
    moderatorBehavior: 'Poses questions, agents respond and build on each other\'s insights',
    icon: 'MessageSquare',
    participantInstructions: 'Answer questions thoughtfully, ask follow-up questions, build understanding together.',
    turnStrategy: 'moderator-selected',
  },
  {
    id: 'scenario-planning',
    name: 'Scenario Planning',
    description: 'Develop and analyze multiple future scenarios',
    category: 'strategic',
    moderatorBehavior: 'Guides development of distinct scenarios, ensures implications are explored',
    icon: 'GitFork',
    participantInstructions: 'Develop plausible future scenarios. Consider best case, worst case, and likely case.',
    turnStrategy: 'round-robin',
  },
  {
    id: 'decision-matrix',
    name: 'Decision Matrix',
    description: 'Systematically evaluate options against weighted criteria',
    category: 'strategic',
    moderatorBehavior: 'Defines criteria, guides scoring, calculates weighted results',
    icon: 'Table',
    participantInstructions: 'Identify criteria, assign weights, score options objectively. Justify your scores.',
    turnStrategy: 'round-robin',
  },
  {
    id: 'premortem',
    name: 'Pre-Mortem Analysis',
    description: 'Imagine failure has occurred and work backwards to identify causes',
    category: 'strategic',
    moderatorBehavior: 'Sets "we failed" scenario, guides identification of failure paths',
    icon: 'Skull',
    participantInstructions: 'Assume this has failed spectacularly. What went wrong? Work backwards from failure.',
    turnStrategy: 'free-form',
  },
  {
    id: 'implementation-planning',
    name: 'Implementation Planning',
    description: 'Plan practical steps, resources, and timeline for execution',
    category: 'strategic',
    moderatorBehavior: 'Ensures concrete steps, owners, timelines, and dependencies are defined',
    icon: 'ListTodo',
    participantInstructions: 'Focus on practical implementation. Who does what, when, with what resources?',
    turnStrategy: 'round-robin',
  },
  {
    id: 'cost-benefit',
    name: 'Cost-Benefit Analysis',
    description: 'Systematically weigh costs against benefits',
    category: 'strategic',
    moderatorBehavior: 'Ensures all costs and benefits are identified and fairly valued',
    icon: 'TrendingUp',
    participantInstructions: 'Identify all costs (direct, indirect, opportunity) and benefits. Quantify where possible.',
    turnStrategy: 'round-robin',
  },

  // ============================================================================
  // REVIEW MODES
  // ============================================================================
  {
    id: 'peer-review',
    name: 'Peer Review',
    description: 'Constructive review by subject matter experts',
    category: 'review',
    moderatorBehavior: 'Ensures constructive feedback, tracks suggested improvements',
    icon: 'FileCheck',
    participantInstructions: 'Review from your area of expertise. Provide constructive feedback with specific suggestions.',
    turnStrategy: 'round-robin',
  },
  {
    id: 'post-mortem',
    name: 'Post-Mortem Review',
    description: 'Analyze what happened, what worked, what didn\'t, lessons learned',
    category: 'review',
    moderatorBehavior: 'Maintains blameless environment, focuses on learning',
    icon: 'Clock',
    participantInstructions: 'Focus on learning, not blame. What happened? Why? What would we do differently?',
    turnStrategy: 'round-robin',
  },
  {
    id: 'executive-review',
    name: 'Executive Review',
    description: 'High-level review focused on strategic implications and decisions',
    category: 'review',
    moderatorBehavior: 'Keeps discussion at strategic level, focuses on key decisions',
    icon: 'Briefcase',
    participantInstructions: 'Focus on strategic implications, key risks, and decisions needed. Stay high-level.',
    turnStrategy: 'moderator-selected',
  },
  {
    id: 'due-diligence',
    name: 'Due Diligence Review',
    description: 'Thorough examination for investment or acquisition decisions',
    category: 'review',
    moderatorBehavior: 'Ensures comprehensive coverage across all diligence areas',
    icon: 'Search',
    participantInstructions: 'Examine thoroughly from your area of expertise. Identify red flags and concerns.',
    turnStrategy: 'round-robin',
  },
  {
    id: 'pitch-review',
    name: 'Pitch/Proposal Review',
    description: 'Evaluate and strengthen a pitch or proposal',
    category: 'review',
    moderatorBehavior: 'Simulates audience perspective, identifies weak points',
    icon: 'Presentation',
    participantInstructions: 'Evaluate as if you\'re the target audience. What works? What doesn\'t convince you?',
    turnStrategy: 'round-robin',
  },
  {
    id: 'quality-review',
    name: 'Quality Assurance Review',
    description: 'Systematic check for quality, consistency, and standards',
    category: 'review',
    moderatorBehavior: 'Works through quality checklist, documents issues',
    icon: 'CheckCircle',
    participantInstructions: 'Check against quality standards. Is it complete? Consistent? Well-structured?',
    turnStrategy: 'round-robin',
  },

  // ============================================================================
  // SIMULATION MODES
  // ============================================================================
  {
    id: 'negotiation',
    name: 'Negotiation Simulation',
    description: 'Agents represent different stakeholder interests in negotiation',
    category: 'simulation',
    moderatorBehavior: 'Manages offers, counter-offers, and position statements',
    icon: 'Handshake',
    participantInstructions: 'Represent your stakeholder\'s interests. Make offers, counter-offers, and negotiate.',
    turnStrategy: 'free-form',
    suggestedParticipants: 2,
  },
  {
    id: 'crisis-simulation',
    name: 'Crisis Simulation',
    description: 'Simulate crisis response and decision-making under pressure',
    category: 'simulation',
    moderatorBehavior: 'Injects crisis events, maintains pressure, tracks decisions',
    icon: 'AlertOctagon',
    participantInstructions: 'Respond to crisis as it unfolds. Make quick decisions. Communicate clearly.',
    turnStrategy: 'free-form',
  },
  {
    id: 'customer-panel',
    name: 'Customer Panel Simulation',
    description: 'Agents roleplay as different customer segments',
    category: 'simulation',
    moderatorBehavior: 'Ensures diverse customer perspectives are represented',
    icon: 'UserCircle',
    participantInstructions: 'Roleplay as your assigned customer segment. React authentically to the document.',
    turnStrategy: 'round-robin',
  },
  {
    id: 'board-meeting',
    name: 'Board Meeting Simulation',
    description: 'Simulate board-level discussion and governance',
    category: 'simulation',
    moderatorBehavior: 'Runs meeting formally, ensures fiduciary perspective',
    icon: 'Building',
    participantInstructions: 'Think like a board member. Focus on governance, risk, fiduciary duty, and strategy.',
    turnStrategy: 'moderator-selected',
  },
  {
    id: 'regulatory-hearing',
    name: 'Regulatory Hearing Simulation',
    description: 'Simulate presenting to or being questioned by regulators',
    category: 'simulation',
    moderatorBehavior: 'Acts as regulatory body, asks challenging questions',
    icon: 'Landmark',
    participantInstructions: 'Prepare for regulatory scrutiny. Anticipate questions. Be precise and compliant.',
    turnStrategy: 'moderator-selected',
  },
  {
    id: 'investor-qa',
    name: 'Investor Q&A Simulation',
    description: 'Simulate investor questions and due diligence',
    category: 'simulation',
    moderatorBehavior: 'Poses investor questions, challenges assumptions',
    icon: 'DollarSign',
    participantInstructions: 'Prepare for tough investor questions. Be ready to defend projections and assumptions.',
    turnStrategy: 'moderator-selected',
  },
  {
    id: 'media-prep',
    name: 'Media Preparation',
    description: 'Prepare for press interviews and media scrutiny',
    category: 'simulation',
    moderatorBehavior: 'Asks tough journalist questions, finds controversies',
    icon: 'Mic',
    participantInstructions: 'Anticipate media questions. Practice responses. Stay on message under pressure.',
    turnStrategy: 'moderator-selected',
  },
];

// Group modes by category for UI
export const MODE_CATEGORIES = [
  { id: 'analysis', name: 'Analysis', description: 'Deep-dive examination and assessment' },
  { id: 'debate', name: 'Debate & Adversarial', description: 'Challenge and defend positions' },
  { id: 'creative', name: 'Creative & Ideation', description: 'Generate new ideas and possibilities' },
  { id: 'strategic', name: 'Strategic Planning', description: 'Plan and evaluate options' },
  { id: 'review', name: 'Review & Feedback', description: 'Evaluate and improve documents' },
  { id: 'simulation', name: 'Simulation & Roleplay', description: 'Simulate real-world scenarios' },
];

export const getDiscussionModeById = (id: DiscussionMode): DiscussionModeConfig | undefined => {
  return DISCUSSION_MODES.find((m) => m.id === id);
};

export const getDiscussionModesByCategory = (category: string): DiscussionModeConfig[] => {
  return DISCUSSION_MODES.filter((m) => m.category === category);
};
