import { describe, expect, it, vi } from 'vitest';

// The body reader throws, as an unexpected error in the parser would. No public input makes the real parser throw,
// so the reader is replaced for this file only.
vi.mock('../src/http/body.js', () => ({
  readProjectConfig: () => {
    throw new Error('parser broke on secret-brief-text');
  },
}));

const { createApp } = await import('../src/app.js');

function appWithLog() {
  const lines: string[] = [];
  let modelCalls = 0;
  const app = createApp({
    analyze: async () => {
      modelCalls += 1;
      throw new Error('not reached');
    },
    generate: async () => {
      modelCalls += 1;
      throw new Error('not reached');
    },
    log: (line) => lines.push(line),
  });
  return { app, lines, calls: () => modelCalls };
}

describe('F-14 AC-018 F-15 AC-027 a parser that throws is answered with the generic 500 and one log line', () => {
  it.each([
    ['/analyze', 'route=/analyze event=body-unreadable status=500'],
    ['/generate', 'route=/generate event=failed status=500'],
  ])('%s answers 500 Internal error, logs one line and makes no model call', async (route, line) => {
    const { app, lines, calls } = appWithLog();
    const response = await app.request(route, { method: 'POST', body: '{}' });

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: 'Internal error' });
    expect(lines).toEqual([line]);
    expect(calls()).toBe(0);
  });

  it('puts no part of the error text in the reply or the log', async () => {
    const { app, lines } = appWithLog();
    const response = await app.request('/analyze', { method: 'POST', body: '{}' });

    expect(await response.text()).not.toContain('secret-brief-text');
    expect(lines.join('\n')).not.toContain('secret-brief-text');
  });
});
