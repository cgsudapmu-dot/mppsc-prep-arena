import json
import os
import re
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENV_PATH = os.path.join(ROOT_DIR, '.env.local')


def load_env():
    env = {}
    with open(ENV_PATH, 'r', encoding='utf-8') as f:
        for line in f:
            line = line.strip()
            if '=' in line and not line.startswith('#'):
                k, v = line.split('=', 1)
                env[k.strip()] = v.strip().strip('"').strip("'")
    return env


def search_youtube(query):
    url = 'https://www.youtube.com/results?search_query=' + urllib.parse.quote(query)
    req = urllib.request.Request(
        url,
        headers={
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
            'Accept-Language': 'en-US,en;q=0.9,hi;q=0.8',
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            html = resp.read().decode('utf-8', errors='ignore')
    except Exception:
        return []

    seen = {'M7lc1UVf-VE'}
    videos = []
    # Split on videoRenderer blocks (no regex backtracking)
    for chunk in html.split('"videoRenderer":')[1:]:
        head = chunk[:2500]
        vid_m = re.search(r'"videoId":"([a-zA-Z0-9_-]{11})"', head)
        if not vid_m:
            continue
        vid = vid_m.group(1)
        if vid in seen:
            continue
        title_m = re.search(r'"title":\{"runs":\[\{"text":"([^"]+)"', head)
        if not title_m:
            title_m = re.search(r'"title":\{"simpleText":"([^"]+)"', head)
        title = (
            title_m.group(1).replace('\\u0026', '&').replace('\\"', '"')
            if title_m
            else f'{query} Lecture'
        )
        seen.add(vid)
        videos.append({
            'title': title,
            'youtubeId': vid,
            'query': query,
        })
        if len(videos) >= 3:
            break
    return videos


def process_topic(idx, total, topic, env):
    sub_name = (topic.get('subjects') or {}).get('name_en', 'MPPSC')
    query = f"{topic['name_en']} MPPSC"
    videos = search_youtube(query)
    if not videos:
        videos = search_youtube(f"{topic['name_en']} {sub_name} UPSC MPPSC")

    if not videos:
        return f'[{idx}/{total}] NO_VIDEOS {topic["code"]}'

    patch_url = f"{env['NEXT_PUBLIC_SUPABASE_URL']}/rest/v1/topics?id=eq.{topic['id']}"
    patch_data = json.dumps({'videos_json': videos}).encode('utf-8')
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

    return f'[{idx}/{total}] OK {topic["code"]} -> {len(videos)} videos (1st: {videos[0]["youtubeId"]} | {videos[0]["title"][:45]})'


def main():
    env = load_env()
    url = f"{env['NEXT_PUBLIC_SUPABASE_URL']}/rest/v1/topics?select=id,code,name_en,subjects(name_en)&order=code.asc"
    req = urllib.request.Request(
        url,
        headers={
            'apikey': env['SUPABASE_SERVICE_ROLE_KEY'],
            'Authorization': f"Bearer {env['SUPABASE_SERVICE_ROLE_KEY']}",
        },
    )
    topics = json.loads(urllib.request.urlopen(req, timeout=30).read().decode('utf-8'))
    print(f'Populating real YouTube lecture videos for {len(topics)} topics...')

    with ThreadPoolExecutor(max_workers=4) as pool:
        futures = [
            pool.submit(process_topic, i + 1, len(topics), t, env)
            for i, t in enumerate(topics)
        ]
        for fut in as_completed(futures):
            print(fut.result(), flush=True)


if __name__ == '__main__':
    main()
