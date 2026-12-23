#!/usr/bin/env python3
"""يبني data/prophets.json من ملفات المصدر ويتحقق من كل آية بالرجوع لنص المصحف."""
import json, os, sys, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QURAN = os.path.join(ROOT, 'data', 'quran')
SRC = os.path.join(ROOT, 'data', 'prophets', 'src')
OUT = os.path.join(ROOT, 'data', 'prophets.json')

index = json.load(open(os.path.join(QURAN, 'index.json'), encoding='utf8'))
counts = {s['n']: s['count'] for s in index}
import re as _re
def _clean(n):
    return _re.sub(r'[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]', '', n)
names = {s['n']: _clean(s['name']) for s in index}
cache = {}

def surah(n):
    if n not in cache:
        cache[n] = json.load(open(os.path.join(QURAN, f's{n:03d}.json'), encoding='utf8'))
    return cache[n]

def ayah_text(s, a):
    data = surah(s)
    for ay in data['ayahs']:
        if ay['n'] == a:
            return ay['t']
    raise SystemExit(f'آية غير موجودة: {s}:{a}')

stories, errors = [], []
for path in sorted(glob.glob(os.path.join(SRC, '*.json'))):
    st = json.load(open(path, encoding='utf8'))
    parts = []
    for i, part in enumerate(st['parts']):
        refs = []
        for ref in part.get('ayat', []):
            if len(ref) != 3:
                errors.append(f"{st['id']} جزء {i+1}: مرجع غير صالح {ref}")
                continue
            s, a1, a2 = ref
            if s not in counts:
                errors.append(f"{st['id']}: سورة غير موجودة {s}")
                continue
            if not (1 <= a1 <= a2 <= counts[s]):
                errors.append(f"{st['id']}: نطاق آيات خارج السورة {s}:{a1}-{a2} (عددها {counts[s]})")
                continue
            for a in range(a1, a2 + 1):
                refs.append({'s': s, 'sn': names[s], 'a': a, 't': ayah_text(s, a)})
        parts.append({
            'h': part['h'],
            'text': part['text'],
            'ayat': refs,
            'hadith': part.get('hadith', []),
        })
    stories.append({
        'id': st['id'], 'order': st['order'], 'name': st['name'],
        'line': st['line'], 'parts': parts,
        'ayahCount': sum(len(p['ayat']) for p in parts),
    })

if errors:
    print('\n'.join(errors))
    sys.exit(1)

stories.sort(key=lambda x: x['order'])
json.dump({'count': len(stories), 'stories': stories}, open(OUT, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
total = sum(s['ayahCount'] for s in stories)
print(f'قصص: {len(stories)} | أجزاء: {sum(len(s["parts"]) for s in stories)} | آيات موثّقة: {total} | حجم: {os.path.getsize(OUT)//1024} KB')
for s in stories:
    print(f"  {s['order']:>2}. {s['name']}: {len(s['parts'])} أجزاء، {s['ayahCount']} آية")
