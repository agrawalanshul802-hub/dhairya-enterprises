const LOCK_STORAGE_KEY = 'de_owner_lock_v1';
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 60 * 1000;
export const INACTIVITY_MS = 10 * 60 * 1000;

// SHA-256 of default starter PIN ("1234") — never shown in login UI
export const DEFAULT_PIN_HASH = '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4';

function toHex(buffer) {
  return [...new Uint8Array(buffer)]
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function hashPasscode(value) {
  const input = String(value ?? '');
  if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
    const encoded = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return toHex(digest);
  }
  // Minimal deterministic fallback for non-secure contexts without subtle crypto
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return `fb-${hash.toString(16).padStart(8, '0')}`;
}

export async function verifyPasscode(entered, storedHash) {
  const candidate = await hashPasscode(entered);
  const expected = storedHash || DEFAULT_PIN_HASH;
  return candidate === expected;
}

export function getLockState() {
  try {
    const raw = window.localStorage.getItem(LOCK_STORAGE_KEY);
    if (!raw) return { attempts: 0, lockedUntil: 0 };
    const parsed = JSON.parse(raw);
    return {
      attempts: Number(parsed?.attempts) || 0,
      lockedUntil: Number(parsed?.lockedUntil) || 0
    };
  } catch {
    return { attempts: 0, lockedUntil: 0 };
  }
}

export function getLockRemainingSeconds() {
  const { lockedUntil } = getLockState();
  const diff = lockedUntil - Date.now();
  return diff > 0 ? Math.ceil(diff / 1000) : 0;
}

export function recordFailedAttempt() {
  const current = getLockState();
  const attempts = current.attempts + 1;
  const lockedUntil = attempts >= MAX_ATTEMPTS ? Date.now() + LOCKOUT_MS : 0;
  const next = { attempts: lockedUntil ? 0 : attempts, lockedUntil };
  try {
    window.localStorage.setItem(LOCK_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return {
    attemptsLeft: Math.max(0, MAX_ATTEMPTS - attempts),
    lockedSeconds: lockedUntil ? Math.ceil(LOCKOUT_MS / 1000) : 0
  };
}

export function clearLockState() {
  try {
    window.localStorage.removeItem(LOCK_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}
