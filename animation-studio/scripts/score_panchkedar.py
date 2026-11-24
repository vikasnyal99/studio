"""score_panchkedar.py OUT.wav VOICE.wav : original background score for the Panch Kedar reel (24 Nov 2026).

All synthesized here with the city-tour instruments (scripts/tour_sound.py): tanpura drone, santoor in Raga Pahadi
(the hill raga of Uttarakhand), harmonium, temple bells, shankh (conch), mid-pitched dhol + manjira. Licence-free.
Composed to the story (reel seconds), and ducked under the user's voice (VOICE.wav is the reel voice, placed at
LEAD = 0.4 s) so the narration always stays clear. No deep short thuds (the user heard those as blips).
Run: ../audio-studio/.venv/bin/python scripts/score_panchkedar.py public/doc/2026-11-23-panch-kedar/score.wav public/doc/2026-11-23-panch-kedar/voice_full.wav
"""
import sys
import numpy as np
import soundfile as sf
import tour_sound as T

OUT, VOICE = sys.argv[1], sys.argv[2]
SR = T.SR
TOTAL = 73.4
LEAD = 0.4
T.SA = 146.83  # D
N = T.n_(TOTAL)
music = np.zeros((N, 2), np.float32)


def put(x, t0, g_db=0.0, p=0.0):
    x = x if x.ndim == 2 else T.pan(x, p)
    i = T.n_(t0)
    if i >= N:
        return
    m = min(len(x), N - i)
    music[i:i + m] += x[:m] * T.db(g_db)


def env_lin(points):  # [(t, dB), ...] -> gain curve over the whole reel
    t = np.arange(N) / SR
    ts, vs = zip(*points)
    return T.db(np.interp(t, ts, vs)).astype(np.float32)


# 1) tanpura drone through the whole reel, quieter in the action, warm at the end
tan = T.stereo(T.norm(T.tanpura(TOTAL + 1), 0.6), 0.5)[:N]
tan *= env_lin([(0, -60), (0.8, -8), (34, -9), (37, -16), (47, -9), (62, -7), (71, -6), (TOTAL, -40)])[:, None]
music += tan

# 2) harmonium drone (Sa + Pa) under the grief, the temples and the ending
sa, pa = T.note(0, -1), T.note(7, -1)
put(T.stereo(T.harmonium([sa, pa], 6.0), 0.4), 7.0, -12)
put(T.stereo(T.harmonium([sa, T.note(0), pa], 15.0), 0.4), 47.0, -16)
put(T.stereo(T.harmonium([sa, T.note(4, -1), pa, T.note(0)], 11.0), 0.5), 62.4, -11)

# 3) santoor phrases, Raga Pahadi: sparse in the mystery part, brighter over the temples, a closing phrase
starts = [(17.2, 0), (22.0, 1), (26.6, 2), (30.4, 3), (47.6, 1), (51.8, 3), (55.6, 5), (63.2, 0), (68.9, 4)]
san = T.santoor(TOTAL + 1, starts, "pahadi")[:N]
san = T.stereo(T.norm(san, 0.5), 0.6)
san *= env_lin([(0, -60), (16.8, -60), (17.0, -13), (34.5, -14), (35, -60), (47.2, -60), (47.5, -11), (62, -12), (70.5, -12), (TOTAL, -40)])[:, None]
music += san

# 4) temple bells, shankh and the story hits
put(T.bell(176, 6.0, 1.0, 0.8), 0.05, -6, -0.2)           # hook: one deep temple bell
put(T.conch(3.2, 290), 14.4, -9, 0.1)                     # rising to "Mahadev!"
put(T.bell(220, 6.0, 1.0, 1.0), 15.25, -5, 0.0)          # big bell on "Mahadev!"
for i, tp in enumerate([50.54, 54.91, 56.62, 58.21, 59.92]):  # a small bell as each temple pin lights up
    put(T.bell(880 * (1, 1.122, 1.26, 1.335, 1.498)[i], 2.5, 0.6, 1.2), tp, -14, (-0.4, 0.4, -0.2, 0.2, 0.0)[i])
put(T.conch(3.0, 290), 68.6, -9, 0.0)                     # "Panch Kedar"
put(T.bell(176, 7.0, 1.0, 0.9), 70.2, -5, 0.0)           # end card

# 5) action: mid-pitched dhol + manjira building from the realization to the impact, out for the rumble
beat, t = 0.42, 35.2
while t < 38.95:
    fast = t > 37.6                                       # the run: double time
    put(T.drum(205, 0.35, 0.45), t, -13 if not fast else -11, -0.15)
    put(T.manjira(0.4), t + (beat / 2 if not fast else beat / 4), -20, 0.25)
    t += beat if not fast else beat / 2
put(T.bell(300, 4.0, 1.0, 1.2), 46.1, -10, 0.0)          # "peeth nahi chhodi": a ringing bell instead of a thud

music = T.reverb(music.mean(axis=1), 1.8, 0.28)[:N] if False else music  # (instruments already carry their space)

# 6) duck under the voice: -9 dB while he speaks, back up in the pauses (smooth 0.25 s)
v, vsr = sf.read(VOICE, dtype="float32")
v = v.mean(axis=1) if v.ndim > 1 else v
if vsr != SR:
    from scipy.signal import resample_poly
    v = resample_poly(v, SR, vsr).astype(np.float32)
venv = np.zeros(N, np.float32)
hop = int(SR * 0.02)
for i in range(0, min(len(v), N - T.n_(LEAD)), hop):
    venv[T.n_(LEAD) + i: T.n_(LEAD) + i + hop] = np.sqrt(np.mean(v[i:i + hop] ** 2))
speaking = (venv > 0.02).astype(np.float32)
k = int(SR * 0.25)
speaking = np.convolve(speaking, np.ones(k) / k, "same")
duck = T.db(-9.0 * np.clip(speaking * 1.6, 0, 1))
music *= duck[:, None]
music[: T.n_(0.05)] *= np.linspace(0, 1, T.n_(0.05))[:, None]
music[-T.n_(2.5):] *= np.linspace(1, 0, T.n_(2.5))[:, None]
music = T.norm(music, 0.8)
sf.write(OUT, music, SR)
print(f"wrote {OUT} {len(music)/SR:.1f}s")
