import { vi, expect, afterEach, beforeEach } from 'vitest';

// Stand-in for the fetchMock removed from vitest-pool-workers: every outbound
// call must have a queued reply, and every queued reply must be consumed.
const replies: { status: number; body: unknown }[] = [];
export const calls: { url: string; body: any }[] = [];

export function reply(status = 200, body: unknown = { ok: true, result: {} }) {
  replies.push({ status, body });
}

beforeEach(() => {
  replies.length = 0;
  calls.length = 0;
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    calls.push({
      url: String(input instanceof Request ? input.url : input),
      body: typeof init?.body === 'string' ? JSON.parse(init.body) : init?.body,
    });
    const next = replies.shift();
    if (!next) throw new Error(`Unexpected fetch: ${String(input)}`);
    return new Response(typeof next.body === 'string' ? next.body : JSON.stringify(next.body), { status: next.status });
  });
});

afterEach(() => {
  expect(replies, 'queued replies never consumed').toHaveLength(0);
  vi.restoreAllMocks();
});
