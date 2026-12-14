export const MODELS = {
  fast: 'google/gemini-2.5-flash-lite',
  cheap: 'meta-llama/llama-3.3-70b-instruct',
  smart: 'openai/gpt-4o-mini',
  search: 'perplexity/sonar',
  vision: 'google/gemini-2.5-flash-lite',
} as const;

export const FALLBACK_CHAIN: string[] = [
  'google/gemini-2.5-flash-lite',
  'openai/gpt-4o-mini',
  'meta-llama/llama-3.3-70b-instruct',
  'openrouter/auto',
];

export const VISION_FALLBACK_CHAIN: string[] = [
  'google/gemini-2.5-flash-lite',
  'openai/gpt-4o-mini',
];

export type ModelKey = keyof typeof MODELS;

export interface ChatMessageInput {
  role: 'user' | 'assistant' | 'system';
  content:
    | string
    | Array<{ type: 'text'; text: string } | { type: 'image_url'; image_url: { url: string } }>;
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
  temperature = 0.3,
  maxTokens = 700,
}: ChatOptions): Promise<Response> {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('OPENROUTER_API_KEY is not configured');
  }

  const hasImages = messages.some((m) => Array.isArray(m.content));
  const pool = hasImages ? VISION_FALLBACK_CHAIN : FALLBACK_CHAIN;
  const candidates = [model, ...pool.filter((m) => m !== model)];

  const allMessages: ChatMessageInput[] = systemPrompt
    ? [{ role: 'system', content: systemPrompt }, ...messages]
    : messages;

  let lastError = 'OpenRouter request failed';

  for (const candidate of candidates) {
    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
          'X-Title': 'MPPSC Prep Arena',
        },
        body: JSON.stringify({
          model: candidate,
          messages: allMessages,
          stream,
          temperature,
          max_tokens: maxTokens,
        }),
      });

      if (response.ok) {
        return response;
      }

      lastError = `OpenRouter (${candidate}) ${response.status}: ${await response.text()}`;
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
    }
  }

  throw new Error(lastError);
}
