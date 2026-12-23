import type { AppState } from '../types';
import { createInitialState } from '../data/seed';

const STORAGE_KEY = 'insync_workspace_v1';

export function loadAppState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const defaults = createInitialState();
    return {
      ...defaults,
      ...parsed,
      settings: {
        ...defaults.settings,
        ...(parsed.settings ?? {}),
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

export function saveAppState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Gracefully ignore storage quota issues
  }
}

export function clearAppState(): AppState {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return createInitialState();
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
