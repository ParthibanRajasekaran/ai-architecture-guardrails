/**
 * Golden path: the ONE place that may call global fetch (see eslint.config.mjs).
 * Everything else imports `httpGetJson` through a service. It adds the things a
 * raw fetch forgets: a timeout, bounded retries with backoff, and status checks.
 */
export interface HttpOptions {
  timeoutMs?: number;
  retries?: number;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function httpGetJson<T>(url: string, { timeoutMs = 5_000, retries = 2 }: HttpOptions = {}): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
      if (!res.ok) throw new Error(`GET ${url} failed with ${res.status}`);
      return (await res.json()) as T;
    } catch (err) {
      lastError = err;
      if (attempt < retries) await sleep(100 * 2 ** attempt);
    }
  }
  throw lastError;
}
