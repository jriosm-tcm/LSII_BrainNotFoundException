import type { AuthSession } from '../api/auth';

const SESSION_KEY = 'protube.marti.session.v1';

export function restoreSession(): AuthSession | null {
  try {
    const stored = window.sessionStorage.getItem(SESSION_KEY);

    if (!stored) {
      return null;
    }

    const parsed: unknown = JSON.parse(stored);

    if (typeof parsed !== 'object' || parsed === null) {
      return null;
    }

    const data = parsed as Record<string, unknown>;

    if (
      typeof data.email !== 'string' ||
      typeof data.authorization !== 'string' ||
      !data.authorization.startsWith('Bearer ') ||
      data.authorization.length <= 7 ||
      typeof data.expiresAt !== 'string'
    ) {
      return null;
    }

    const expiration = Date.parse(data.expiresAt);

    if (!Number.isFinite(expiration) || expiration <= Date.now()) {
      return null;
    }

    return {
      email: data.email,
      authorization: data.authorization,
      expiresAt: data.expiresAt,
    };
  } catch {
    return null;
  }
}

export function persistSession(session: AuthSession | null): void {
  try {
    if (session === null) {
      window.sessionStorage.removeItem(SESSION_KEY);
      return;
    }

    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
  }
}
