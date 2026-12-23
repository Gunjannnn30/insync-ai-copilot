import type { StoredCredential, UserAccount } from '../types';

const USERS_KEY = 'insync_accounts_v2';
const SESSION_KEY = 'insync_active_session_v2';

const AVATAR_COLORS = ['#38BDF8', '#818CF8', '#A78BFA', '#34D399', '#FBBF24', '#F472B6'];

export const GUEST_ACCOUNT: UserAccount = {
  id: 'guest-demo',
  name: 'Guest Explorer',
  email: 'guest@insync.local',
  roleTitle: 'Product Demo Workspace',
  avatarColor: '#38BDF8',
  createdAt: new Date().toISOString(),
  isGuest: true,
};

function randomSalt(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}:insync-v2`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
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
  if (password.length < 6) return { error: 'Password must be at least 6 characters.' };

  const users = loadUsers();
  if (users.some((u) => u.account.email === cleanEmail)) {
    return { error: 'An account with this email already exists on this device. Please sign in.' };
  }

  const salt = randomSalt();
  const passwordHash = await hashPassword(password, salt);
  const account: UserAccount = {
    id: `usr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    email: cleanEmail,
    roleTitle: roleTitle.trim() || 'InSync Member',
    avatarColor: AVATAR_COLORS[users.length % AVATAR_COLORS.length],
    createdAt: new Date().toISOString(),
  };

  users.push({ account, salt, passwordHash });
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
  const found = users.find((u) => u.account.email === cleanEmail);
  if (!found) {
    return { error: 'No local account found for this email. Create an account or try Guest mode.' };
  }

  const computed = await hashPassword(password, found.salt);
  if (computed !== found.passwordHash) {
    return { error: 'Incorrect password. Please try again.' };
  }

  setActiveSession(found.account);
  return { account: found.account };
}

export function updateAccountProfile(updated: Pick<UserAccount, 'id' | 'name' | 'roleTitle' | 'avatarColor'>): UserAccount | null {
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
