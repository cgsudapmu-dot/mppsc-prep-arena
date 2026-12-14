import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { chat, MODELS } from '@/lib/openrouter';

const rateMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const entry = rateMap.get(userId);
  if (!entry || now > entry.resetAt) {
    rateMap.set(userId, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 30) return false;
  entry.count += 1;
  return true;
}

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!checkRateLimit(user.id)) {
      return NextResponse.json({ error: 'Rate limit exceeded (30 req/min)' }, { status: 429 });
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('token_budget_month, token_used_month')
      .eq('id', user.id)
      .single();

    if (
      profile &&
      profile.token_used_month >= profile.token_budget_month
    ) {
      return NextResponse.json(
        { error: 'Monthly AI token budget exceeded' },
        { status: 402 }
      );
    }

    const body = (await req.json()) as {
      messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>;
      model?: string;
      systemPrompt?: string;
      threadId?: string;
    };

    const model = body.model || MODELS.fast;
    // Trim conversation history to last 10 messages to save tokens and speed up responses
    const messages = (body.messages ?? []).slice(-10);
    const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');

    if (body.threadId && lastUserMsg) {
      await supabase.from('chat_messages').insert({
        thread_id: body.threadId,
        role: 'user',
        content: typeof lastUserMsg.content === 'string' ? lastUserMsg.content : JSON.stringify(lastUserMsg.content),
      });

      if (messages.length <= 1 && typeof lastUserMsg.content === 'string') {
        await supabase
          .from('chat_threads')
          .update({ title: lastUserMsg.content.slice(0, 60) })
          .eq('id', body.threadId)
          .eq('user_id', user.id);
      }
    }

    const openRouterRes = await chat({
      model,
      messages,
      systemPrompt: body.systemPrompt,
      stream: true,
      maxTokens: 900,
    });

    const reader = openRouterRes.body?.getReader();
    if (!reader) {
      return NextResponse.json({ error: 'No stream from OpenRouter' }, { status: 502 });
    }

    const encoder = new TextEncoder();
    const decoder = new TextDecoder();
    let fullAssistantText = '';

    const stream = new ReadableStream({
      async start(controller) {
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            const chunk = decoder.decode(value, { stream: true });
            controller.enqueue(encoder.encode(chunk));

            const lines = chunk.split('\n');
            for (const line of lines) {
              if (!line.startsWith('data: ')) continue;
              const payload = line.slice(6).trim();
              if (payload === '[DONE]') continue;
              try {
                const parsed = JSON.parse(payload);
                const delta = parsed.choices?.[0]?.delta?.content;
                if (typeof delta === 'string') {
                  fullAssistantText += delta;
                }
              } catch {
                // Ignore partial SSE JSON chunks
              }
            }
          }

          // Persist assistant response + approximate token usage
          const approxTokensIn = Math.ceil(
            messages.reduce((acc, m) => acc + String(m.content).length, 0) / 4
          );
          const approxTokensOut = Math.ceil(fullAssistantText.length / 4);

          if (body.threadId && fullAssistantText) {
            await supabase.from('chat_messages').insert({
              thread_id: body.threadId,
              role: 'assistant',
              content: fullAssistantText,
              tokens_in: approxTokensIn,
              tokens_out: approxTokensOut,
            });
          }

          if (profile) {
            await supabase
              .from('profiles')
              .update({
                token_used_month:
                  profile.token_used_month + approxTokensIn + approxTokensOut,
              })
              .eq('id', user.id);
          }

          controller.close();
        } catch (err) {
          controller.error(err);
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
