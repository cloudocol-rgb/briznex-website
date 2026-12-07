/**
 * Briznex early-access registration Worker (WP-07A: local development only).
 * HTTP: POST /api/v1/early-access/registrations. Cron: notification retries and retention.
 */
import type { Env } from './config.ts';
import {
  handleRequest,
  handleScheduled,
  type Deps,
  type ExecutionContextLike,
  type LocalState,
} from './handler.ts';

// Simulation state lives for the life of the isolate (local development only).
const local: LocalState = { usedTokens: new Set(), limiterState: new Map() };

function deps(): Deps {
  return {
    now: () => new Date(),
    randomId: () => crypto.randomUUID(),
    random: Math.random,
    fetch: (input, init) => fetch(input, init),
    local,
  };
}

export default {
  fetch(request: Request, env: Env, ctx: ExecutionContextLike): Promise<Response> {
    return handleRequest(request, env, ctx, deps());
  },
  scheduled(_controller: unknown, env: Env, ctx: ExecutionContextLike): void {
    ctx.waitUntil(handleScheduled(env, deps()));
  },
};
