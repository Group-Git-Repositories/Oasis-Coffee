interface AttemptRecord {
  count: number;
  resetAt: number;
}

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const DEFAULT_MAX_ATTEMPTS = 7;
const MAX_TRACKED_KEYS = 10_000;

const globalForRateLimit = globalThis as unknown as {
  loginAttempts: Map<string, AttemptRecord> | undefined;
};

const attempts = globalForRateLimit.loginAttempts ?? new Map<string, AttemptRecord>();
globalForRateLimit.loginAttempts = attempts;

function pruneExpiredAttempts(now: number): void {
  if (attempts.size < 250) return;
  for (const [k, record] of attempts.entries()) {
    if (now > record.resetAt) {
      attempts.delete(k);
    }
  }
  // Hard cap to prevent unbounded memory growth under spray attacks
  if (attempts.size >= MAX_TRACKED_KEYS) {
    const oldestKey = attempts.keys().next().value;
    if (oldestKey !== undefined) {
      attempts.delete(oldestKey);
    }
  }
}

export function checkLoginRateLimit(
  key: string,
  maxAttempts = DEFAULT_MAX_ATTEMPTS
): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const record = attempts.get(key);

  if (!record || now > record.resetAt) {
    if (record) attempts.delete(key);
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (record.count >= maxAttempts) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((record.resetAt - now) / 1000),
    };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordFailedLogin(key: string): void {
  const now = Date.now();
  pruneExpiredAttempts(now);
  const record = attempts.get(key);

  if (!record || now > record.resetAt) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    record.count += 1;
    attempts.set(key, record);
  }
}

export function clearLoginAttempts(key: string): void {
  attempts.delete(key);
}
