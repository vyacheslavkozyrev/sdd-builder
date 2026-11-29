// The review call to the Anthropic Messages API (F-06 AC-008, AC-009, decision 37 (c)). One call per analysis, with
// fixed limits: `max_tokens` 8192, a 60-second timeout per attempt and no SDK retry. The call itself is the shared
// `sendMessage` (anthropic/messages.ts).

import { sendMessage, type MessageCallParams, type MessagesClient, type ModelReply } from '../anthropic/messages.js';
import type { ReviewRequest } from './prompt.js';

export const REVIEW_MAX_TOKENS = 8192;
export const REVIEW_TIMEOUT_MS = 60_000;

export function reviewCallParams(model: string, request: ReviewRequest): MessageCallParams {
  return {
    body: {
      model,
      max_tokens: REVIEW_MAX_TOKENS,
      system: request.prompt,
      messages: [{ role: 'user', content: request.content }],
    },
    options: { timeout: REVIEW_TIMEOUT_MS, maxRetries: 0 },
  };
}

// Makes the one review call. A thrown error is not caught here: the caller decides what a failed call means.
export function callReview(client: MessagesClient, model: string, request: ReviewRequest): Promise<ModelReply> {
  return sendMessage(client, reviewCallParams(model, request));
}
