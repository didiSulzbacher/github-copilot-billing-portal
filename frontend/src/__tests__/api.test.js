import { vi, describe, test, expect, beforeEach } from 'vitest';

// Stub global fetch before importing the module under test
vi.stubGlobal('fetch', vi.fn());

const { fetchBillingSummary } = await import('../api.js');

describe('apiFetch', () => {
  beforeEach(() => {
    fetch.mockReset();
  });

  test('returns parsed JSON on a successful response', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ total_seats: 42 }),
    });
    const result = await fetchBillingSummary('my-org');
    expect(result).toEqual({ total_seats: 42 });
  });

  test('throws with the error message from the response body', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
      statusText: 'Unauthorized',
      json: async () => ({ error: 'Bad credentials' }),
    });
    await expect(fetchBillingSummary('my-org')).rejects.toThrow('Bad credentials');
  });

  test('falls back to statusText when the response body has no error field', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error',
      json: async () => { throw new Error('not JSON'); },
    });
    await expect(fetchBillingSummary('my-org')).rejects.toThrow('Internal Server Error');
  });

  test('throws "Request timed out" when the AbortController fires', async () => {
    vi.useFakeTimers();
    fetch.mockImplementation((_url, { signal }) =>
      new Promise((_resolve, reject) => {
        signal.addEventListener('abort', () => {
          const err = new Error('The operation was aborted.');
          err.name = 'AbortError';
          reject(err);
        });
      })
    );

    // Attach the rejection handler before advancing timers so the rejection is never unhandled
    const assertion = expect(fetchBillingSummary('my-org')).rejects.toThrow('Request timed out');
    await vi.advanceTimersByTimeAsync(11_000);
    await assertion;
    vi.useRealTimers();
  });
});
