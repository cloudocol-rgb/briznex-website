/** Deterministic synthetic data and a configurable test environment. No real personal data. */
import type { Env } from '../../src/config.ts';
import { handleRequest, handleScheduled, type Deps } from '../../src/handler.ts';
import type { NotificationMessage, NotificationProvider } from '../../src/notifications.ts';
import { REGISTRATION_PATH } from '../../src/contract.ts';
import { createTestDb, type TestDb } from './d1-sqlite.ts';

export const ORIGIN = 'http://localhost:4191';
export const URL_ = `http://localhost:8787${REGISTRATION_PATH}`;

export function localEnv(db: TestDb, overrides: Partial<Env> = {}): Env {
  return {
    DB: db,
    ENVIRONMENT: 'local',
    REGISTRATION_OPEN: 'true',
    ALLOWED_ORIGINS: ORIGIN,
    TURNSTILE_MODE: 'simulated',
    TURNSTILE_ACTION: 'early_access',
    PRIVACY_NOTICE_VERSION: 'draft-unapproved',
    CONSENT_WORDING_VERSION: 'draft-unapproved',
    PRIVACY_DECISIONS_APPROVED: 'false',
    FORM_VERSION: 'ea-1',
    NOTIFY_PROVIDER: 'simulated',
    NOTIFY_RECIPIENT: 'registrations@example.invalid',
    NOTIFY_MAX_ATTEMPTS: '3',
    NOTIFY_BACKOFF_BASE_SECONDS: '60',
    NOTIFY_BACKOFF_MAX_SECONDS: '3600',
    NOTIFY_LEASE_SECONDS: '120',
    NOTIFY_BATCH_SIZE: '10',
    RETENTION_REGISTRATION_DAYS: '730',
    RETENTION_NOTIFICATION_DAYS: '30',
    LOCAL_RATE_LIMIT_PER_MINUTE: '1000',
    ...overrides,
  };
}

let counter = 0;
export function token(): string {
  counter += 1;
  return `sim-pass:t${counter}`;
}

export function body(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    fullName: 'Alex Example',
    email: 'alex.example@gmail.com',
    businessName: 'Example Traders',
    businessType: 'wholesaler',
    phone: '',
    challenge: '',
    privacyAcknowledged: true,
    marketingOptIn: false,
    noticeVersion: 'draft-unapproved',
    formVersion: 'ea-1',
    sourcePath: '/early-access',
    website: '',
    turnstileToken: token(),
    ...overrides,
  };
}

export interface Harness {
  db: TestDb;
  env: Env;
  deps: Deps;
  sent: NotificationMessage[];
  waits: Promise<unknown>[];
  clock: { t: number };
  logs: string[];
  post: (
    payload: unknown,
    init?: {
      origin?: string | null;
      headers?: Record<string, string>;
      raw?: string;
      method?: string;
      ip?: string;
    },
  ) => Promise<Response>;
  scheduled: () => Promise<void>;
  settle: () => Promise<void>;
}

export function harness(overrides: Partial<Env> = {}, provider?: NotificationProvider): Harness {
  const db = createTestDb();
  const env = localEnv(db, overrides);
  const clock = { t: Date.parse('2026-12-07T10:00:00.000Z') };
  const sent: NotificationMessage[] = [];
  const waits: Promise<unknown>[] = [];
  let ids = 0;
  const deps: Deps = {
    now: () => new Date(clock.t),
    randomId: () => `00000000-0000-4000-8000-${String(++ids).padStart(12, '0')}`,
    random: () => 0,
    fetch: () => Promise.reject(new Error('network disabled in tests')),
    local: { usedTokens: new Set(), limiterState: new Map(), sentMessages: sent },
    ...(provider ? { provider } : {}),
  };
  const logs: string[] = [];
  const ctx = { waitUntil: (p: Promise<unknown>) => void waits.push(p) };
  return {
    db,
    env,
    deps,
    sent,
    waits,
    clock,
    logs,
    async post(payload, init = {}) {
      const headers = new Headers({
        'Content-Type': 'application/json',
        'CF-Connecting-IP': init.ip ?? '203.0.113.7',
        ...init.headers,
      });
      const origin = init.origin === undefined ? ORIGIN : init.origin;
      if (origin) headers.set('Origin', origin);
      const method = init.method ?? 'POST';
      const req = new Request(URL_, {
        method,
        headers,
        ...(method === 'GET' || method === 'HEAD'
          ? {}
          : { body: init.raw ?? JSON.stringify(payload) }),
      });
      const original = console.log;
      console.log = (line: string) => logs.push(String(line));
      try {
        return await handleRequest(req, env, ctx, deps);
      } finally {
        console.log = original;
      }
    },
    async scheduled() {
      const original = console.log;
      console.log = (line: string) => logs.push(String(line));
      try {
        await handleScheduled(env, deps);
      } finally {
        console.log = original;
      }
    },
    async settle() {
      const original = console.log;
      console.log = (line: string) => logs.push(String(line));
      try {
        while (waits.length) await waits.shift();
      } finally {
        console.log = original;
      }
    },
  };
}

export const count = (db: TestDb, table: string): number =>
  Number((db.raw.prepare(`SELECT count(*) AS n FROM ${table}`).get() as { n: number }).n);
