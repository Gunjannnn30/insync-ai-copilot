import type { AppState } from '../types';
import { createInitialState } from '../data/seed';

const LEGACY_KEY = 'insync_workspace_v1';
const SEEDED_SAMPLE_IDS = new Set(['mtg-1', 'mtg-2', 'mtg-3']);

function storageKey(userId?: string): string {
  return userId ? `insync_vault_${userId}` : LEGACY_KEY;
}

export function loadAppState(userId?: string, userName?: string): AppState {
  try {
    const raw = window.localStorage.getItem(storageKey(userId));
    const defaults = createInitialState();
    if (userName) defaults.settings.userName = userName;
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const migratedMeetings = (parsed.meetings ?? defaults.meetings).map((m) => {
      if (m.isSample === undefined && SEEDED_SAMPLE_IDS.has(m.id)) {
        return { ...m, isSample: true };
      }
      return m;
    });
    return {
      ...defaults,
      ...parsed,
      meetings: migratedMeetings,
      calendar: parsed.calendar ?? defaults.calendar,
      settings: {
        ...defaults.settings,
        ...(parsed.settings ?? {}),
        userName: parsed.settings?.userName || userName || defaults.settings.userName,
        providers: {
          ...defaults.settings.providers,
          ...(parsed.settings?.providers ?? {}),
        },
      },
      profile: {
        ...defaults.profile,
        ...(parsed.profile ?? {}),
      },
      usageStats: {
        ...defaults.usageStats,
        ...(parsed.usageStats ?? {}),
        providerCalls: {
          ...defaults.usageStats.providerCalls,
          ...(parsed.usageStats?.providerCalls ?? {}),
        },
      },
    };
  } catch {
    return createInitialState();
  }
}

export function saveAppState(state: AppState, userId?: string): void {
  try {
    window.localStorage.setItem(storageKey(userId), JSON.stringify(state));
  } catch {
    // Gracefully ignore storage quota issues
  }
}

export function clearAppState(userId?: string, userName?: string): AppState {
  try {
    window.localStorage.removeItem(storageKey(userId));
  } catch {
    // ignore
  }
  const fresh = createInitialState();
  if (userName) fresh.settings.userName = userName;
  return fresh;
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
