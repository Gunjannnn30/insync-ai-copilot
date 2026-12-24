import type { CopilotMessage, TranscriptEntry } from '../types';

export const OVERLAY_CHANNEL_NAME = 'insync-overlay-sync';
export const SESSION_STORAGE_KEY = 'insync_active_session_state_v1';

export type OverlayStatusLabel =
  | 'Idle'
  | 'Session active'
  | 'Listening'
  | 'Muted'
  | 'Answering'
  | 'Paused'
  | 'Disconnected';

export interface OverlaySyncSnapshot {
  sessionId: string;
  sessionActive: boolean;
  sessionMs: number;
  status: OverlayStatusLabel;
  modeName: string;
  modeBadge: string;
  providerLabel: string;
  isLiveProvider: boolean;
  micState: string;
  micActive: boolean;
  micMuted: boolean;
  tabActive: boolean;
  answerText: string;
  answerIsSimulated: boolean;
  answerLatencyLabel: string;
  answerCitations: string[];
  answerError: string | null;
  isGenerating: boolean;
  theme: 'dark' | 'light';
  updatedAt: number;
}

export interface PersistedLiveSession {
  sessionTitle: string;
  activeModeId: string;
  sessionActive: boolean;
  sessionMs: number;
  transcript: TranscriptEntry[];
  copilotMessages: CopilotMessage[];
  notepad: string;
  savedAt: number;
}

export interface OverlayActionHandlers {
  onAsk: (prompt: string, label?: string) => void;
  onToggleMic: () => void;
  onToggleMute: () => void;
  onSnap: () => void;
  onStopAll: () => void;
  onClose: () => void;
}

export interface DesktopBridge {
  isElectron?: boolean;
  toggleOverlay?: () => Promise<boolean>;
  isOverlayOpen?: () => Promise<boolean>;
  toggleAlwaysOnTop?: () => Promise<boolean>;
}

export function getDesktopBridge(): DesktopBridge | null {
  if (typeof window === 'undefined') return null;
  const b = (window as unknown as { insyncDesktop?: DesktopBridge }).insyncDesktop;
  return b?.isElectron ? b : null;
}

export function isDocumentPipSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const api = (window as unknown as { documentPictureInPicture?: { requestWindow?: unknown } }).documentPictureInPicture;
  return typeof api?.requestWindow === 'function';
}

export function saveLiveSession(session: PersistedLiveSession): void {
  try {
    // Keep sessionStorage bounded so large transcripts never fail silently
    const trimmed: PersistedLiveSession = {
      ...session,
      transcript: session.transcript.slice(-80),
      copilotMessages: session.copilotMessages.slice(-20),
    };
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // ignore storage quota errors
  }
}

export function loadLiveSession(): PersistedLiveSession | null {
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedLiveSession>;
    if (!parsed || typeof parsed.sessionTitle !== 'string') return null;
    return {
      sessionTitle: parsed.sessionTitle,
      activeModeId: parsed.activeModeId || 'system-design',
      sessionActive: Boolean(parsed.sessionActive),
      sessionMs: typeof parsed.sessionMs === 'number' ? parsed.sessionMs : 0,
      transcript: Array.isArray(parsed.transcript) ? parsed.transcript : [],
      copilotMessages: Array.isArray(parsed.copilotMessages) ? parsed.copilotMessages : [],
      notepad: typeof parsed.notepad === 'string' ? parsed.notepad : '',
      savedAt: typeof parsed.savedAt === 'number' ? parsed.savedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function clearLiveSession(): void {
  try {
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function formatMsClock(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildAnswerPreviewText(content: string): string {
  if (!content) return '';
  return content
    .replace(/```mermaid[\s\S]*?```/gi, '\n[Architecture diagram available in main InSync window]\n')
    .replace(/```[\w-]*\n([\s\S]*?)```/g, '\n$1\n')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .trim();
}

export function createOverlayChannel(): BroadcastChannel | null {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return null;
  try {
    return new BroadcastChannel(OVERLAY_CHANNEL_NAME);
  } catch {
    return null;
  }
}

const PIP_STYLES = `
  :root {
    color-scheme: dark;
    --bg: #0e1016;
    --surface: #161923;
    --border: rgba(255,255,255,0.11);
    --text: #f5f7fb;
    --muted: #98a1b2;
    --cyan: #38bdf8;
    --green: #34d399;
    --amber: #f3c969;
    --rose: #fb7185;
  }
  [data-theme="light"] {
    color-scheme: light;
    --bg: #f8fafc;
    --surface: #ffffff;
    --border: rgba(15,23,42,0.12);
    --text: #0f172a;
    --muted: #64748b;
    --cyan: #0284c7;
    --green: #059669;
    --amber: #b45309;
    --rose: #e11d48;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    background: var(--bg);
    color: var(--text);
    height: 100vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  button:focus-visible, input:focus-visible { outline: 2px solid var(--cyan); outline-offset: 1px; }
  .hdr {
    display: flex; align-items: center; justify-content: space-between; gap: 8px;
    padding: 10px 12px; border-bottom: 1px solid var(--border); background: var(--surface); flex-shrink: 0;
  }
  .hdr-left { display: flex; align-items: center; gap: 7px; min-width: 0; }
  .dot { width: 8px; height: 8px; border-radius: 999px; background: var(--muted); flex-shrink: 0; }
  .title { font-size: 12px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .clock { font-size: 11px; color: var(--muted); font-variant-numeric: tabular-nums; font-family: ui-monospace, monospace; }
  .hdr-btns { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
  .icon-btn {
    border: 1px solid var(--border); background: transparent; color: var(--text);
    border-radius: 7px; padding: 4px 7px; font-size: 11px; cursor: pointer;
  }
  .icon-btn:hover { background: rgba(128,128,128,0.14); }
  .notice {
    display: flex; align-items: center; justify-content: space-between; gap: 8px;
    padding: 6px 12px; font-size: 10.5px; color: var(--muted); border-bottom: 1px solid var(--border); flex-shrink: 0;
  }
  .actions {
    display: flex; flex-wrap: wrap; gap: 5px;
    padding: 8px 12px; border-bottom: 1px solid var(--border); flex-shrink: 0;
  }
  .chip {
    border: 1px solid var(--border); background: var(--surface); color: var(--text);
    border-radius: 999px; padding: 4px 9px; font-size: 11px; cursor: pointer;
  }
  .chip:hover { border-color: var(--cyan); }
  .chip-primary { background: rgba(56,189,248,0.16); border-color: rgba(56,189,248,0.45); color: var(--cyan); font-weight: 600; }
  .chip-danger { background: rgba(251,113,133,0.14); border-color: rgba(251,113,133,0.4); color: var(--rose); font-weight: 600; }
  .body {
    flex: 1; overflow-y: auto; padding: 12px; display: flex; flex-direction: column; gap: 8px;
  }
  .meta { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 11px; color: var(--muted); }
  .badge { padding: 1px 6px; border-radius: 5px; font-size: 10px; font-weight: 600; }
  .badge-sim { background: rgba(243,201,105,0.16); color: var(--amber); }
  .badge-live { background: rgba(52,211,153,0.14); color: var(--green); }
  .answer {
    background: var(--surface); border: 1px solid var(--border); border-radius: 10px;
    padding: 10px 11px; font-size: 12.5px; line-height: 1.5; white-space: pre-wrap; word-break: break-word;
  }
  .err { background: rgba(251,113,133,0.1); border: 1px solid rgba(251,113,133,0.35); color: var(--rose); border-radius: 8px; padding: 8px 10px; font-size: 11.5px; }
  .cites { font-size: 10.5px; color: var(--muted); }
  .composer {
    display: flex; align-items: center; gap: 6px; padding: 9px 12px;
    border-top: 1px solid var(--border); background: var(--surface); flex-shrink: 0;
  }
  .composer input {
    flex: 1; min-width: 0; border: 1px solid var(--border); background: var(--bg); color: var(--text);
    border-radius: 9px; padding: 7px 9px; font-size: 12px;
  }
  .send {
    border: none; background: #2563eb; color: #fff; border-radius: 9px;
    padding: 7px 11px; font-size: 12px; font-weight: 600; cursor: pointer;
  }
  .send:disabled { opacity: 0.45; cursor: default; }
  .collapsed .actions, .collapsed .body, .collapsed .composer, .collapsed .notice { display: none; }
`;

export function mountInteractivePipWindow(
  pipWin: Window,
  initial: OverlaySyncSnapshot,
  handlers: OverlayActionHandlers
): { update: (snap: OverlaySyncSnapshot) => void; destroy: () => void } {
  const doc = pipWin.document;
  doc.title = 'InSync Floating Overlay';
  doc.documentElement.setAttribute('data-theme', initial.theme);

  const styleEl = doc.createElement('style');
  styleEl.textContent = PIP_STYLES;
  doc.head.innerHTML = '';
  doc.head.appendChild(styleEl);

  let collapsed = false;
  let lastAnswer = '';

  doc.body.innerHTML = `
    <div id="insync-pip-root">
      <div class="hdr">
        <div class="hdr-left">
          <span class="dot" id="pip-dot"></span>
          <span class="title" id="pip-status"></span>
          <span class="clock" id="pip-clock"></span>
        </div>
        <div class="hdr-btns">
          <button type="button" class="icon-btn" id="pip-collapse" title="Collapse or expand">–</button>
          <button type="button" class="icon-btn" id="pip-close" title="Close floating overlay">×</button>
        </div>
      </div>
      <div class="notice">
        <span>Floating PiP · Visible in full-screen shares</span>
        <span id="pip-provider"></span>
      </div>
      <div class="actions">
        <button type="button" class="chip chip-primary" id="pip-mic">Start mic</button>
        <button type="button" class="chip" id="pip-mute" style="display:none">Mute</button>
        <button type="button" class="chip" id="pip-stop" style="display:none">Stop all</button>
        <button type="button" class="chip" id="pip-what">What to Answer</button>
        <button type="button" class="chip" id="pip-recap">Recap</button>
        <button type="button" class="chip" id="pip-snap">Snap</button>
      </div>
      <div class="body">
        <div class="meta">
          <span id="pip-badges"></span>
          <button type="button" class="icon-btn" id="pip-copy">Copy</button>
        </div>
        <div id="pip-error" class="err" style="display:none"></div>
        <div id="pip-answer" class="answer">Waiting for an answer…</div>
        <div id="pip-cites" class="cites" style="display:none"></div>
      </div>
      <form class="composer" id="pip-form">
        <input type="text" id="pip-input" placeholder="Ask from alongside any app…" aria-label="Ask InSync" />
        <button type="submit" class="send" id="pip-send">Ask</button>
      </form>
    </div>
  `;

  const root = doc.getElementById('insync-pip-root')!;
  const dot = doc.getElementById('pip-dot')!;
  const statusEl = doc.getElementById('pip-status')!;
  const clockEl = doc.getElementById('pip-clock')!;
  const providerEl = doc.getElementById('pip-provider')!;
  const micBtn = doc.getElementById('pip-mic')!;
  const muteBtn = doc.getElementById('pip-mute')!;
  const stopBtn = doc.getElementById('pip-stop')!;
  const copyBtn = doc.getElementById('pip-copy')!;
  const badgesEl = doc.getElementById('pip-badges')!;
  const errEl = doc.getElementById('pip-error')!;
  const answerEl = doc.getElementById('pip-answer')!;
  const citesEl = doc.getElementById('pip-cites')!;
  const form = doc.getElementById('pip-form') as HTMLFormElement;
  const input = doc.getElementById('pip-input') as HTMLInputElement;
  const sendBtn = doc.getElementById('pip-send') as HTMLButtonElement;
  const collapseBtn = doc.getElementById('pip-collapse')!;

  const onCollapse = () => {
    collapsed = !collapsed;
    root.classList.toggle('collapsed', collapsed);
    collapseBtn.textContent = collapsed ? '+' : '–';
    try {
      pipWin.resizeTo(Math.max(300, pipWin.outerWidth), collapsed ? 92 : 480);
    } catch {
      // Browser may restrict programmatic resize
    }
  };
  const onClose = () => {
    handlers.onClose();
    pipWin.close();
  };
  const onMic = () => handlers.onToggleMic();
  const onMute = () => handlers.onToggleMute();
  const onStop = () => handlers.onStopAll();
  const onWhat = () => handlers.onAsk('Draft a concise, natural response to the latest question.', 'What to Answer');
  const onRecap = () => handlers.onAsk('Give a crisp 3-bullet recap of the recent discussion.', 'Recap');
  const onSnap = () => handlers.onSnap();
  const onCopy = () => {
    if (!lastAnswer) return;
    pipWin.navigator.clipboard?.writeText(lastAnswer).catch(() => {});
    copyBtn.textContent = 'Copied';
    setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1400);
  };
  const onSubmit = (e: Event) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    handlers.onAsk(q, 'Floating Ask');
    input.value = '';
  };

  collapseBtn.addEventListener('click', onCollapse);
  doc.getElementById('pip-close')!.addEventListener('click', onClose);
  micBtn.addEventListener('click', onMic);
  muteBtn.addEventListener('click', onMute);
  stopBtn.addEventListener('click', onStop);
  doc.getElementById('pip-what')!.addEventListener('click', onWhat);
  doc.getElementById('pip-recap')!.addEventListener('click', onRecap);
  doc.getElementById('pip-snap')!.addEventListener('click', onSnap);
  copyBtn.addEventListener('click', onCopy);
  form.addEventListener('submit', onSubmit);

  const update = (snap: OverlaySyncSnapshot) => {
    doc.documentElement.setAttribute('data-theme', snap.theme);
    const dotColor =
      snap.status === 'Listening'
        ? '#34d399'
        : snap.status === 'Answering'
          ? '#38bdf8'
          : snap.status === 'Muted' || snap.status === 'Disconnected'
            ? '#f3c969'
            : '#858d9e';
    dot.style.background = dotColor;
    statusEl.textContent = `${snap.status} · ${snap.modeBadge}`;
    clockEl.textContent = formatMsClock(snap.sessionMs);
    providerEl.textContent = snap.isLiveProvider ? snap.providerLabel : 'Preview';

    micBtn.textContent = snap.micActive ? 'Stop mic' : 'Start mic';
    micBtn.className = snap.micActive ? 'chip chip-danger' : 'chip chip-primary';
    muteBtn.style.display = snap.micActive ? 'inline-block' : 'none';
    muteBtn.textContent = snap.micMuted ? 'Unmute' : 'Mute';
    stopBtn.style.display = snap.micActive || snap.tabActive ? 'inline-block' : 'none';

    const badgeParts: string[] = [];
    if (snap.answerText) {
      badgeParts.push(
        snap.answerIsSimulated
          ? '<span class="badge badge-sim">Simulated</span>'
          : `<span class="badge badge-live">${escapeHtml(snap.answerLatencyLabel || 'Live')}</span>`
      );
    }
    badgesEl.innerHTML = badgeParts.join(' ');

    if (snap.answerError) {
      errEl.style.display = 'block';
      errEl.textContent = snap.answerError;
    } else {
      errEl.style.display = 'none';
    }

    lastAnswer = snap.answerText;
    answerEl.textContent = snap.answerText
      ? buildAnswerPreviewText(snap.answerText)
      : snap.isGenerating
        ? 'Generating answer…'
        : 'Waiting for an answer. Use Quick Actions or ask below.';

    if (snap.answerCitations.length > 0) {
      citesEl.style.display = 'block';
      citesEl.textContent = `Sources: ${snap.answerCitations.join(', ')}`;
    } else {
      citesEl.style.display = 'none';
    }

    sendBtn.disabled = snap.isGenerating;
  };

  update(initial);

  const destroy = () => {
    collapseBtn.removeEventListener('click', onCollapse);
    micBtn.removeEventListener('click', onMic);
    muteBtn.removeEventListener('click', onMute);
    stopBtn.removeEventListener('click', onStop);
    copyBtn.removeEventListener('click', onCopy);
    form.removeEventListener('submit', onSubmit);
  };

  return { update, destroy };
}
