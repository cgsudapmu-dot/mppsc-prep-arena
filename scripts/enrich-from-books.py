import json
import os
import re
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
import pymupdf

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENV_PATH = os.path.join(ROOT_DIR, '.env.local')
BOOKS_DIR = os.path.join(ROOT_DIR, 'Books')

FALLBACK_MODELS = [
    'openai/gpt-4o-mini',
    'google/gemini-2.0-flash-001',
    'meta-llama/llama-3.3-70b-instruct:free',
]

SUBJECT_BOOK_MAP = {
    'MP_HISTORY_CULTURE': ['849062017-unit-1.pdf', '977503815-Sample-UNIT-1.pdf', '856091961-History-IT.pdf'],
    'INDIA_HISTORY': ['856091961-History-IT.pdf', 'Indian_independence_movement.pdf', '445832838-2000-MCQs-of-History-with-Explaination-By-GrabCSE-442-653.pdf'],
    'MP_GEOGRAPHY': ['817890113-BOOKLET-2025-Unit-4-MP-Geography.pdf'],
    'INDIA_WORLD_GEOGRAPHY': ['704578150-Mppsc-Pre-Solved-Paper-1990-2023.pdf', '665805354-Book-MPPSC-Prelims-Solved-Paper.pdf'],
    'MP_POLITY_ECONOMY': ['817890141-BOOKLET-2025-Unit-5-MP-Polity.pdf'],
    'INDIA_POLITY_ECONOMY': ['704578150-Mppsc-Pre-Solved-Paper-1990-2023.pdf', '665805354-Book-MPPSC-Prelims-Solved-Paper.pdf'],
    'CONSTITUTIONAL_BODIES': ['817890141-BOOKLET-2025-Unit-5-MP-Polity.pdf', '704578150-Mppsc-Pre-Solved-Paper-1990-2023.pdf'],
    'SCIENCE_TECH': ['817890088-BOOKLET-2025-UNIT-7-INSTITUTIONS-SATELLITE-ENV-DM.pdf'],
    'ICT': ['856091961-History-IT.pdf', '817890088-BOOKLET-2025-UNIT-7-INSTITUTIONS-SATELLITE-ENV-DM.pdf'],
    'CURRENT_AFFAIRS': ['704578150-Mppsc-Pre-Solved-Paper-1990-2023.pdf'],
    'APTITUDE': ['665805354-Book-MPPSC-Prelims-Solved-Paper.pdf'],
    'HINDI_COMPREHENSION': ['440087252-MPPSC-Prelims-2019-15-FULL-TEST-SERIES-With-Answerr-IN-HINDI-By-Rudra-IAS-pdf.pdf'],
}

PYQ_BOOKS = [
    '704578150-Mppsc-Pre-Solved-Paper-1990-2023.pdf',
    '665805354-Book-MPPSC-Prelims-Solved-Paper.pdf',
]


def load_env():
    env = {}
    with open(ENV_PATH, 'r', encoding='utf-8') as f:
        for line in f:
            line = line.strip()
            if '=' in line and not line.startswith('#'):
                k, v = line.split('=', 1)
                env[k.strip()] = v.strip().strip('"').strip("'")
    return env


def index_books():
    print('Indexing PDF books from:', BOOKS_DIR)
    book_pages = {}
    for fname in sorted(os.listdir(BOOKS_DIR)):
        if not fname.lower().endswith('.pdf'):
            continue
        path = os.path.join(BOOKS_DIR, fname)
        try:
            doc = pymupdf.open(path)
            pages = []
            for i, page in enumerate(doc):
                txt = page.get_text('text') or ''
                txt = re.sub(r'\s+', ' ', txt).strip()
                if len(txt) > 120:
                    pages.append((i + 1, txt))
            book_pages[fname] = pages
            print(f'  Indexed {fname}: {len(pages)} text pages')
        except Exception as e:
            print(f'  Skipped {fname}: {e}')
    return book_pages


def find_relevant_excerpts(topic, subject_code, book_pages, max_chars=7500):
    raw_terms = f"{topic.get('name_en', '')} {topic.get('description_en', '')}".lower()
    stopwords = {'and', 'the', 'of', 'in', 'to', 'for', 'with', 'major', 'indian', 'india', 'madhya', 'pradesh', 'mp', 'unit', 'system'}
    keywords = [w for w in re.findall(r'[a-z0-9]{3,}', raw_terms) if w not in stopwords]
    if not keywords:
        keywords = re.findall(r'[a-z0-9]{3,}', topic.get('name_en', '').lower())

    candidate_books = list(dict.fromkeys(SUBJECT_BOOK_MAP.get(subject_code, []) + PYQ_BOOKS))
    scored = []
    for bname in candidate_books:
        pages = book_pages.get(bname, [])
        weight = 1.5 if bname in SUBJECT_BOOK_MAP.get(subject_code, []) else 1.0
        for pno, txt in pages:
            low = txt.lower()
            hits = sum(low.count(kw) for kw in keywords)
            if hits > 0:
                distinct = sum(1 for kw in keywords if kw in low)
                score = (distinct * 4 + min(hits, 12)) * weight
                scored.append((score, bname, pno, txt))

    scored.sort(key=lambda x: x[0], reverse=True)
    selected = []
    total = 0
    for _, bname, pno, txt in scored[:8]:
        snippet = txt[:1400]
        entry = f'[{bname} p.{pno}] {snippet}'
        if total + len(entry) > max_chars:
            break
        selected.append(entry)
        total += len(entry)
    return '\n\n'.join(selected)


def call_openrouter(api_key, prompt):
    for model in FALLBACK_MODELS:
        req_body = {
            'model': model,
            'messages': [
                {
                    'role': 'system',
                    'content': (
                        'You are an expert MPPSC State Service Prelims faculty. '
                        'Synthesize exhaustive, factual, exam-ready study notes from the provided MPPSC book excerpts. '
                        'Return ONLY valid JSON with keys "notes_en" and "notes_hi".'
                    ),
                },
                {'role': 'user', 'content': prompt},
            ],
            'temperature': 0.25,
            'max_tokens': 4500,
        }
        if 'gpt' in model or 'gemini' in model:
            req_body['response_format'] = {'type': 'json_object'}
        payload = json.dumps(req_body).encode('utf-8')

        req = urllib.request.Request(
            'https://openrouter.ai/api/v1/chat/completions',
            data=payload,
            headers={
                'Authorization': f'Bearer {api_key}',
                'Content-Type': 'application/json',
                'HTTP-Referer': 'https://mppsc-prep-arena.vercel.app',
                'X-Title': 'MPPSC Prep Arena Book Enrichment',
            },
            method='POST',
        )
        try:
            with urllib.request.urlopen(req, timeout=90) as resp:
                body = json.loads(resp.read().decode('utf-8'))
                content = body['choices'][0]['message']['content']
                cleaned = re.sub(r'^```(?:json)?\s*|\s*```$', '', content.strip())
                m = re.search(r'\{[\s\S]*\}', cleaned)
                if m:
                    parsed = json.loads(m.group(0))
                    if parsed.get('notes_en') and parsed.get('notes_hi'):
                        return parsed['notes_en'], parsed['notes_hi'], model
        except Exception:
            time.sleep(1)
            continue
    return None, None, None


def enrich_one(idx, total, topic, env, book_pages):
    sub = topic.get('subjects') or {}
    sub_code = sub.get('code', '')
    sub_name = sub.get('name_en', 'MPPSC General Studies')
    existing_len = len(topic.get('study_notes_en') or '')

    if existing_len >= 2800:
        return f'[{idx}/{total}] SKIP {topic["code"]} (already {existing_len} chars)'

    excerpts = find_relevant_excerpts(topic, sub_code, book_pages)
    prompt = f"""Topic: {topic['name_en']} ({topic.get('name_hi', '')})
Subject: {sub_name}
Syllabus Scope: {topic.get('description_en') or topic['name_en']}

Book & PYQ Excerpts from MPPSC Reference Books:
{excerpts if excerpts else 'Use standard MPPSC Prelims syllabus depth (MP & India specific facts, dates, articles, schemes, PYQs).'}

Write COMPREHENSIVE, DEEP study notes for MPPSC Prelims 2027 so the student does not miss any exam fact on this topic.
Structure BOTH "notes_en" and "notes_hi" using 5 to 6 Markdown `### ` sections:
1. `### Overview & Conceptual Foundation`
2. `### Chronological Timeline & Key Milestones` (include exact years/dates like 1857, 1923, 1956, 2023 in bullet points)
3. `### Core Facts, Personalities, Places & Data` (exhaustive bullet list + Markdown comparison table where helpful)
4. `### Constitutional / Institutional / Geographical Details` (articles, districts, rivers, amendments, or sub-classifications relevant to this topic)
5. `### MPPSC Prelims High-Yield & PYQ Traps` (frequently asked previous-year facts & confusing pairs)

Target length: 4,800–6,500 characters in English and 4,200–5,800 characters in Hindi.
Return ONLY valid JSON: {{"notes_en": "...", "notes_hi": "..."}}"""

    notes_en, notes_hi, used_model = call_openrouter(env['OPENROUTER_API_KEY'], prompt)
    if not notes_en or not notes_hi:
        return f'[{idx}/{total}] FAIL {topic["code"]}'

    patch_url = f"{env['NEXT_PUBLIC_SUPABASE_URL']}/rest/v1/topics?id=eq.{topic['id']}"
    patch_data = json.dumps({
        'study_notes_en': notes_en,
        'study_notes_hi': notes_hi,
    }).encode('utf-8')
    req = urllib.request.Request(
        patch_url,
        data=patch_data,
        headers={
            'apikey': env['SUPABASE_SERVICE_ROLE_KEY'],
            'Authorization': f"Bearer {env['SUPABASE_SERVICE_ROLE_KEY']}",
            'Content-Type': 'application/json',
            'Prefer': 'return=minimal',
        },
        method='PATCH',
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        if resp.status not in (200, 204):
            return f'[{idx}/{total}] DB_ERR {topic["code"]} status={resp.status}'

    return f'[{idx}/{total}] OK {topic["code"]} ({used_model}) en={len(notes_en)} hi={len(notes_hi)}'


def main():
    env = load_env()
    book_pages = index_books()

    url = f"{env['NEXT_PUBLIC_SUPABASE_URL']}/rest/v1/topics?select=id,code,name_en,name_hi,description_en,study_notes_en,subjects(code,name_en)&order=code.asc"
    req = urllib.request.Request(
        url,
        headers={
            'apikey': env['SUPABASE_SERVICE_ROLE_KEY'],
            'Authorization': f"Bearer {env['SUPABASE_SERVICE_ROLE_KEY']}",
        },
    )
    topics = json.loads(urllib.request.urlopen(req, timeout=30).read().decode('utf-8'))
    print(f'Loaded {len(topics)} topics from Supabase. Starting enrichment...')

    with ThreadPoolExecutor(max_workers=2) as pool:
        futures = [
            pool.submit(enrich_one, i + 1, len(topics), t, env, book_pages)
            for i, t in enumerate(topics)
        ]
        for fut in as_completed(futures):
            print(fut.result(), flush=True)


if __name__ == '__main__':
    main()
