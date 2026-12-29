# Are the quicker voices still understood? Speeds up some lines of everybody with the game's own code (src/sound/stretch.js),
# transcribes them and compares with the text; also compares the pitch with the original: python3 scripts/voice/speed.py [lines each]
import json, re, subprocess, sys, difflib, unicodedata
import numpy as np
from faster_whisper import WhisperModel
N = int(sys.argv[1]) if len(sys.argv) > 1 else 5
lines = json.loads(subprocess.check_output(['node', '-e', "import('./scripts/voice/script.mjs').then(m=>console.log(JSON.stringify(m.lines().list)))"]))
norm = lambda t: re.sub(r'\s+', ' ', re.sub(r"[^a-z0-9 ]", ' ', unicodedata.normalize('NFD', t.lower()).encode('ascii', 'ignore').decode())).strip()
js = "import('./src/sound/stretch.js').then(({stretch})=>{const b=require('fs').readFileSync(0);const x=new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));const y=stretch(x,44100,+process.argv[1]);process.stdout.write(Buffer.from(y.buffer,y.byteOffset,y.byteLength))})"
def pitch(x): # median fundamental of the voiced frames, by autocorrelation
    x = x[::4]; sr = 11025; f = []
    for i in range(0, len(x) - 512, 512):
        w = x[i:i + 512]
        if np.sqrt((w ** 2).mean()) < .03: continue
        c = np.correlate(w, w, 'full')[511:]; k = 22 + int(np.argmax(c[22:160]))
        if c[k] > .5 * c[0]: f.append(sr / k)
    return float(np.median(f)) if f else 0
m = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=2)
by = {}
for l in lines:
    if len(l['text']) > 60: by.setdefault(l['who'], []).append(l)
for who, ls in by.items():
    for v in (1, 1.5, 2):
        r, p = [], []
        for l in ls[::max(1, len(ls) // N)][:N]:
            x = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', f"public/voice/{l['key']}.mp3", '-ar', '44100', '-ac', '1', '-f', 'f32le', '-'])
            y = np.frombuffer(subprocess.run(['node', '-e', js, str(v)], input=x, capture_output=True, check=True).stdout, np.float32)
            z = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', '44100', '-ac', '1', '-i', '-', '-ar', '16000', '-f', 'f32le', '-'], input=y.tobytes(), capture_output=True, check=True).stdout, np.float32)
            t = ' '.join(s.text for s in m.transcribe(z, language='it', beam_size=1, initial_prompt='Salem, tarocchi: Malva, Ortica, Edera, Ginepra, Tartufo, Rosalba.')[0])
            r.append(difflib.SequenceMatcher(None, norm(l['text']), norm(t)).ratio()); p.append(pitch(y))
        print(f"{who:10} {v}x  words {np.mean(r):.3f} (worst {min(r):.2f})  pitch {np.median(p):.0f} Hz", flush=True)
