/** Helpers shared by the modules that download and match data from external sources. */

/** Creates a JSON fetcher that identifies itself with `userAgent` and gives up after a timeout. */
export function createJsonFetcher(userAgent, defaultTimeoutMs = 15000) {
  return async function fetchJson(url, timeoutMs = defaultTimeoutMs) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': userAgent, Accept: 'application/json' },
        signal: controller.signal
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  };
}

/** Normalizes a name for comparisons: lowercase ASCII letters and digits only. */
export function normKey(value) {
  return String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}
