// The HTTP application (F-14 AC-005 to AC-012, F-15 AC-001, AC-006 to AC-007, AC-011 to AC-014, AC-019, AC-025 to
// AC-027, AC-029). It holds the routes and the reply rules. Replies that are not a success carry `{ error }`. The
// analysis, the generation and the log are injected, so tests can count the model calls with a fake. Each route writes
// `route=<route> event=<name> status=<code>` and no brief, reply or error text. Both routes share one vocabulary for
// the refusals and failures: `method-refused` (405), `refused-body` (400) and `failed` (500). A success is `answered`
// on /analyze and `generated` on /generate.

import type { pipeline } from '@sddbuilder/core';
import { Hono, type Context, type MiddlewareHandler } from 'hono';
import type { AnalysisResult } from './analyze.js';
import { readProjectConfig, type BodyResult } from './http/body.js';
import type { GenerationResult } from './generate/service.js';

export interface AppDeps {
  readonly analyze: (config: pipeline.ProjectConfig) => Promise<AnalysisResult>;
  readonly generate: (config: pipeline.ProjectConfig) => Promise<GenerationResult>;
  readonly log: (line: string) => void;
}

type RefusedBody = Extract<BodyResult, { readonly ok: false }>;

const INTERNAL_ERROR = { error: 'Internal error' } as const;

// Any method other than POST is refused with 405 and `Allow: POST` before the route reads the body (F-14 AC-010,
// F-15 AC-025).
function postOnly(log: (line: string) => void, route: string): MiddlewareHandler {
  return async (c, next) => {
    if (c.req.method !== 'POST') {
      log(`route=${route} event=method-refused status=405`);
      return c.json({ error: 'Method not allowed' }, 405, { Allow: 'POST' });
    }
    await next();
  };
}

// The body read and parsed as a project config. A body that cannot be read, or a parse that throws, is an unexpected
// error and gives `undefined`, so the route answers it with the generic 500 and its own log line.
async function readBody(c: Context): Promise<BodyResult | undefined> {
  try {
    return readProjectConfig(await c.req.text());
  } catch {
    return undefined;
  }
}

// A body that is not a valid project config: 400 with the error, and the parser's problems when there are any.
function refuseBody(c: Context, body: RefusedBody) {
  return body.problems === null
    ? c.json({ error: body.error }, 400)
    : c.json({ error: body.error, problems: body.problems }, 400);
}

export function createApp(deps: AppDeps): Hono {
  const { log } = deps;
  const app = new Hono();

  app.use('/analyze', postOnly(log, '/analyze'));

  app.post('/analyze', async (c) => {
    const body = await readBody(c);
    if (body === undefined) {
      log('route=/analyze event=failed status=500');
      return c.json(INTERNAL_ERROR, 500);
    }
    if (!body.ok) {
      log('route=/analyze event=refused-body status=400');
      return refuseBody(c, body);
    }
    // One analysis, one model call at most (AC-017). The reply carries the findings and the review, nothing else.
    // An error that escapes the analysis is answered with a generic message, so no part of its text reaches the
    // client (AC-018, AC-019).
    try {
      const result = await deps.analyze(body.config);
      log('route=/analyze event=answered status=200');
      return c.json({ findings: result.findings, review: result.review }, 200);
    } catch {
      log('route=/analyze event=failed status=500');
      return c.json(INTERNAL_ERROR, 500);
    }
  });

  app.use('/generate', postOnly(log, '/generate'));

  // The reply carries the zip or the problems and nothing else (F-15 AC-029).
  app.post('/generate', async (c) => {
    const body = await readBody(c);
    if (body === undefined) {
      log('route=/generate event=failed status=500');
      return c.json(INTERNAL_ERROR, 500);
    }
    if (!body.ok) {
      log('route=/generate event=refused-body status=400');
      return refuseBody(c, body);
    }
    let result: GenerationResult;
    try {
      result = await deps.generate(body.config);
    } catch {
      log('route=/generate event=failed status=500');
      return c.json(INTERNAL_ERROR, 500);
    }
    switch (result.kind) {
      case 'zip':
        log('route=/generate event=generated status=200');
        return c.body(new Uint8Array(result.bytes), 200, {
          'Content-Type': 'application/zip',
          'Content-Disposition': 'attachment; filename="sddbuilder-project.zip"',
        });
      case 'refused':
        log('route=/generate event=refused status=422');
        return c.json({ error: 'The project config cannot be generated', problems: result.problems }, 422);
      case 'unavailable':
        log('route=/generate event=unavailable status=503');
        return c.json({ error: 'Generation is not configured' }, 503);
      case 'bad-reply':
        log('route=/generate event=bad-reply status=502');
        return c.json({ error: 'The generated files did not pass the checks', problems: result.problems }, 502);
      case 'provider-error':
        log('route=/generate event=provider-error status=502');
        return c.json({ error: 'Generation failed' }, 502);
    }
  });

  app.notFound((c) => c.json({ error: 'Not found' }, 404));

  return app;
}
