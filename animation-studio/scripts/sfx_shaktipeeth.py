"""sfx_shaktipeeth.py OUTDIR : soft action sounds for the Shakti Peeth reel (25 Nov 2026), synthesized (licence-free).
User rule: no short low thuds (they read as blips) -> long, soft-edged sounds only: thunder roll, fire roar, whoosh,
crowd gasp, ground crack + rumble. Run with ../audio-studio/.venv/bin/python.
"""
import sys, os
import numpy as np
import soundfile as sf
import tour_sound as T

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
SR = T.SR


def env(n, a, d):  # attack, decay in seconds -> smooth curve
    t = np.arange(n) / SR
    return (np.clip(t / max(a, 1e-3), 0, 1) * np.exp(-np.maximum(t - a, 0) / d)).astype(np.float32)


def save(name, x, peak=0.8):
    x = T.norm(x, peak)
    fi, fo = np.linspace(0, 1, int(SR * 0.01)), np.linspace(1, 0, int(SR * 0.05))
    if x.ndim == 2: fi, fo = fi[:, None], fo[:, None]
    x[:len(fi)] *= fi
    x[-len(fo):] *= fo
    sf.write(os.path.join(OUT, name), x, SR)
    print(name, round(len(x) / SR, 2), 's')


# thunder roll: brown noise, low-passed, a soft crack at the front, long tail (Shiva's anger)
n = T.n_(3.2)
crack = T.bp(T.white(n), 800, 4000) * env(n, 0.02, 0.25) * 0.35
roll = T.lp(T.brown(n), 300) * env(n, 0.12, 1.2)
save('thunder.wav', T.reverb(crack + roll, 1.6, 0.3))

# fire roar: the yagya fire rising into light (pink noise swell + crackle)
n = T.n_(3.5)
roar = T.bp(T.pink(n), 150, 1800) * env(n, 0.6, 1.6)
crk = T.hp(T.white(n), 3000) * (np.random.default_rng(3).random(n) > 0.9993).astype(np.float32) * 3 * env(n, 0.3, 2.0)
save('fire_roar.wav', roar + crk * 0.3)

# whoosh: a band-passed noise sweep (the chakra leaves Vishnu's finger)
n = T.n_(1.4)
w = T.pink(n)
lo = np.linspace(300, 1500, n); out = np.zeros(n, np.float32)
for i in range(0, n, 2048):
    seg = w[i:i + 2048]
    out[i:i + len(seg)] = T.bp(seg, lo[i], lo[i] * 3)
save('whoosh.wav', out * np.sin(np.linspace(0, np.pi, n)).astype(np.float32) ** 1.5, 0.7)

# stomp: ground crack (bright, short-ish but not a thud) + long rumble + far crowd gasp (Virbhadra's foot)
n = T.n_(3.0)
crk = T.bp(T.white(n), 1200, 6000) * env(n, 0.005, 0.18) * 0.6
rum = T.lp(T.brown(n), 180) * env(n, 0.08, 1.1)
gasp = T.babble(3.0, voices=24, level=1.0, far=0.6)
gasp = (gasp.mean(axis=1) if gasp.ndim > 1 else gasp)[:n] * env(n, 0.15, 0.9) * 0.5
save('stomp.wav', T.reverb(crk + rum + gasp, 1.4, 0.25))
