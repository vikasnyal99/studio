"""sfx_pashupatinath.py OUTDIR : soft action sounds for the Pashupatinath reel (25 Nov 2026), synthesized, licence-free.
User rule: no short low thuds; only sounds that suit the scene, subtle. crack = the antler snapping (bright wood-like
snap with a short tail, not a thud); shimmer = soft divine chime for transformations (deer, shivling, bull's head).
Run with ../audio-studio/.venv/bin/python.
"""
import sys, os
import numpy as np
import soundfile as sf
import tour_sound as T

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
SR = T.SR


def env(n, a, d):
    t = np.arange(n) / SR
    return (np.clip(t / max(a, 1e-3), 0, 1) * np.exp(-np.maximum(t - a, 0) / d)).astype(np.float32)


def save(name, x, peak=0.8):
    x = T.norm(x, peak)
    fi, fo = np.linspace(0, 1, int(SR * 0.005)), np.linspace(1, 0, int(SR * 0.08))
    if x.ndim == 2: fi, fo = fi[:, None], fo[:, None]
    x[:len(fi)] *= fi
    x[-len(fo):] *= fo
    sf.write(os.path.join(OUT, name), x, SR)
    print(name, round(len(x) / SR, 2), 's')


# crack: two quick bright snaps + splinters, band-passed (1.5-7 kHz), small room tail
n = T.n_(1.6)
x = np.zeros(n, np.float32)
for t0, g in [(0.0, 1.0), (0.035, 0.6), (0.09, 0.35)]:
    i = T.n_(t0); m = T.n_(0.12)
    x[i:i + m] += T.bp(T.white(m), 1500, 7000) * env(m, 0.001, 0.03) * g
spl = T.hp(T.white(n), 3000) * (np.random.default_rng(7).random(n) > 0.997).astype(np.float32) * env(n, 0.05, 0.25) * 0.5
save('crack.wav', T.reverb(x + spl, 0.9, 0.22))

# shimmer: a soft high chime cluster (temple bell partials) rising, long airy tail
n = T.n_(3.0)
sh = np.zeros(n, np.float32)
for k, f in enumerate([880, 1175, 1318, 1760]):
    b = T.bell(f, 2.6, 0.5, 1.2)
    b = b.mean(axis=1) if b.ndim > 1 else b
    i = T.n_(0.08 * k); m = min(len(b), n - i)
    sh[i:i + m] += b[:m] * (0.6 - 0.1 * k)
air = T.bp(T.pink(n), 4000, 9000) * env(n, 0.4, 1.0) * 0.15
save('shimmer.wav', T.reverb(sh + air, 2.0, 0.35), 0.6)
