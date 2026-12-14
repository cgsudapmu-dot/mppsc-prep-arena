import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { chat, MODELS } from '@/lib/openrouter';

export async function POST() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [{ data: notes }, { data: subjects }, { data: topics }] = await Promise.all([
      supabase.from('notes').select('id, title, content_text').eq('user_id', user.id),
      supabase.from('subjects').select('id, code, name_en'),
      supabase.from('topics').select('id, subject_id, code, name_en'),
    ]);

    if (!notes || notes.length === 0) {
      return NextResponse.json({ assignments: {}, folders: [] });
    }

    const subjectList = (subjects ?? []).map((s) => `${s.code}: ${s.name_en}`).join('\n');
    const topicList = (topics ?? []).slice(0, 75).map((t) => `${t.code}: ${t.name_en}`).join('\n');
    const noteList = notes
      .map((n) => `ID=${n.id} | Title="${n.title}" | Text="${(n.content_text || '').slice(0, 180)}"`)
      .join('\n');

    const prompt = `Classify each MPPSC study note into the best matching Subject and Topic from the lists below.
Return ONLY a valid JSON array (no markdown fences):
[{"id":"note_uuid","subject_code":"CODE","topic_code":"CODE","folder":"Subject · Topic"}]

Subjects:
${subjectList}

Topics:
${topicList}

Notes:
${noteList}`;

    const aiRes = await chat({
      model: MODELS.fast,
      messages: [{ role: 'user', content: prompt }],
      stream: false,
      maxTokens: 900,
    });

    const aiJson = await aiRes.json();
    const raw = (aiJson.choices?.[0]?.message?.content ?? '')
      .replace(/```json\s*|\s*```/g, '')
      .trim();

    const parsed = JSON.parse(raw) as Array<{
      id: string;
      subject_code?: string;
      topic_code?: string;
      folder: string;
    }>;

    const subMap = new Map((subjects ?? []).map((s) => [s.code, s.id]));
    const topMap = new Map((topics ?? []).map((t) => [t.code, t.id]));

    const assignments: Record<string, string> = {};
    const folderSet = new Set<string>();

    for (const item of parsed) {
      if (!item.id || !item.folder) continue;
      assignments[item.id] = item.folder;
      folderSet.add(item.folder);

      const subject_id = item.subject_code ? subMap.get(item.subject_code) ?? null : null;
      const topic_id = item.topic_code ? topMap.get(item.topic_code) ?? null : null;
      if (subject_id || topic_id) {
        await supabase
          .from('notes')
          .update({ subject_id, topic_id })
          .eq('id', item.id)
          .eq('user_id', user.id);
      }
    }

    return NextResponse.json({
      assignments,
      folders: Array.from(folderSet),
      count: Object.keys(assignments).length,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Auto-arrange failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
