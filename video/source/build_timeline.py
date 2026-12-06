# -*- coding: utf-8 -*-
import json, re, os
words = json.load(open('/tmp/video_work/words.json', encoding='utf-8'))
IMG = {
 0: 'clause_00_standing.jpg', 1: 'clause_01_clients.jpg', 2: 'clause_02_attention.jpg',
 3: 'clause_03_fade.jpg', 4: 'clause_04_tired.jpg', 5: 'clause_05_afterhours.jpg',
 6: 'clause_06_closing.jpg', 7: 'clause_07_notebooks.jpg', 8: 'clause_08_cash.jpg',
 9: 'clause_09_card.jpg',
 # 10..18 generated next turn - temporary reuse
 10: 'ui_10_percent.jpg', 11: 'ui_11_gap.jpg', 12: 'ui_12_diff.jpg',
 13: 'ui_13_trust.jpg', 14: 'ui_14_result.jpg', 15: 'ui_15_oneplace.jpg',
 16: 'ui_16_easy.jpg', 17: 'ui_17_map.jpg', 18: 'ui_18_start.jpg',
}
DUR = 50.80
clauses = {}
for w in words:
    clauses.setdefault(w['clause'], []).append(w)

beats = []
for ci in sorted(clauses):
    ws = clauses[ci]
    cl_start = ws[0]['start']
    cl_end = ws[-1]['end']
    # split into beats of <=4 words, prefer ending at commas inside clause (none) -> by 4
    # pre-split words of clause into chunks of <=4 avoiding 1-word tail
    n = len(ws)
    chunks = []
    i = 0
    while i < n:
        take = min(4, n - i)
        if n - i - take == 1:
            take = min(5, n - i)
        chunks.append(ws[i:i+take]); i += take
    beats_here = []
    for ch in chunks:
        beats_here.append(ch)
    group = []
    for i, w in enumerate([]):
        group.append(w)
        pass
    for group in beats_here:
        beats.append({'clause': ci, 'image': IMG[ci], 'words': group,
                      'start': group[0]['start'], 'end': group[-1]['end']})
beats[-1]['end'] = beats[-1]['words'][-1]['end']
tl = {'duration': DUR, 'audio': 'davronbek_16k.wav', 'beats': beats}
json.dump(tl, open('/tmp/video_work/timeline.json', 'w'), ensure_ascii=False, indent=1)
print(f"clauses={len(clauses)} beats={len(beats)} words={len(words)}")
print("images used:", sorted(set(b['image'] for b in beats)))
for b in beats[:6]:
    print(f"  [{b['start']:5.2f}-{b['end']:5.2f}] cl{b['clause']} {b['image']:28s} {' '.join(w['word'] for w in b['words'])}")
missing=[i for i in IMG.values() if not os.path.exists('/tmp/video_work/img/'+i)]
print("missing images:", sorted(set(missing)))
