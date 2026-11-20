// fetch with a time limit: a slow or silent server must never leave the page waiting forever.
export class TimeoutError extends Error {
  constructor(ms: number) {
    super(`Nessuna risposta dal server entro ${Math.round(ms / 1000)} secondi`);
    this.name = 'TimeoutError';
  }
}

export const fetchWithTimeout = async (
  url: string,
  options: RequestInit = {},
  timeoutMs = 10000
): Promise<Response> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (error) {
    if (controller.signal.aborted) throw new TimeoutError(timeoutMs);
    throw error;
  } finally {
    clearTimeout(timer);
  }
};

// Reads a JSON body without throwing on an empty or non-JSON reply.
export const readJson = async <T = Record<string, unknown>>(response: Response): Promise<T | null> => {
  try {
    const text = await response.text();
    return text ? (JSON.parse(text) as T) : null;
  } catch {
    return null;
  }
};
