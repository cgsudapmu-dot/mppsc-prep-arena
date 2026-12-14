import { NextResponse } from 'next/server';
import { createClient, createServiceClient } from '@/lib/supabase/server';
import { chat, MODELS } from '@/lib/openrouter';
import {
  EXPLAIN_SIMPLER_PROMPT,
  GENERATE_MCQS_PROMPT,
  SUMMARIZE_PROMPT,
  TRANSLATE_PROMPT,
} from '@/lib/prompts';
import type { Lang } from '@/types';

export async function POST(
  req: Request,
  context: { params: Promise<{ action: string }> }
) {
  try {
    const { action } = await context.params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('lang, token_budget_month, token_used_month')
      .eq('id', user.id)
      .single();

    if (profile && profile.token_used_month >= profile.token_budget_month) {
      return NextResponse.json(
        { error: 'Monthly AI token budget exceeded' },
        { status: 402 }
      );
    }

    const body = (await req.json()) as {
      text: string;
      lang?: Lang;
      targetLang?: Lang;
      subjectId?: string;
      topicId?: string;
    };

    const lang: Lang = body.lang ?? (profile?.lang as Lang) ?? 'en';
    let systemPrompt = '';

    switch (action) {
      case 'summarize':
        systemPrompt = SUMMARIZE_PROMPT(lang);
        break;
      case 'generate-mcqs':
        systemPrompt = GENERATE_MCQS_PROMPT(lang);
        break;
      case 'explain-simpler':
        systemPrompt = EXPLAIN_SIMPLER_PROMPT(lang);
        break;
      case 'translate':
        systemPrompt = TRANSLATE_PROMPT(body.targetLang ?? (lang === 'en' ? 'hi' : 'en'));
        break;
      default:
        return NextResponse.json({ error: 'Unknown AI action' }, { status: 400 });
    }

    const res = await chat({
      model: MODELS.fast,
      systemPrompt,
      messages: [{ role: 'user', content: body.text }],
      stream: false,
      maxTokens: action === 'generate-mcqs' ? 1600 : 800,
    });

    const data = await res.json();
    const content: string = data.choices?.[0]?.message?.content ?? '';
    const tokensUsed: number =
      data.usage?.total_tokens ?? Math.ceil((body.text.length + content.length) / 4);

    if (profile) {
      await supabase
        .from('profiles')
        .update({ token_used_month: profile.token_used_month + tokensUsed })
        .eq('id', user.id);
    }

    if (action === 'generate-mcqs') {
      const cleaned = content.replace(/```json\s*|\s*```/g, '').trim();
      const jsonMatch = cleaned.match(/\[[\s\S]*\]/);
      const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : cleaned) as Array<{
        difficulty?: 'easy' | 'medium' | 'hard';
        question_en: string;
        question_hi?: string;
        options_en: string[];
        options_hi?: string[];
        correct_index: number;
        explanation_en?: string;
        explanation_hi?: string;
      }>;

      const service = createServiceClient();
      let subjectId = body.subjectId;
      if (!subjectId) {
        const { data: firstSub } = await service
          .from('subjects')
          .select('id')
          .limit(1)
          .single();
        subjectId = firstSub?.id;
      }

      if (subjectId && Array.isArray(parsed) && parsed.length > 0) {
        const rows = parsed.map((q) => ({
          subject_id: subjectId,
          topic_id: body.topicId ?? null,
          difficulty: q.difficulty ?? 'medium',
          question_en: q.question_en,
          question_hi: q.question_hi ?? null,
          options_en: q.options_en,
          options_hi: q.options_hi ?? null,
          correct_index: Math.max(0, Math.min(3, Number(q.correct_index) || 0)),
          explanation_en: q.explanation_en ?? null,
          explanation_hi: q.explanation_hi ?? null,
          source: 'ai_tutor',
          ai_generated: true,
        }));

        const { data: inserted, error: insErr } = await service
          .from('mcqs')
          .insert(rows)
          .select();

        const finalMcqs = inserted && inserted.length > 0 ? inserted : rows;
        let quizId: string | null = null;

        if (inserted && inserted.length > 0) {
          const { data: quizRow } = await supabase
            .from('quizzes')
            .insert({
              user_id: user.id,
              type: 'topic',
              subject_id: subjectId,
              topic_id: body.topicId ?? null,
              mcq_ids: inserted.map((m) => m.id),
              max_score: inserted.length,
            })
            .select('id')
            .single();
          quizId = quizRow?.id ?? null;
        }

        if (insErr) {
          return NextResponse.json({ mcqs: finalMcqs, quizId, warning: insErr.message });
        }
        return NextResponse.json({ mcqs: finalMcqs, quizId });
      }

      return NextResponse.json({ mcqs: parsed, quizId: null });
    }

    return NextResponse.json({ result: content });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
