const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;
const MAX_TRACKED = 5000;

const hits = new Map<string, { count: number; resetAt: number }>();

/**
 * Fixed-window limit per client, held in memory. Each server instance counts
 * separately and a restart clears it, so this slows abuse rather than stopping
 * a distributed attack. Move the counter to a shared store if that is needed.
 *
 * Returns the seconds to wait when the client is over the limit, otherwise 0.
 */
export function rateLimit(client: string, now = Date.now()): number {
  const entry = hits.get(client);
  if (entry && entry.resetAt > now) {
    entry.count += 1;
    return entry.count > MAX_REQUESTS ? Math.ceil((entry.resetAt - now) / 1000) : 0;
  }

  if (hits.size >= MAX_TRACKED) {
    for (const [key, value] of hits) if (value.resetAt <= now) hits.delete(key);
    // Still full of live entries: drop the oldest so memory stays bounded.
    if (hits.size >= MAX_TRACKED) hits.delete(hits.keys().next().value!);
  }
  hits.delete(client);
  hits.set(client, { count: 1, resetAt: now + WINDOW_MS });
  return 0;
}

/** Client address as set by the hosting proxy (Vercel overwrites this header, so it can be trusted there). */
export function clientAddress(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}
