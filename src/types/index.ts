export type AppRoute = 'home' | 'studio' | 'meeting-detail';

export type SettingsTab =
  | 'general'
  | 'providers'
  | 'overlay'
  | 'profile'
  | 'knowledge'
  | 'modes'
  | 'actions'
  | 'account'
  | 'about';

export type ProviderId =
  | 'simulation'
  | 'gemini'
  | 'openai'
  | 'anthropic'
  | 'groq'
  | 'ollama'
  | 'custom';

export type AnswerLength = 'shorter' | 'smart' | 'longer';

export type ChannelType = 'system' | 'mic';

export type SourceBadge =
  | 'Transcript'
  | 'Resume'
  | 'Screen'
  | 'Knowledge'
  | 'JD Match'
  | 'General';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  roleTitle: string;
  avatarColor: string;
  createdAt: string;
  isGuest?: boolean;
}

export interface StoredCredential {
  account: UserAccount;
  salt: string;
  passwordHash: string;
  kdf?: 'pbkdf2-sha256-210k' | 'sha256-legacy';
}

export interface TranscriptEntry {
  id: string;
  channel: ChannelType;
  speaker: string;
  text: string;
  timestamp: number;
  isQuestion?: boolean;
  isSimulated?: boolean;
}

export interface LatencyTrace {
  sttMs?: number;
  routingMs: number;
  ttftMs?: number;
  totalMs: number;
  tokensPerSec?: number;
  provider: string;
  model: string;
  isSimulated?: boolean;
  streamed?: boolean;
}

export interface CopilotMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  promptLabel?: string;
  timestamp: number;
  source?: SourceBadge;
  autoTriggered?: boolean;
  screenshotAttached?: boolean;
  latency?: LatencyTrace;
  streaming?: boolean;
  isSimulated?: boolean;
  errorMessage?: string;
  retryPrompt?: string;
  citations?: { title: string; type: 'meeting' | 'file' | 'resume'; score: number }[];
}

export interface ActionItem {
  id: string;
  owner: 'you' | 'them';
  text: string;
  done: boolean;
}

export interface MeetingRecord {
  id: string;
  title: string;
  date: string;
  durationSec: number;
  modeId: string;
  participants: string[];
  summary: string;
  decisions: string[];
  actionItems: ActionItem[];
  concerns?: string[];
  signals?: string[];
  notes: string;
  transcript: TranscriptEntry[];
  copilotHistory: CopilotMessage[];
  tags: string[];
  followUpDraft?: string;
  isSample?: boolean;
}

export interface PersonaMode {
  id: string;
  name: string;
  badge: string;
  icon: string;
  color: string;
  description: string;
  systemPrompt: string;
  noteTemplate: string;
  emailTone: string;
  builtIn: boolean;
  strictRAG?: boolean;
}

export interface OverlayAction {
  id: string;
  label: string;
  instruction: string;
  icon: string;
  enabled: boolean;
  builtIn: boolean;
}

export interface SlashSkill {
  id: string;
  command: string;
  name: string;
  description: string;
  prompt: string;
  builtIn: boolean;
}

export interface ReferenceFile {
  id: string;
  name: string;
  type: 'pdf' | 'md' | 'txt' | 'resume' | 'jd';
  sizeKb: number;
  uploadedAt: string;
  content: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  dateLabel: string;
  startTime: string;
  endTime: string;
  platform: 'Google Meet' | 'Zoom' | 'Microsoft Teams';
  participants: string[];
  modeId: string;
  status: 'upcoming' | 'live' | 'done';
}

export interface ProviderSettings {
  activeProvider: ProviderId;
  geminiKey: string;
  geminiModel: string;
  openaiKey: string;
  openaiModel: string;
  anthropicKey: string;
  anthropicModel: string;
  groqKey: string;
  groqModel: string;
  ollamaUrl: string;
  ollamaModel: string;
  customUrl: string;
  customKey: string;
  customModel: string;
}

export interface AppSettings {
  theme: 'dark' | 'light';
  answerLength: AnswerLength;
  autoAnswer: boolean;
  stealthMode: boolean;
  processDisguise: 'none' | 'Terminal' | 'Activity Monitor' | 'System Settings';
  overlayOpacity: number;
  overlayVisible: boolean;
  sttEngine: 'browser' | 'simulation';
  screenshotPrompt: string;
  providers: ProviderSettings;
  showLatencyTrace: boolean;
  responseLanguage: string;
  userName: string;
  calendarConnected: boolean;
}

export interface ProfileIntel {
  resumeText: string;
  jobDescriptionText: string;
  companyName: string;
  customNotes: string;
}

export interface RAGHit {
  id: string;
  sourceTitle: string;
  sourceType: 'meeting' | 'file' | 'resume';
  sourceId: string;
  snippet: string;
  score: number;
  date?: string;
}

export interface RequirementCoverage {
  requirement: string;
  matched: boolean;
  evidence: string;
}

export interface AppState {
  meetings: MeetingRecord[];
  calendar: CalendarEvent[];
  modes: PersonaMode[];
  overlayActions: OverlayAction[];
  skills: SlashSkill[];
  files: ReferenceFile[];
  profile: ProfileIntel;
  settings: AppSettings;
  usageStats: {
    totalQuestions: number;
    totalTokensEst: number;
    avgTtftMs: number;
    providerCalls: Record<string, number>;
  };
}
