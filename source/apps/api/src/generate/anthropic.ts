// The generation call to the Anthropic Messages API (F-15 AC-020, AC-021). One call per attempt, with fixed limits:
// `max_tokens` 32000 and a 300-second timeout per attempt. The SDK's own retries stay on. The call itself is the shared
// `sendMessage` (anthropic/messages.ts).

import { sendMessage, type MessageCallParams, type MessagesClient, type ModelReply } from '../anthropic/messages.js';
import type { GenerationRequest } from './prompt.js';

export const GENERATION_MAX_TOKENS = 32000;
export const GENERATION_TIMEOUT_MS = 300_000;

export function generationCallParams(model: string, request: GenerationRequest): MessageCallParams {
  return {
    body: {
      model,
      max_tokens: GENERATION_MAX_TOKENS,
      system: request.prompt,
      messages: [{ role: 'user', content: request.content }],
    },
    options: { timeout: GENERATION_TIMEOUT_MS },
  };
}

// Makes one generation call. A thrown error is not caught here: the caller decides what a failed call means.
export function callGeneration(
  client: MessagesClient,
  model: string,
  request: GenerationRequest,
): Promise<ModelReply> {
  return sendMessage(client, generationCallParams(model, request));
}
