/**
 * Bounded wait for a staging deployment to propagate (docs/21 §5).
 *
 * Right after `wrangler deploy`, Cloudflare may still serve the previous version, or a new
 * workers.dev hostname may not resolve yet. A rollout reaches edge locations progressively, so for
 * a short window successive requests can be answered by different versions: one matching response
 * is not proof that the rollout has settled. This polls a probe until it reports the expected
 * source commit (X-Staging-Build) on `confirmations` consecutive responses; any mismatch resets the
 * count. The total number of probes stays bounded.
 *
 * It only decides WHEN the acceptance checks start; it never retries or relaxes the checks.
 */
export type Probe = () => Promise<{ status: number; build: string | null; detail?: string }>;

export type ReadinessResult = { ready: boolean; attempts: number; last: string };

export async function waitForBuild(options: {
  probe: Probe;
  expected: string;
  attempts?: number;
  delayMs?: number;
  /** Consecutive matching responses required (1–5, default 1). */
  confirmations?: number;
  /** Pause between confirming probes once the build has been seen (default: delayMs, max 10 s). */
  confirmDelayMs?: number;
  sleep?: (ms: number) => Promise<void>;
  log?: (line: string) => void;
}): Promise<ReadinessResult> {
  const attempts = Math.min(Math.max(options.attempts ?? 12, 1), 30);
  const delayMs = Math.min(Math.max(options.delayMs ?? 10_000, 0), 30_000);
  const confirmations = Math.min(Math.max(options.confirmations ?? 1, 1), 5);
  const confirmDelayMs = Math.min(Math.max(options.confirmDelayMs ?? delayMs, 0), 10_000);
  const sleep = options.sleep ?? ((ms: number) => new Promise((r) => setTimeout(r, ms)));
  let last = 'no attempt';
  let streak = 0;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    let status = 0;
    let build: string | null = null;
    let detail = '';
    try {
      ({ status, build, detail = '' } = await options.probe());
    } catch (error) {
      last = `error ${String((error as Error).message)}`;
    }
    const matched = status === 200 && build === options.expected;
    streak = matched ? streak + 1 : 0;
    if (matched && streak >= confirmations) return { ready: true, attempts: attempt, last };
    if (status)
      last = `status ${status}, build ${build ?? 'none'}${matched ? '' : ` (expected ${options.expected})`}${detail ? `; ${detail}` : ''}`;
    options.log?.(
      `readiness ${attempt}/${attempts}: ${last}` +
        (confirmations > 1 ? `; confirmed ${streak}/${confirmations}` : ''),
    );
    if (attempt < attempts) await sleep(matched ? confirmDelayMs : delayMs);
  }
  return { ready: false, attempts, last };
}
