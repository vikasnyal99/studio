import sys, json
from faster_whisper import WhisperModel
wav, out = sys.argv[1], sys.argv[2]
import wave
wf=wave.open(wav);sr=wf.getframerate()
import numpy as np
a=np.frombuffer(wf.readframes(wf.getnframes()),dtype=np.int16).astype('float32')/32768
if a.ndim > 1: a = a.mean(1)
import numpy as np

assert sr == 16000
m = WhisperModel("large-v3", device="cpu", compute_type="int8")
prompt = ("BJP washing machine, ED, CBI, Indian Express investigation, Himanta Biswa Sarma, Saradha chit fund, Ajit Pawar, Maharashtra State Cooperative Bank, EOW closure report, Pratap Sarnaik, Suvendu Adhikari, Narada sting, Shinde, NCP, TMC, 2014, 2015, 2019, 2020")
W = 14.0; dur = len(a)/16000; t = 0.0; lines = []; words = []
while t < dur:
    seg = a[int(t*16000):int(min(dur, t+W+1)*16000)]
    segs, _ = m.transcribe(seg, language="hi", initial_prompt=prompt, vad_filter=False, word_timestamps=True, beam_size=5, condition_on_previous_text=False)
    for s in segs:
        if s.start >= W: continue
        lines.append(f"{t+s.start:.1f}\t{s.text.strip()}")
        for w in (s.words or []): words.append([round(t+w.start,2), round(t+w.end,2), w.word.strip()])
    t += W
open(out + ".txt", "w").write("\n".join(lines))
json.dump(words, open(out + "_words.json", "w"), ensure_ascii=False)
print("done", len(lines))
