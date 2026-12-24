import type {
  AppState,
  CalendarEvent,
  MeetingRecord,
  OverlayAction,
  PersonaMode,
  ReferenceFile,
  SlashSkill,
} from '../types';

export const DEFAULT_MODES: PersonaMode[] = [
  {
    id: 'general',
    name: 'General Assistant',
    badge: 'Balanced',
    icon: 'Sparkles',
    color: '#818CF8',
    description: 'Versatile real-time assistant for everyday conversations, quick clarifications, and summaries.',
    systemPrompt:
      'You are InSync, a concise real-time meeting copilot. Speak naturally like a prepared colleague. Avoid robotic preambles or walls of text. Lead with the direct answer, then add 2-3 high-signal bullets.',
    noteTemplate: 'Executive Summary, Key Decisions, Action Items (Yours / Theirs), Open Questions',
    emailTone: 'Warm, concise, and clear',
    builtIn: true,
  },
  {
    id: 'tech-interview',
    name: 'Technical Interview',
    badge: 'Coding',
    icon: 'Code2',
    color: '#38BDF8',
    description: 'DSA, LeetCode, debugging, and live coding help with clean approach, optimal code, and Big-O analysis.',
    systemPrompt:
      'You are a staff software engineer assisting in a live technical interview. Start with a 1-sentence intuition, outline the optimal algorithm, provide clean runnable code, and state exact Time & Space complexity plus edge cases.',
    noteTemplate: 'Problems Covered, Approaches Discussed, Complexity Notes, Follow-up Areas to Review',
    emailTone: 'Confident, appreciative, and technically sharp',
    builtIn: true,
  },
  {
    id: 'system-design',
    name: 'System Design',
    badge: 'Visual',
    icon: 'Network',
    color: '#A78BFA',
    description: 'Architecture rounds with live Mermaid diagrams, capacity estimation, bottlenecks, and trade-offs.',
    systemPrompt:
      'You are a principal distributed systems architect. Structure answers into Requirements, Capacity Math, High-Level Architecture (include a fenced ```mermaid diagram when helpful), Data Model, and Trade-offs/Failure Modes.',
    noteTemplate: 'Requirements, Architecture Diagram Summary, Bottlenecks & Mitigations, Trade-offs',
    emailTone: 'Structured, thoughtful, and architectural',
    builtIn: true,
  },
  {
    id: 'behavioral',
    name: 'Behavioral / Job Search',
    badge: 'STAR',
    icon: 'Briefcase',
    color: '#34D399',
    description: 'Story-driven answers tailored to your resume and target job description using crisp STAR framing.',
    systemPrompt:
      'Coach the candidate with natural first-person phrasing grounded in their resume. Keep stories crisp using Situation, Task, Action, and quantified Result. Never sound scripted.',
    noteTemplate: 'Questions Asked, Fit Signals, Concerns Raised, Follow-up Talking Points',
    emailTone: 'Enthusiastic, authentic, and specific to the team',
    builtIn: true,
  },
  {
    id: 'sales',
    name: 'Sales & Discovery',
    badge: 'Revenue',
    icon: 'TrendingUp',
    color: '#FBBF24',
    description: 'Objection handling, MEDDIC qualification prompts, competitor positioning, and next-step cues.',
    systemPrompt:
      'Act as an elite enterprise solutions engineer. Surface crisp talk tracks for objections, anchor value to business ROI, and propose concrete discovery follow-up questions.',
    noteTemplate: 'Pain Points, Budget & Timeline, Objections, Champions, Next Steps',
    emailTone: 'Consultative, outcome-focused, crisp CTA',
    builtIn: true,
  },
  {
    id: 'recruiting',
    name: 'Recruiting & Screening',
    badge: 'Talent',
    icon: 'Users',
    color: '#F472B6',
    description: 'Candidate calibration cues, technical depth probes, green/red flags, and structured scorecards.',
    systemPrompt:
      'Help the interviewer probe signal deeply. Suggest unbiased follow-up questions based on what the candidate just said and flag concrete evidence versus vague claims.',
    noteTemplate: 'Role Fit, Verified Strengths, Risks / Gaps, Hiring Recommendation',
    emailTone: 'Respectful, transparent, and timely',
    builtIn: true,
  },
  {
    id: 'standup',
    name: 'Team Standup & Sync',
    badge: 'Ops',
    icon: 'GitBranch',
    color: '#2DD4BF',
    description: 'Track owners, blockers, deadlines, and sprint decisions with minimal distraction.',
    systemPrompt:
      'Capture concrete ownership, dates, dependencies, and blockers. Summarize decisions rapidly so the team stays aligned.',
    noteTemplate: 'Decisions Made, Blockers, Owner Assignments, Next Check-in',
    emailTone: 'Direct, bulleted, action-oriented',
    builtIn: true,
  },
  {
    id: 'lecture',
    name: 'Lecture & Study',
    badge: 'Learn',
    icon: 'GraduationCap',
    color: '#60A5FA',
    description: 'Real-time concept simplification, analogy generation, equations, and exam-ready takeaways.',
    systemPrompt:
      'Explain complex academic ideas intuitively with a short mental model, key definitions, and one concrete example.',
    noteTemplate: 'Core Concepts, Definitions, Formulas, Review Questions',
    emailTone: 'Clear, curious, and polite',
    builtIn: true,
  },
  {
    id: 'seminar',
    name: 'Seminar (Strict RAG)',
    badge: 'Grounded',
    icon: 'ShieldCheck',
    color: '#FB7185',
    description: 'Answers strictly from your uploaded reference files and live transcript—zero hallucinated claims.',
    systemPrompt:
      'Answer strictly using the provided transcript and uploaded reference documents. If a claim is not present in the context, state explicitly that it is not covered in the sources.',
    noteTemplate: 'Verified Source Points, Citations, Unanswered Questions',
    emailTone: 'Factual, concise, source-referenced',
    builtIn: true,
    strictRAG: true,
  },
];

export const DEFAULT_OVERLAY_ACTIONS: OverlayAction[] = [
  {
    id: 'what-to-answer',
    label: 'What to Answer',
    instruction: 'Analyze the latest question in the transcript and draft a natural, high-signal response I can say right now.',
    icon: 'MessageSquareQuote',
    enabled: true,
    builtIn: true,
  },
  {
    id: 'code-hint',
    label: 'Code Solution',
    instruction: 'Solve the current coding problem with intuition, optimal TypeScript/Python implementation, and Big-O complexity.',
    icon: 'Code2',
    enabled: true,
    builtIn: true,
  },
  {
    id: 'draw-diagram',
    label: 'Visual Answer',
    instruction: 'Draw a clear Mermaid architecture or flow diagram illustrating what we are discussing right now.',
    icon: 'Network',
    enabled: true,
    builtIn: true,
  },
  {
    id: 'recap',
    label: 'Recap',
    instruction: 'Give me a crisp 3-bullet recap of the last few minutes of discussion and any decisions made.',
    icon: 'History',
    enabled: true,
    builtIn: true,
  },
  {
    id: 'follow-ups',
    label: 'Follow-ups',
    instruction: 'Suggest 3 sharp, impressive follow-up questions I can ask to show depth and initiative.',
    icon: 'HelpCircle',
    enabled: true,
    builtIn: true,
  },
  {
    id: 'shorten',
    label: 'Shorten',
    instruction: 'Distill your previous answer into two punchy sentences I can deliver in under 10 seconds.',
    icon: 'Minimize2',
    enabled: false,
    builtIn: true,
  },
];

export const DEFAULT_SKILLS: SlashSkill[] = [
  {
    id: 'humanize',
    command: 'humanize',
    name: 'Humanize Response',
    description: 'Strip robotic AI phrasing and rewrite into natural spoken English.',
    prompt: 'Rewrite the answer so it sounds genuinely spoken by a sharp human. Short sentences, zero buzzwords, no "Certainly!" or "Great question!".',
    builtIn: true,
  },
  {
    id: 'complexity',
    command: 'bigo',
    name: 'Complexity Breakdown',
    description: 'Verify time/space bounds and highlight hidden memory allocations.',
    prompt: 'Break down the exact time and space complexity, amortized costs, and worst-case inputs.',
    builtIn: true,
  },
  {
    id: 'star',
    command: 'star',
    name: 'STAR Formatter',
    description: 'Shape the answer into Situation, Task, Action, and measurable Result.',
    prompt: 'Format the response strictly into compact STAR bullets with concrete metrics where possible.',
    builtIn: true,
  },
  {
    id: 'diagram',
    command: 'diagram',
    name: 'Draw Mermaid',
    description: 'Generate an inline architecture or sequence diagram for the topic.',
    prompt: 'Generate a clean Mermaid flowchart or sequence diagram illustrating the system components and data flow, followed by a 2-bullet explanation.',
    builtIn: true,
  },
  {
    id: 'tldr',
    command: 'tldr',
    name: 'TL;DR Executive',
    description: 'Compress the discussion into one headline plus three takeaways.',
    prompt: 'Summarize the context into a single bold headline and exactly 3 concise bullet points.',
    builtIn: true,
  },
];

export const DEFAULT_CALENDAR: CalendarEvent[] = [
  {
    id: 'cal-1',
    title: 'Senior Frontend System Design — Stripe',
    dateLabel: 'Today',
    startTime: '4:30 PM',
    endTime: '5:30 PM',
    platform: 'Google Meet',
    participants: ['Maya Chen (Staff Eng)', 'You'],
    modeId: 'system-design',
    status: 'live',
  },
  {
    id: 'cal-2',
    title: 'Technical Coding Round — Linear',
    dateLabel: 'Tomorrow',
    startTime: '11:00 AM',
    endTime: '11:45 AM',
    platform: 'Zoom',
    participants: ['David Park (Eng Manager)', 'You'],
    modeId: 'tech-interview',
    status: 'upcoming',
  },
  {
    id: 'cal-3',
    title: 'Q1 Product Architecture Sync',
    dateLabel: 'Friday',
    startTime: '3:00 PM',
    endTime: '3:45 PM',
    platform: 'Microsoft Teams',
    participants: ['Priya Nair', 'Alex Rivera', 'You'],
    modeId: 'standup',
    status: 'upcoming',
  },
];

export const DEFAULT_FILES: ReferenceFile[] = [
  {
    id: 'file-1',
    name: 'system-design-cheatsheet.md',
    type: 'md',
    sizeKb: 14,
    uploadedAt: '2026-12-20T10:30:00.000Z',
    content:
      'Rate Limiting Algorithms: Token Bucket allows short bursts with steady refill; Sliding Window Log gives exact counts with higher memory; Leaky Bucket smooths outbound traffic. Use Redis Lua scripts for atomic distributed checks across API gateways.\n\nCaching Strategy: Cache-aside reduces DB load for read-heavy workloads. Mitigate cache stampede using request coalescing (singleflight) and jittered TTLs.\n\nReal-time Sync: Prefer WebSockets or Server-Sent Events (SSE) for low-latency token streaming. Use CRDTs or OT for collaborative document editing.',
  },
  {
    id: 'file-2',
    name: 'api-reliability-postmortem.txt',
    type: 'txt',
    sizeKb: 9,
    uploadedAt: '2026-12-21T15:10:00.000Z',
    content:
      'Incident #412 Summary: Checkout latency spiked to p99 2.8s due to retry storms hitting the downstream inventory service. Mitigation included exponential backoff with full jitter, circuit breaker trips at 40% error rate, and read-replica failover. Final recovery cut p99 latency back to 145ms and prevented $180k in lost conversion.',
  },
];

export const DEFAULT_MEETINGS: MeetingRecord[] = [
  {
    id: 'mtg-1',
    title: 'Staff System Design — Distributed Notification Platform',
    date: '2026-12-22T14:00:00.000Z',
    durationSec: 2820,
    modeId: 'system-design',
    participants: ['Maya Chen', 'Jordan Lee', 'You'],
    summary:
      'Designed a multi-channel notification system handling 50M events/day with strict idempotency, priority queues for OTP vs marketing digests, and provider failover across APNs, FCM, and SES.',
    decisions: [
      'Separate urgent transactional traffic (OTP/security) into a dedicated Kafka topic with isolated worker pools.',
      'Enforce idempotency keys with a 24h TTL in Redis to eliminate duplicate deliveries during retries.',
      'Adopt dead-letter queues (DLQ) with exponential backoff and circuit breakers for flaky downstream carriers.',
    ],
    actionItems: [
      { id: 'a1', owner: 'you', text: 'Send follow-up note summarizing the per-tenant rate limiter trade-offs.', done: false },
      { id: 'a2', owner: 'them', text: 'Share feedback and next-round scheduling details by Friday.', done: false },
      { id: 'a3', owner: 'you', text: 'Review multi-region active-active failover notes before Hiring Manager chat.', done: true },
    ],
    signals: [
      'Strong clarity on queue isolation and noisy-neighbor mitigation',
      'Concrete capacity estimates calculated upfront without prompting',
    ],
    concerns: [
      'Briefly glossed over GDPR right-to-be-forgotten log retention',
    ],
    notes:
      'Remember to emphasize user preference caching and quiet hours timezone conversion.\nMaya seemed really interested in how we prevented retry storms using full jitter.',
    tags: ['Sample', 'System Design', 'Kafka', 'Redis'],
    isSample: true,
    transcript: [
      {
        id: 't1',
        channel: 'system',
        speaker: 'Maya Chen',
        text: 'Let us design a real-time notification service that supports push, email, and SMS for 50 million events per day. How would you protect critical OTP codes from being delayed by a marketing blast?',
        timestamp: 12000,
        isQuestion: true,
        isSimulated: true,
      },
      {
        id: 't2',
        channel: 'mic',
        speaker: 'You',
        text: 'I would split ingestion into priority lanes backed by isolated Kafka topics—P0 for transactional OTPs, P1 for interactive alerts, and P2 for bulk digests—each with independent consumer pools and autoscale thresholds.',
        timestamp: 28000,
        isSimulated: true,
      },
      {
        id: 't3',
        channel: 'system',
        speaker: 'Jordan Lee',
        text: 'Makes sense. How do you guarantee at-least-once processing without accidentally sending a user the same payment receipt twice?',
        timestamp: 54000,
        isQuestion: true,
        isSimulated: true,
      },
      {
        id: 't4',
        channel: 'mic',
        speaker: 'You',
        text: 'Every dispatch carries a deterministic idempotency key composed of eventId, userId, and channel. Before calling the vendor, workers perform an atomic Redis SET NX EX with a 24-hour TTL and only persist the finalized state after provider acknowledgement.',
        timestamp: 71000,
        isSimulated: true,
      },
    ],
    copilotHistory: [
      {
        id: 'c1',
        role: 'assistant',
        content:
          'Split by **SLA priority tiers** before anything touches a worker pool:\n\n```mermaid\nflowchart LR\n  API[Ingestion API] --> P0[P0 OTP Topic]\n  API --> P1[P1 Alerts Topic]\n  API --> P2[P2 Digest Topic]\n  P0 --> W0[Dedicated Fast Workers]\n  P1 --> W1[Standard Workers]\n  P2 --> W2[Batch Workers]\n  W0 --> IDEM[(Redis Idempotency)]\n  W1 --> IDEM\n  W2 --> IDEM\n```\n\n- **Isolation:** Marketing bursts can only lag P2; P0 OTP p99 stays under 300ms.\n- **Backpressure:** Apply token-bucket rate limits per tenant and provider.',
        timestamp: 13200,
        source: 'Knowledge',
        autoTriggered: true,
        isSimulated: true,
        citations: [{ title: 'system-design-cheatsheet.md', type: 'file', score: 0.42 }],
        latency: {
          routingMs: 0,
          totalMs: 0,
          provider: 'Preview Data',
          model: 'sample-fixture',
          isSimulated: true,
        },
      },
    ],
  },
  {
    id: 'mtg-2',
    title: 'Coding Round — Sliding Window Rate Limiter & LRU Cache',
    date: '2026-12-20T16:30:00.000Z',
    durationSec: 2640,
    modeId: 'tech-interview',
    participants: ['David Park', 'You'],
    summary:
      'Implemented an O(1) LRU cache with doubly linked list + hash map, then extended the discussion to a Redis-backed sliding window counter for multi-node API rate limiting.',
    decisions: [
      'Use sentinel head/tail nodes to eliminate null pointer edge cases in doubly linked list updates.',
      'Combine Redis INCR + EXPIRE inside a single Lua script for atomic sliding window enforcement.',
    ],
    actionItems: [
      { id: 'b1', owner: 'you', text: 'Practice lock-free concurrency variations in TypeScript and Python.', done: true },
      { id: 'b2', owner: 'them', text: 'Send panel interview invite for architecture round.', done: true },
    ],
    signals: ['Zero bugs on first dry run', 'Proactively listed capacity=0 and duplicate-key edge cases'],
    notes: 'Interviewer appreciated clean helper decomposition: _remove(node) and _insertFront(node).',
    tags: ['Sample', 'DSA', 'TypeScript', 'Rate Limiting'],
    isSample: true,
    transcript: [
      {
        id: 't21',
        channel: 'system',
        speaker: 'David Park',
        text: 'Can you implement an LRU cache supporting O(1) get and put? Walk me through your data structure choices first.',
        timestamp: 10000,
        isQuestion: true,
        isSimulated: true,
      },
      {
        id: 't22',
        channel: 'mic',
        speaker: 'You',
        text: 'I will pair a hash map for O(1) lookups with a doubly linked list using dummy head and tail sentinels so eviction and promotion to most-recently-used both run in strict O(1) time.',
        timestamp: 26000,
        isSimulated: true,
      },
    ],
    copilotHistory: [],
  },
  {
    id: 'mtg-3',
    title: 'Enterprise Discovery Call — Acme Cloud Security',
    date: '2026-12-18T11:00:00.000Z',
    durationSec: 1980,
    modeId: 'sales',
    participants: ['Priya Nair', 'Marcus Vance (VP Eng)', 'You'],
    summary:
      'Explored Acme Cloud’s requirement for zero-retention meeting note taking. Their security team blocked cloud-bot recorders from customer calls, creating a strong opening for InSync’s local-first architecture.',
    decisions: [
      'Share security architecture overview and BYOK compliance memo before pilot kickoff.',
      'Schedule a 2-week pilot with 15 solutions engineers using local-only storage.',
    ],
    actionItems: [
      { id: 's1', owner: 'you', text: 'Email data-flow diagram showing local browser storage & direct BYOK calls.', done: false },
      { id: 's2', owner: 'them', text: 'Approve internal pilot security questionnaire.', done: false },
    ],
    signals: ['Executive sponsor confirmed budget exists in Q1', 'Competitor bot recorders already banned by InfoSec'],
    concerns: ['Needs confirmation that zero raw audio persists to third-party servers'],
    notes: 'Key objection handled: "What if we use Ollama on-prem?" -> Zero external network egress.',
    tags: ['Sample', 'Sales', 'Enterprise', 'Security'],
    isSample: true,
    transcript: [
      {
        id: 't31',
        channel: 'system',
        speaker: 'Marcus Vance',
        text: 'Our InfoSec team immediately rejected tools that drop a recording bot into Zoom or retain transcripts on a vendor database. How does your architecture avoid that?',
        timestamp: 15000,
        isQuestion: true,
        isSimulated: true,
      },
    ],
    copilotHistory: [],
  },
];

export const DEFAULT_PROFILE = {
  companyName: 'Stripe',
  resumeText:
    'Senior Full-Stack Engineer (5+ years) specializing in React, TypeScript, Node.js, distributed systems, and real-time AI interfaces.\n- Built a streaming observability UI reducing p99 debugging latency by 42% for 120k developers.\n- Designed a multi-region Redis rate limiter handling 80k req/sec with atomic Lua scripts and circuit breakers.\n- Led migration to strict TypeScript + design system tokens across 14 micro-frontends.\n- Shipped local-first IndexedDB sync engine with conflict resolution and instant offline search.\n- Experience with WebRTC, Web Audio API, GraphQL, PostgreSQL, Kafka, Docker, and CI/CD.',
  jobDescriptionText:
    'We are looking for a Senior Software Engineer with:\n- Deep expertise in React, TypeScript, and modern browser performance\n- Experience building low-latency streaming or real-time collaboration products\n- Strong background in distributed systems, API rate limiting, and Redis caching\n- Proven ownership of design systems and accessible UI architecture\n- Familiarity with observability metrics (p99 latency, error budgets)\n- Bonus: Experience with GraphQL, Kafka event pipelines, and LLM integrations',
  customNotes:
    'Keep answers crisp and quantified. Lead with the outcome first, then explain the engineering trade-off. If asked about weaknesses, mention learning to delegate earlier during high-growth launches.',
};

export interface LiveScenarioStep {
  channel: 'system' | 'mic';
  speaker: string;
  text: string;
  isQuestion?: boolean;
  delayMs: number;
}

export const LIVE_SIMULATION_SCENARIOS: Record<string, LiveScenarioStep[]> = {
  'system-design': [
    {
      channel: 'system',
      speaker: 'Maya Chen',
      text: 'Welcome back! Today let us design a real-time AI meeting copilot that transcribes audio and streams answers with under 500ms latency. Where would you start?',
      isQuestion: true,
      delayMs: 1200,
    },
    {
      channel: 'mic',
      speaker: 'You',
      text: 'I would separate audio capture into dual channels—system audio for remote speakers and mic for local dictation—then stream compressed PCM chunks to the lowest-latency STT engine.',
      delayMs: 5500,
    },
    {
      channel: 'system',
      speaker: 'Maya Chen',
      text: 'Nice. How do you prevent LLM token streaming or slow API providers from stalling the live overlay during a high-stakes call?',
      isQuestion: true,
      delayMs: 6500,
    },
    {
      channel: 'system',
      speaker: 'Maya Chen',
      text: 'Also, can you sketch out the high-level architecture diagram including fallback routing and local RAG memory?',
      isQuestion: true,
      delayMs: 8000,
    },
  ],
  'tech-interview': [
    {
      channel: 'system',
      speaker: 'David Park',
      text: 'Given an array of meeting intervals, how would you find the minimum number of conference rooms required so no meetings overlap?',
      isQuestion: true,
      delayMs: 1200,
    },
    {
      channel: 'mic',
      speaker: 'You',
      text: 'We can sort intervals by start time and track active end times in a min-heap, or use a two-pointer sweep over sorted start and end arrays.',
      delayMs: 5800,
    },
    {
      channel: 'system',
      speaker: 'David Park',
      text: 'Great! What is the time and space complexity of the sweep-line approach, and how would you handle a tie where one meeting ends at the exact moment another begins?',
      isQuestion: true,
      delayMs: 6800,
    },
  ],
  behavioral: [
    {
      channel: 'system',
      speaker: 'Hiring Manager',
      text: 'Tell me about a time you solved a severe production performance incident under tight pressure.',
      isQuestion: true,
      delayMs: 1200,
    },
    {
      channel: 'system',
      speaker: 'Hiring Manager',
      text: 'What trade-offs did you make between a fast mitigation and a long-term architectural fix?',
      isQuestion: true,
      delayMs: 7500,
    },
  ],
  sales: [
    {
      channel: 'system',
      speaker: 'VP Engineering',
      text: 'We already use a popular bot-based meeting recorder. Why would we switch to a bot-free local-first assistant like InSync?',
      isQuestion: true,
      delayMs: 1200,
    },
    {
      channel: 'system',
      speaker: 'VP Engineering',
      text: 'How do you handle API cost predictability if our whole team uses it across 30 calls a week?',
      isQuestion: true,
      delayMs: 7500,
    },
  ],
};

export function createInitialState(): AppState {
  const now = Date.now();
  const seededMeetings = DEFAULT_MEETINGS.map((m, idx) => ({
    ...m,
    date: new Date(now - (idx === 0 ? 18 * 60 * 1000 : idx === 1 ? 26 * 3600 * 1000 : 72 * 3600 * 1000)).toISOString(),
  }));

  return {
    meetings: seededMeetings,
    calendar: DEFAULT_CALENDAR,
    modes: DEFAULT_MODES,
    overlayActions: DEFAULT_OVERLAY_ACTIONS,
    skills: DEFAULT_SKILLS,
    files: DEFAULT_FILES,
    profile: DEFAULT_PROFILE,
    settings: {
      theme: 'dark',
      answerLength: 'smart',
      autoAnswer: true,
      stealthMode: false,
      processDisguise: 'none',
      overlayOpacity: 0.94,
      overlayVisible: false,
      sttEngine: 'simulation',
      screenshotPrompt: 'Analyze this screen carefully. If it shows a coding problem, give the optimal solution with explanation and Big-O complexity. If it shows slides or architecture, summarize the key point and suggest what to say.',
      showLatencyTrace: true,
      responseLanguage: 'English',
      userName: 'Gunjan',
      calendarConnected: false,
      providers: {
        activeProvider: 'simulation',
        geminiKey: '',
        geminiModel: 'gemini-2.5-flash',
        openaiKey: '',
        openaiModel: 'gpt-4o-mini',
        anthropicKey: '',
        anthropicModel: 'claude-3-5-sonnet-latest',
        groqKey: '',
        groqModel: 'llama-3.3-70b-versatile',
        ollamaUrl: 'http://localhost:11434',
        ollamaModel: 'llama3.2',
        customUrl: '',
        customKey: '',
        customModel: '',
      },
    },
    usageStats: {
      totalQuestions: 0,
      totalTokensEst: 0,
      avgTtftMs: 0,
      providerCalls: {},
    },
  };
}
