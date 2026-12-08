/**
 * Bounded wait for a staging deployment to propagate (docs/21 §5).
 *
 * Right after `wrangler deploy`, Cloudflare may still serve the previous version, or a new
 * workers.dev hostname may not resolve yet. This polls one probe until the deployed `_headers`
 * report the expected source commit (X-Staging-Build), up to a fixed number of attempts.
 * It only decides WHEN the acceptance checks start; it never retries or relaxes the checks.
 */
export type Probe = () => Promise<{ status: number; build: string | null }>;

export type ReadinessResult = { ready: boolean; attempts: number; last: string };

export async function waitForBuild(options: {
  probe: Probe;
  expected: string;
  attempts?: number;
  delayMs?: number;
  sleep?: (ms: number) => Promise<void>;
  log?: (line: string) => void;
}): Promise<ReadinessResult> {
  const attempts = Math.min(Math.max(options.attempts ?? 12, 1), 30);
  const delayMs = Math.min(Math.max(options.delayMs ?? 10_000, 0), 30_000);
  const sleep = options.sleep ?? ((ms: number) => new Promise((r) => setTimeout(r, ms)));
  let last = 'no attempt';
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    let status = 0;
    let build: string | null = null;
    try {
      ({ status, build } = await options.probe());
    } catch (error) {
      last = `error ${String((error as Error).message)}`;
    }
    if (status === 200 && build === options.expected)
      return { ready: true, attempts: attempt, last };
    if (status) last = `status ${status}, build ${build ?? 'none'}`;
    options.log?.(`readiness ${attempt}/${attempts}: ${last}`);
    if (attempt < attempts) await sleep(delayMs);
  }
  return { ready: false, attempts, last };
}
