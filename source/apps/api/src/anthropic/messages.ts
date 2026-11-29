// The shared part of the calls to the Anthropic Messages API: the client shape the API depends on, and the reply as the
// API consumes it (its text and stop reason). The review (review/anthropic.ts) and the generation (generate/anthropic.ts)
// set their own limits and retry policy and send through `sendMessage`. The client is passed in, so the calls are tested
// with a fake and no test reaches the network.

import type Anthropic from '@anthropic-ai/sdk';

export interface MessagesClient {
  messages: {
    create(
      body: Anthropic.MessageCreateParamsNonStreaming,
      options?: Anthropic.RequestOptions,
    ): Promise<Anthropic.Message>;
  };
}

export interface ModelReply {
  readonly text: string;
  readonly stopReason: Anthropic.Message['stop_reason'];
}

export interface MessageCallParams {
  readonly body: Anthropic.MessageCreateParamsNonStreaming;
  readonly options: Anthropic.RequestOptions;
}

// Makes one call and returns the text blocks of the reply, joined, and its stop reason. A thrown error is not caught
// here: the caller decides what a failed call means.
export async function sendMessage(client: MessagesClient, params: MessageCallParams): Promise<ModelReply> {
  const message = await client.messages.create(params.body, params.options);
  const text = message.content.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('');
  return { text, stopReason: message.stop_reason };
}
