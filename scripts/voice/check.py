# Listens to the finished lines with a transcriber and compares them with the text: python3 scripts/voice/check.py [who,who]
# It finds words left out, added or read wrong (and a direction read aloud). It does not judge the acting: a person does.
import json, re, subprocess, sys, os, difflib, unicodedata
import numpy as np
from faster_whisper import WhisperModel
pcm = lambda f: np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', f, '-ar', '16000', '-ac', '1', '-f', 'f32le', '-']), np.float32)
only = sys.argv[1].split(',') if len(sys.argv) > 1 else None
js = "import('./scripts/voice/script.mjs').then(m=>console.log(JSON.stringify(m.lines().list)))"
lines = json.loads(subprocess.check_output(['node', '-e', js]))
norm = lambda t: re.sub(r'\s+', ' ', re.sub(r"[^a-z0-9 ]", ' ', unicodedata.normalize('NFD', re.sub(r'\bah ah\b', '', t.lower())).encode('ascii', 'ignore').decode())).strip()
done_f = '/tmp/voice-check.json'; done = json.load(open(done_f)) if os.path.exists(done_f) else {}
m = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=2)
bad = 0; dur = {}
for l in lines:
    f = f"public/voice/{l['key']}.mp3"
    if (only and l['who'] not in only) or not os.path.exists(f): continue
    sig = f"{l['key']}:{os.path.getsize(f)}"
    if sig not in done:
        seg, info = m.transcribe(pcm(f), language='it', beam_size=1, initial_prompt='Salem, tarocchi: Malva, Ortica, Edera, Ginepra, Tartufo, Rosalba.')
        done[sig] = [' '.join(s.text for s in seg), info.duration]; json.dump(done, open(done_f, 'w'))
    t, d = done[sig]; a, b = norm(l['text']), norm(t)
    r = difflib.SequenceMatcher(None, a, b).ratio(); cps = len(l['text']) / max(d, .1)
    dur.setdefault(l['who'], []).append((d, len(l['text'])))
    if r < 0.93 or cps > 22 or cps < 8: bad += 1; print(f"{l['key']} {l['who']} {r:.2f} {cps:.0f} c/s\n   T: {l['text']}\n   A: {t.strip()}")
for w, v in dur.items(): print(w, len(v), 'lines', round(sum(x for x, _ in v)), 's', round(sum(n for _, n in v) / sum(x for x, _ in v), 1), 'c/s')
print('to look at:', bad)
