import type { StoredCredential, UserAccount } from '../types';

const USERS_KEY = 'insync_accounts_v2';
const SESSION_KEY = 'insync_active_session_v2';
const PBKDF2_ITERATIONS = 210_000;

const AVATAR_COLORS = ['#38BDF8', '#818CF8', '#A78BFA', '#34D399', '#FBBF24', '#F472B6'];

export const GUEST_ACCOUNT: UserAccount = {
  id: 'guest-demo',
  name: 'Guest Explorer',
  email: 'guest@insync.local',
  roleTitle: 'Guest Demo Workspace',
  avatarColor: '#38BDF8',
  createdAt: new Date().toISOString(),
  isGuest: true,
};

function randomSaltBytes(): Uint8Array {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return bytes;
}

function toHex(bytes: Uint8Array): string {
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex: string): Uint8Array {
  const pairs = hex.match(/.{1,2}/g) ?? [];
  return new Uint8Array(pairs.map((p) => parseInt(p, 16)));
}

/**
 * Password-specific key derivation using Web Crypto PBKDF2-HMAC-SHA256 (210,000 iterations).
 * Note: local accounts separate workspaces on one browser — they do NOT encrypt localStorage
 * data at rest or replace server-side authentication.
 */
async function derivePasswordHash(password: string, saltBytes: Uint8Array): Promise<string> {
  const baseKey = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derived = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes as BufferSource,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    baseKey,
    256
  );
  return toHex(new Uint8Array(derived));
}

async function legacySha256Hash(password: string, saltHex: string): Promise<string> {
  const data = new TextEncoder().encode(`${saltHex}:${password}:insync-v2`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return toHex(new Uint8Array(digest));
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function loadUsers(): StoredCredential[] {
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    return raw ? (JSON.parse(raw) as StoredCredential[]) : [];
  } catch {
    return [];
  }
}

function saveUsers(users: StoredCredential[]): void {
  try {
    window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    // ignore storage quota errors
  }
}

export function getActiveSession(): UserAccount | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as UserAccount) : null;
  } catch {
    return null;
  }
}

export function setActiveSession(account: UserAccount | null): void {
  try {
    if (!account) {
      window.localStorage.removeItem(SESSION_KEY);
    } else {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(account));
    }
  } catch {
    // ignore
  }
}

export async function signUpAccount(
  name: string,
  email: string,
  password: string,
  roleTitle = 'Software Engineer'
): Promise<{ account?: UserAccount; error?: string }> {
  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (cleanName.length < 2) return { error: 'Please enter your full name (at least 2 characters).' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return { error: 'Please enter a valid email address.' };
  if (password.length < 8) return { error: 'Password must be at least 8 characters.' };

  const users = loadUsers();
  if (users.some((u) => u.account.email === cleanEmail)) {
    return { error: 'A local profile with this email already exists on this browser. Please sign in.' };
  }

  const saltBytes = randomSaltBytes();
  const salt = toHex(saltBytes);
  const passwordHash = await derivePasswordHash(password, saltBytes);
  const account: UserAccount = {
    id: `usr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    email: cleanEmail,
    roleTitle: roleTitle.trim() || 'InSync Member',
    avatarColor: AVATAR_COLORS[users.length % AVATAR_COLORS.length],
    createdAt: new Date().toISOString(),
  };

  users.push({ account, salt, passwordHash, kdf: 'pbkdf2-sha256-210k' });
  saveUsers(users);
  setActiveSession(account);
  return { account };
}

export async function signInAccount(
  email: string,
  password: string
): Promise<{ account?: UserAccount; error?: string }> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !password) return { error: 'Please enter both email and password.' };

  const users = loadUsers();
  const foundIdx = users.findIndex((u) => u.account.email === cleanEmail);
  if (foundIdx === -1) {
    return { error: 'No local profile found for this email. Create one or continue as Guest.' };
  }

  const found = users[foundIdx];
  let matched = false;

  if (found.kdf === 'pbkdf2-sha256-210k') {
    const computed = await derivePasswordHash(password, fromHex(found.salt));
    matched = constantTimeEqual(computed, found.passwordHash);
  } else {
    // Transparently verify and upgrade legacy SHA-256 hashes to PBKDF2-HMAC-SHA256
    const legacyComputed = await legacySha256Hash(password, found.salt);
    if (constantTimeEqual(legacyComputed, found.passwordHash)) {
      matched = true;
      const newSalt = randomSaltBytes();
      users[foundIdx] = {
        ...found,
        salt: toHex(newSalt),
        passwordHash: await derivePasswordHash(password, newSalt),
        kdf: 'pbkdf2-sha256-210k',
      };
      saveUsers(users);
    }
  }

  if (!matched) {
    return { error: 'Incorrect password. Please try again.' };
  }

  setActiveSession(found.account);
  return { account: found.account };
}

export function updateAccountProfile(
  updated: Pick<UserAccount, 'id' | 'name' | 'roleTitle' | 'avatarColor'>
): UserAccount | null {
  const session = getActiveSession();
  if (!session || session.id !== updated.id) return null;

  const nextAccount: UserAccount = {
    ...session,
    name: updated.name.trim() || session.name,
    roleTitle: updated.roleTitle.trim() || session.roleTitle,
    avatarColor: updated.avatarColor,
  };

  if (!session.isGuest) {
    const users = loadUsers();
    const idx = users.findIndex((u) => u.account.id === updated.id);
    if (idx !== -1) {
      users[idx].account = nextAccount;
      saveUsers(users);
    }
  }
  setActiveSession(nextAccount);
  return nextAccount;
}

export function getRegisteredAccountsCount(): number {
  return loadUsers().length;
}

export function signOutAccount(): void {
  setActiveSession(null);
}
