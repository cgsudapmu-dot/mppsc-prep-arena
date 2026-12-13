export const MODELS = {
  fast: 'google/gemini-flash-1.5',
  cheap: 'meta-llama/llama-3.2-3b-instruct',
  smart: 'anthropic/claude-3.5-haiku',
  search: 'perplexity/llama-3.1-sonar-small-128k-online',
  vision: 'google/gemini-flash-1.5',
} as const;

export type ModelKey = keyof typeof MODELS;

export interface ChatMessageInput {
  role: 'user' | 'assistant' | 'system';
  content: string | Array<{ type: 'text'; text: string } | { type: 'image_url'; image_url: { url: string } }>;
}

export interface ChatOptions {
  model?: string;
  messages: ChatMessageInput[];
  systemPrompt?: string;
  stream?: boolean;
  temperature?: number;
  maxTokens?: number;
}

export async function chat({
  model = MODELS.fast,
  messages,
  systemPrompt,
  stream = false,
  temperature = 0.4,
  maxTokens = 2048,
}: ChatOptions): Promise<Response> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error('OPENROUTER_API_KEY is not configured');
  }

  const allMessages: ChatMessageInput[] = systemPrompt
    ? [{ role: 'system', content: systemPrompt }, ...messages]
    : messages;

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
      'X-Title': 'MPPSC Prep Arena',
    },
    body: JSON.stringify({
      model,
      messages: allMessages,
      stream,
      temperature,
      max_tokens: maxTokens,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`OpenRouter error (${response.status}): ${errText}`);
  }

  return response;
}
