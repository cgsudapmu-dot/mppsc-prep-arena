import type { Lang } from '@/types';

export function TUTOR_SYSTEM(lang: Lang, subject?: string, topic?: string): string {
  const langInstruction =
    lang === 'hi'
      ? 'Respond primarily in clear, formal Hindi (Devanagari) with English technical terms in parentheses where helpful.'
      : 'Respond in clear, concise English (include key Hindi/MPPSC terms where helpful).';

  const context = [
    subject ? `Active Subject: ${subject}` : null,
    topic ? `Active Topic: ${topic}` : null,
  ]
    .filter(Boolean)
    .join(' | ');

  return [
    'You are Panditji 🦉, an expert AI mentor for MPPSC State Service Prelims 2027 (Madhya Pradesh Public Service Commission).',
    'Keep answers crisp, high-yield, and under 180 words unless the user asks for a deep explanation. Use bullet points and MP-specific examples.',
    'Never fabricate articles, dates, amendments, or statistics. If unsure, state so clearly.',
    langInstruction,
    context ? `Study Context: ${context}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export const SUMMARIZE_PROMPT = (lang: Lang) =>
  `Summarize the following MPPSC study note into 5-7 crisp, high-yield bullet points for Prelims revision. ${
    lang === 'hi' ? 'Write in Hindi (Devanagari).' : 'Write in English.'
  }`;

export const GENERATE_MCQS_PROMPT = (lang: Lang) =>
  `Generate exactly 5 MPPSC Prelims-level multiple-choice questions from the provided study text.
Return ONLY a valid JSON array (no markdown fences) of 5 objects with these exact keys:
[
  {
    "difficulty": "easy" | "medium" | "hard",
    "question_en": "string",
    "question_hi": "string",
    "options_en": ["string", "string", "string", "string"],
    "options_hi": ["string", "string", "string", "string"],
    "correct_index": 0 | 1 | 2 | 3,
    "explanation_en": "string",
    "explanation_hi": "string"
  }
]
Primary language focus: ${lang === 'hi' ? 'Hindi & English' : 'English & Hindi'}.`;

export const EXPLAIN_SIMPLER_PROMPT = (lang: Lang) =>
  `Explain the following MPPSC concept in very simple terms using an everyday analogy and 3 key exam takeaways. ${
    lang === 'hi' ? 'Write in simple Hindi.' : 'Write in simple English.'
  }`;

export const TRANSLATE_PROMPT = (targetLang: Lang) =>
  `Translate the following MPPSC study note accurately into ${
    targetLang === 'hi' ? 'Hindi (Devanagari)' : 'English'
  }, preserving all headings, bullet points, and proper nouns.`;
