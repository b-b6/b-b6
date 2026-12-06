# -*- coding: utf-8 -*-
"""Clause-level DP alignment of script -> voiced blocks, then syllable-proportional word timing."""
import re, wave, numpy as np, json

SCRIPT = open('/tmp/video_work/script.txt', encoding='utf-8').read().strip()
clauses = [p.strip() for p in re.split(r'(?<=[.,!?;:])\s+', SCRIPT) if p.strip()]

w = wave.open('/tmp/video_work/davronbek_16k.wav'); sr = w.getframerate(); n = w.getnframes()
x = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768
hop = int(0.01 * sr); win = int(0.025 * sr)
frames = 1 + (len(x) - win) // hop
rms = np.array([np.sqrt(np.mean(x[i*hop:i*hop+win]**2)) for i in range(frames)])
db = 20 * np.log10(rms + 1e-9)
dbs = np.convolve(db, np.ones(5)/5, mode='same')
quiet = dbs < -40.0
# silence blocks
sil = []; i = 0
while i < len(quiet):
    if quiet[i]:
        j = i
        while j < len(quiet) and quiet[j]: j += 1
        if (j - i) * 0.01 > 0.20: sil.append((i*0.01, j*0.01))
        i = j
    else: i += 1
T = len(x) / sr
# voiced blocks between silences
voiced = []
prev = 0.0
for a, b in sil:
    if a - prev > 0.05: voiced.append((prev, a))
    prev = b
if T - prev > 0.05: voiced.append((prev, min(T, prev + 3.0)))
print(f"clauses={len(clauses)} voiced_blocks={len(voiced)}")

def syl(wd):
    wl = wd.lower()
    return max(1, sum(1 for c in wl if c in "aeiou"))

VOW_V = "aeiou"
cl_syl = [sum(syl(x_) for x_ in c.split()) for c in clauses]
tot_syl = sum(cl_syl)
span = voiced[-1][1] - voiced[0][0]
SEC_PER_SYL = span / tot_syl
print(f"syllables={tot_syl} span={span:.1f}s -> {SEC_PER_SYL:.3f} s/syl")

INF = float('inf')
C, B = len(clauses), len(voiced)
dp = [[INF]*(B+1) for _ in range(C+1)]
bk = [[None]*(B+1) for _ in range(C+1)]
dp[0][0] = 0.0
for i in range(C+1):
    for j in range(B+1):
        if dp[i][j] == INF: continue
        if i == C: continue
        for k in (1, 2, 3):
            if j + k > B: break
            a = voiced[j][0]; b = voiced[j+k-1][1]
            actual = b - a
            expect = cl_syl[i] * SEC_PER_SYL
            cost = abs(expect - actual) / max(0.25, actual) + 0.15 * (k - 1)
            if dp[i][j] + cost < dp[i+1][j+k]:
                dp[i+1][j+k] = dp[i][j] + cost
                bk[i+1][j+k] = (i, j, k)
best = (INF, None)
for j in range(B+1):
    extra = 0.4 * (B - j)
    if dp[C][j] + extra < best[0]: best = (dp[C][j] + extra, j)
cost, jend = best
print(f"align cost={cost:.2f} endblock={jend}")
groups = []
i, j = C, jend
while (i, j) != (0, 0):
    pi, pj, k = bk[i][j]
    groups.append((pi, pj, k)); i, j = pi, pj
groups.reverse()

words = []
for ci, (pi, pj, k) in enumerate(groups):
    blocks = voiced[pj:pj+k]
    ws = clauses[pi].split()
    ss = [syl(x_) for x_ in ws]
    total_s = sum(ss)
    V = sum(b - a for a, b in blocks)
    # cumulative voiced-time -> real time mapper
    def v2t(off):
        acc = 0.0
        for a, b in blocks:
            if off <= acc + (b - a): return a + (off - acc)
            acc += b - a
        return blocks[-1][1]
    cum = 0.0
    for wi, wd in enumerate(ws):
        st = v2t(cum); en = v2t(cum + V * ss[wi] / total_s)
        words.append({'word': wd, 'start': round(st, 3), 'end': round(en, 3), 'clause': ci})
        cum += V * ss[wi] / total_s

json.dump(words, open('/tmp/video_work/words.json', 'w'), ensure_ascii=False, indent=1)
print(f"total words {len(words)}, first {words[0]['start']}, last end {words[-1]['end']}")
for wd in words[:10]: print(f"   {wd['start']:6.2f}-{wd['end']:6.2f} {wd['word']}")
print("   ...")
for wd in words[-6:]: print(f"   {wd['start']:6.2f}-{wd['end']:6.2f} {wd['word']}")
gaps = [round(words[i]['start']-words[i-1]['end'],2) for i in range(1,len(words))]
print("max intra gap", max(gaps))
