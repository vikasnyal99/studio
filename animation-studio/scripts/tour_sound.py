"""CITY TOUR sound engine (city-tour skill): ambience, events and original music, all made locally by synthesis.

Nothing here is a recording: river, wind, birds, footsteps, auto engine, horns, scooters, crowd murmur, bells, conch,
dhol, manjira, harmonium, frying, guitar, santoor + tanpura. Licence-free, but NOT the real sound of a place: say so in
the description, and swap in the user's own field recordings when they have them (layer "file" below).

Used by scripts/tour.py (run with ../audio-studio/.venv/bin/python, which has numpy/scipy/soundfile).
Each scene in jobs/<video>/tour.json carries "sound": a list of layers and timed events. Layer types:
  {"layer":"engine","gain":-9}                         auto engine following the ride's speed (ride scenes)
  {"layer":"river","roar":1.0,"gain":-10}  {"layer":"wind","strength":1,"whistle":0,"gain":-14}
  {"layer":"steps","surface":"stone|glass|deck|leaves|sand","gain":-10}   footfalls on the picture's step clock
  {"layer":"birds","kinds":["sparrow","myna","bulbul","koel","kite","pigeon","parrot"],"rate":1.5,"dist":0.5,"gain":-13}
  {"layer":"crowd","voices":16,"far":0.5,"gain":-15}   {"layer":"leaves","gain":-15}  {"layer":"cicadas","gain":-24}
  {"layer":"sizzle","gain":-19,"until":3}  {"layer":"guitar","gain":-24,"pan":-0.5}  {"layer":"radio","gain":-22,"pan":0.5}
  {"layer":"traffic","gain":-18}  {"layer":"rain","gain":-14}  {"layer":"water","gain":-16} (lapping, boats)
  {"layer":"aarti","at":0.4,"gain":0}                  conch, hand bells, temple bell, dhol, manjira, harmonium
  {"layer":"kirtan","at":0.5,"gain":-6}                harmonium + tabla-ish drum + chimta-like jingles (gurdwara/temple)
  {"layer":"file","path":"video-studio/inbox/x.wav","from":12.0,"gain":-6}   a REAL recording (user's own) for this scene
Events: {"at":2.3,"sound":"horn|horn2|beep|scooter|bell|smallbell|koel|kite|clink|cowbell|conch|tok","gain":-15,"pan":0.1,
         "f0":620, "side":1, "len":3}
"""
import os
import numpy as np
import soundfile as sf
from scipy import signal

SR = 48000
rng = np.random.default_rng(14112026)


# ------------------------------------------------------------------ basics
def n_(d): return int(round(d * SR))
def tvec(d): return np.arange(n_(d)) / SR
def white(n): return rng.standard_normal(n).astype(np.float32)
def pink(n):
    X = np.fft.rfft(rng.standard_normal(n)); f = np.arange(len(X)); f[0] = 1
    y = np.fft.irfft(X / np.sqrt(f), n); return (y / (np.abs(y).max() + 1e-9)).astype(np.float32)
def brown(n):
    y = np.cumsum(rng.standard_normal(n)); y = signal.sosfilt(signal.butter(1, 20, 'hp', fs=SR, output='sos'), y)
    return (y / (np.abs(y).max() + 1e-9)).astype(np.float32)
def bp(x, lo, hi, order=2): return signal.sosfilt(signal.butter(order, [lo, hi], 'bandpass', fs=SR, output='sos'), x).astype(np.float32)
def lp(x, fc, order=2): return signal.sosfilt(signal.butter(order, fc, 'lowpass', fs=SR, output='sos'), x).astype(np.float32)
def hp(x, fc, order=2): return signal.sosfilt(signal.butter(order, fc, 'highpass', fs=SR, output='sos'), x).astype(np.float32)
def smooth_noise(n, rate):
    k = max(2, int(n / SR * rate) + 2); pts = rng.standard_normal(k)
    return np.interp(np.linspace(0, k - 1, n), np.arange(k), pts).astype(np.float32)
def db(x): return 10 ** (x / 20)
def pan(m, p):  # p -1..1 (scalar or array)
    a = (np.asarray(p) + 1) * np.pi / 4
    return np.stack([m * np.cos(a), m * np.sin(a)], 1).astype(np.float32)
def stereo(m, width=0.0):
    if width <= 0: return pan(m, 0)
    d = int(SR * 0.011); r = np.concatenate([np.zeros(d, np.float32), m[:-d]])
    return np.stack([m, (1 - width) * m + width * r], 1).astype(np.float32)
def add(buf, x, t0, g=1.0):
    i = n_(t0)
    if x.ndim == 1: x = pan(x, 0)
    if i >= len(buf): return
    if i < 0: x = x[-i:]; i = 0
    m = min(len(x), len(buf) - i); buf[i:i + m] += x[:m] * g
_IR = {}
def reverb(x, rt=1.2, wet=0.25, bright=6000):
    key = (rt, bright)
    if key not in _IR:
        n = n_(rt * 1.2); t = np.arange(n) / SR; env = np.exp(-6.9 * t / rt)
        _IR[key] = np.stack([lp(white(n) * env, bright), lp(white(n) * env, bright)], 1) * 0.06
    ir = _IR[key]
    if x.ndim == 1: x = pan(x, 0)
    y = np.stack([signal.fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in range(2)], 1).astype(np.float32)
    return x * (1 - wet) + y * wet
def env_ad(n, a, d):
    na = max(1, int(a * SR)); e = np.exp(-np.arange(n) / (d * SR)); e[:na] *= np.linspace(0, 1, na); return e.astype(np.float32)
def fades(x, fi, fo):
    n = len(x); e = np.ones(n, np.float32); a, b = n_(fi), n_(fo)
    if a: e[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    if b: e[-b:] = np.cos(np.linspace(0, np.pi / 2, b)) ** 2
    return x * (e[:, None] if x.ndim == 2 else e)
def ks(f0, d, g=0.996, bright=0.5, excite=None):
    """Karplus-Strong string via an IIR comb (fast)."""
    n = n_(d); N = int(SR / f0); frac = SR / f0 - N
    x = np.zeros(n, np.float32); e = excite if excite is not None else lp(white(N), 1500 + bright * 9000)
    x[:len(e)] = e[:n]
    a = np.zeros(N + 2); a[0] = 1; a[N] = -g * (1 - frac * 0.5) * 0.5; a[N + 1] = -g * (1 + frac * 0.5) * 0.5
    return signal.lfilter([1.0], a, x).astype(np.float32)
def norm(x, peak=0.9): return (x / (np.abs(x).max() + 1e-9) * peak).astype(np.float32)


# ------------------------------------------------------------------ sound makers (mono unless said)
def river(d, roar=1.0):
    n = n_(d)
    body = hp(lp(brown(n), 700), 70) * 0.9 + bp(pink(n), 250, 2800) * 0.55 * roar + hp(pink(n), 3500) * 0.12 * roar
    body *= (0.8 + 0.2 * smooth_noise(n, 0.4))
    g = np.zeros(n, np.float32)  # gurgles
    for _ in range(int(d * 26 * roar)):
        L = int(rng.uniform(0.02, 0.07) * SR); s = rng.integers(0, max(1, n - L)); f0 = rng.uniform(260, 1300)
        tt = np.arange(L) / SR; ph = 2 * np.pi * np.cumsum(f0 * (1 + 0.7 * tt / tt[-1])) / SR
        g[s:s + L] += np.sin(ph) * np.sin(np.pi * tt / tt[-1]) * rng.uniform(0.02, 0.08)
    return body + g

def wind(d, strength=1.0, whistle=0.0):
    n = n_(d); gust = np.clip(0.55 + 0.45 * smooth_noise(n, 0.25), 0.05, 1.4)
    w = bp(pink(n), 180, 1400) * gust * strength
    if whistle:
        fc = 820 + 160 * smooth_noise(n, 0.2); ph = 2 * np.pi * np.cumsum(fc) / SR
        w += np.sin(ph) * bp(white(n), 700, 1100) * 0.0 + np.sin(ph) * 0.02 * whistle * gust ** 2
    return w

def leaves_rustle(d, amt=1.0):
    n = n_(d); gust = np.clip(0.4 + 0.6 * smooth_noise(n, 0.35), 0, 1.4)
    return hp(white(n), 2500) * 0.08 * gust * amt + bp(pink(n), 600, 2500) * 0.12 * gust * amt

def cicadas(d, amt=1.0):
    n = n_(d); t = tvec(d); am = 0.5 + 0.5 * np.sin(2 * np.pi * 42 * t) ** 2
    return bp(white(n), 4300, 6200, 4) * am * (0.6 + 0.4 * smooth_noise(n, 0.15)) * 0.25 * amt

def chirp(f0, f1, d, harm=(1, .3), vib=0):
    t = tvec(d); f = np.linspace(f0, f1, len(t)) * (1 + vib * np.sin(2 * np.pi * 30 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR; y = sum(a * np.sin((k + 1) * ph) for k, a in enumerate(harm))
    return (y * np.sin(np.pi * t / d) ** 1.5).astype(np.float32)

def bird(kind):
    if kind == 'sparrow':
        out = []
        for _ in range(rng.integers(3, 7)):
            f = rng.uniform(3800, 5200); out += [chirp(f, f * rng.uniform(.65, .85), rng.uniform(.035, .06), (1, .4, .1)), np.zeros(n_(rng.uniform(.05, .12)), np.float32)]
        return np.concatenate(out)
    if kind == 'myna':
        out = []
        for _ in range(rng.integers(2, 5)):
            f = rng.uniform(1500, 2800); out += [chirp(f, f * rng.uniform(.7, 1.5), rng.uniform(.08, .18), (1, .5, .25), vib=.02), np.zeros(n_(rng.uniform(.04, .15)), np.float32)]
        return np.concatenate(out)
    if kind == 'koel':
        out = []; f = rng.uniform(640, 700)
        for k in range(rng.integers(3, 6)):
            ff = f * (1 + 0.06 * k); out += [chirp(ff * .92, ff, .12, (1, .15)), chirp(ff * 1.25, ff * 1.3, .3, (1, .15)), np.zeros(n_(.45), np.float32)]
        return np.concatenate(out)
    if kind == 'bulbul':
        seq = [rng.uniform(1700, 2400) for _ in range(4)]
        return np.concatenate([chirp(a, a * rng.uniform(.9, 1.2), .09, (1, .3)) for a in seq])
    if kind == 'kite':  # black kite whinny
        return np.concatenate([chirp(3200 - 120 * k, 2500 - 120 * k, .16, (1, .3), vib=.04) for k in range(5)])
    return np.zeros(10, np.float32)

def birds(d, kinds, per_sec, dist=0.5):
    buf = np.zeros((n_(d), 2), np.float32)
    for _ in range(int(d * per_sec)):
        b = bird(rng.choice(kinds)) * rng.uniform(.25, 1.0)
        b = lp(b, 9000 - 5000 * dist)
        add(buf, pan(b, rng.uniform(-.9, .9)), rng.uniform(0, max(0.01, d - 1.0)))
    return reverb(buf, 1.0, 0.35)

def footstep(surface):
    L = n_(0.25); s = np.zeros(L, np.float32); t = np.arange(L) / SR
    if surface == 'leaves':
        for _ in range(60):
            i = rng.integers(0, n_(0.14)); s[i:i + 30] += hp(white(30), 2000) * rng.uniform(.2, .8) * np.exp(-i / SR / 0.08)
        s += np.sin(2 * np.pi * 80 * t) * np.exp(-t / 0.03) * 0.4
    else:
        s += bp(white(L), 900, 4500) * np.exp(-t / 0.018) * 0.8 + np.sin(2 * np.pi * 95 * t) * np.exp(-t / 0.035) * 0.7
        if surface == 'glass':
            for f, a in [(1350, .25), (2930, .18), (4310, .12)]: s += np.sin(2 * np.pi * f * t) * np.exp(-t / 0.12) * a
        if surface == 'deck':
            s += np.sin(2 * np.pi * 160 * t) * np.exp(-t / 0.06) * 0.5 + np.sin(2 * np.pi * 610 * t) * np.exp(-t / 0.05) * 0.12
    return s

def steps(d, frames, motion, surface, gain=1.0):
    """footfalls on the same clock as the picture's step-bob (zero crossings of sin(f/5.2))"""
    buf = np.zeros((n_(d), 2), np.float32); k = 1
    while True:
        f = k * np.pi * 5.2; t = f / 30
        if t >= d - 0.05: break
        if motion == 'forward': w = min(1, f / 12) * np.interp(f, [frames - 70, frames - 20], [1, .25])
        else: w = min(1, f / 14) * np.interp(f, [60, 100], [1, 0])
        if w > 0.05:
            s = footstep(surface) * w * rng.uniform(.8, 1.1)
            add(buf, pan(s, -0.25 if k % 2 else 0.25), t - 0.02)
        k += 1
    return reverb(buf, 0.6, 0.2) * gain

def babble(d, voices=20, level=1.0, far=0.5):
    """crowd murmur: many synthetic voices = glottal buzz through changing vowel formants, with pauses"""
    n = n_(d); out = np.zeros(n, np.float32)
    VOW = [(730, 1090), (530, 1840), (270, 2290), (570, 840), (300, 870), (660, 1700), (440, 1020)]
    for v in range(voices):
        f0 = rng.uniform(95, 230); pitch = f0 * (1 + 0.12 * smooth_noise(n, 2.5))
        ph = np.cumsum(pitch) / SR; buzz = (2 * (ph % 1) - 1).astype(np.float32)
        y = np.zeros(n, np.float32); t = rng.uniform(0, 1.5)
        while t < d:
            talk = rng.uniform(1.0, 4.0); end = min(d, t + talk)
            while t < end:
                sd = rng.uniform(.1, .26); i0, i1 = n_(t), min(n, n_(t + sd))
                if i1 - i0 < 200: break
                F1, F2 = VOW[rng.integers(len(VOW))]; seg = buzz[i0:i1]
                s = bp(seg, F1 * .8, F1 * 1.25) + 0.6 * bp(seg, F2 * .85, F2 * 1.15)
                s += hp(white(i1 - i0), 3000) * 0.15 * (rng.random() < .4)
                e = np.sin(np.linspace(0, np.pi, i1 - i0)) ** 0.7; y[i0:i1] += s * e * rng.uniform(.5, 1)
                t += sd
            t += rng.uniform(0.4, 2.0)
        out += y * rng.uniform(.4, 1)
    out = lp(out, 3200 - 1500 * far)
    return reverb(stereo(norm(out, 0.5) * level, 0.6), 1.1, 0.25 + 0.3 * far)

def bell(f0, d=4.0, amp=1.0, bright=1.0):
    t = tvec(d); y = np.zeros_like(t)
    for r, a, dec in [(0.5, .5, 1.0), (1, 1, .8), (1.183, .6, .55), (1.506, .5, .45), (2, .45, .35), (2.514, .3, .25), (2.662, .25, .22), (3.011, .2, .18), (4.166, .12 * bright, .12), (5.43, .08 * bright, .08)]:
        y += a * np.sin(2 * np.pi * f0 * r * t * (1 + 0.0007 * rng.standard_normal())) * np.exp(-t / (dec * d / 2.2))
    y += hp(white(len(t)), 2000) * np.exp(-t / 0.004) * 0.3
    return (y * amp / 3).astype(np.float32)

def handbells(d, rate=9.0, f0=1850):
    buf = np.zeros(n_(d), np.float32); t = 0.0
    while t < d - 0.1:
        b = bell(f0 * rng.uniform(.995, 1.005), 0.6, rng.uniform(.4, .8), 1.4)
        add_m = n_(t); m = min(len(b), len(buf) - add_m); buf[add_m:add_m + m] += b[:m]
        t += 1 / rate * rng.uniform(.7, 1.3)
    return buf

def conch(d=2.8, f0=290):
    t = tvec(d); f = f0 * (1 + 0.04 * np.minimum(1, t / 0.6)) * (1 + 0.006 * np.sin(2 * np.pi * 5 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR; y = sum((1 / (k + 1)) * np.sin((k + 1) * ph) for k in range(10))
    y = bp(y, 300, 1500) + bp(y, 1900, 2600) * 0.4 + bp(white(len(t)), 500, 2000) * 0.08
    e = np.minimum(1, t / 0.5) * np.minimum(1, (d - t) / 0.6); return norm(y * e, 0.8)

def drum(f0=110, d=0.6, slap=0.3):
    t = tvec(d); f = f0 * (0.65 + 0.35 * np.exp(-t / 0.04)); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) * np.exp(-t / 0.18) + bp(white(len(t)), 300, 3000) * np.exp(-t / 0.02) * slap).astype(np.float32)

def manjira(d=0.5):
    t = tvec(d); y = sum(np.sin(2 * np.pi * f * t) * np.exp(-t / dec) for f, dec in [(3120, .3), (4480, .2), (5970, .15), (7310, .1)])
    return (y * 0.25 + hp(white(len(t)), 5000) * np.exp(-t / 0.01) * 0.3).astype(np.float32)

def harmonium(freqs, d, swell=True):
    t = tvec(d); y = np.zeros_like(t)
    for f in freqs:
        for det in (1.0, 1.0035):
            ph = 2 * np.pi * f * det * t; y += sum((0.6 ** k) * np.sin((k + 1) * ph) for k in range(8))
    y = lp(y, 2500); bel = 0.75 + 0.25 * smooth_noise(len(t), 1.2) if swell else 1
    e = np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.6)
    return norm(y * bel * e, 0.6)

def auto_engine(d, speed):
    """inside an auto: CNG single cylinder putter; speed(t) 0..1"""
    n = n_(d); sp = np.clip(speed, 0, 1)
    fire = 10 + 17 * sp + 0.6 * smooth_noise(n, 3)
    ph = np.cumsum(fire) / SR; idx = np.nonzero(np.diff(np.floor(ph)) > 0)[0]
    imp = np.zeros(n, np.float32); imp[idx] = rng.uniform(.75, 1.25, len(idx))
    thump = bp(imp, 55, 160, 2) * 6 + bp(imp, 180, 420, 2) * 3
    clat = bp(white(n), 1200, 3800) * lp(np.abs(bp(imp, 50, 400)), 40) * 4
    road = hp(lp(brown(n), 400), 60) * (0.15 + 0.55 * sp) + bp(pink(n), 500, 2000) * 0.12 * sp
    rattle = np.zeros(n, np.float32)
    for _ in range(int(d * 6 * (0.3 + float(np.mean(sp))))):
        i = rng.integers(0, n - 400); rattle[i:i + 400] += bp(white(400), 2000, 6000) * np.exp(-np.arange(400) / 80) * rng.uniform(.1, .4)
    return stereo(norm(thump + clat, .6) + road + rattle, 0.3)

def horn(kind='electric', d=0.28):
    t = tvec(d)
    if kind == 'electric':
        y = signal.square(2 * np.pi * 440 * t) * 0.5 + signal.square(2 * np.pi * 555 * t) * 0.5
        y = bp(y, 400, 3000) * np.minimum(1, t / 0.01) * np.minimum(1, (d - t) / 0.03)
    else:  # scooter / two-wheeler beep
        y = signal.square(2 * np.pi * 620 * t) * np.minimum(1, t / 0.008) * np.minimum(1, (d - t) / 0.02); y = bp(y, 500, 3500)
    return norm(y, 0.7)

def scooter_pass(d=3.0, side=1.0):
    t = tvec(d); c = d / 2; x = (t - c) / (d / 3)
    dop = 1 + 0.06 * np.tanh(-x * 2); fire = 55 * dop
    ph = 2 * np.pi * np.cumsum(fire) / SR; y = sum((0.7 ** k) * np.sin((k + 1) * ph) for k in range(14))
    y = bp(y, 80, 3500) + bp(white(len(t)), 800, 3000) * 0.2
    amp = 1 / (1 + x ** 2 * 3); p = np.clip(side * -np.tanh(x * 1.5), -1, 1)
    return pan(norm(y, .6) * amp, p)

def sizzle(d):
    n = n_(d); y = hp(white(n), 3000) * 0.06
    for _ in range(int(d * 90)):
        i = rng.integers(0, n - 200); y[i:i + 200] += hp(white(200), 2500) * np.exp(-np.arange(200) / 40) * rng.uniform(.1, .6)
    return y

def guitar_strum(chord, d=2.2):
    out = np.zeros(n_(d), np.float32)
    for k, f in enumerate(chord):
        s = ks(f, d - k * 0.02, 0.995, 0.35); out[n_(k * 0.02):] += s[:len(out) - n_(k * 0.02)] * (0.9 - k * .08)
    return lp(out, 3500)

def clink():
    t = tvec(0.3); return (sum(np.sin(2 * np.pi * f * t) * np.exp(-t / dec) for f, dec in [(3400, .08), (5200, .05), (7100, .03)]) * .3).astype(np.float32)

def rustle(d=0.6):
    t = tvec(d); return (bp(white(len(t)), 1500, 7000) * np.sin(np.pi * t / d) ** 2 * (0.5 + 0.5 * np.abs(smooth_noise(len(t), 30)))).astype(np.float32) * 0.5

def tok(f=620):
    t = tvec(0.15); return (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.03) + np.sin(2 * np.pi * f * 2.7 * t) * np.exp(-t / 0.012) * .3).astype(np.float32) * .5

def cowbell():
    t = tvec(0.7); return (sum(np.sin(2 * np.pi * f * t) * np.exp(-t / dec) for f, dec in [(540, .25), (812, .2), (1340, .12)]) * .3).astype(np.float32)


def bird_extra(kind):
    if kind == 'pigeon':  # cooing: low "hoo-oo" with a throaty wobble
        return np.concatenate([chirp(rng.uniform(380, 450), rng.uniform(330, 380), .35, (1, .25), vib=.08), np.zeros(n_(.1), np.float32), chirp(400, 360, .45, (1, .2), vib=.1)])
    if kind == 'parrot':  # harsh screech
        return np.concatenate([bp(chirp(rng.uniform(2200, 2800), rng.uniform(1800, 2400), .12, (1, .8, .6, .4)) + hp(white(n_(.12)), 2500) * .3, 1500, 6000) for _ in range(rng.integers(2, 4))])
    return bird(kind)

def birds2(d, kinds, per_sec, dist=0.5):
    buf = np.zeros((n_(d), 2), np.float32)
    for _ in range(int(d * per_sec)):
        b = bird_extra(rng.choice(kinds)) * rng.uniform(.25, 1.0)
        b = lp(b, 9000 - 5000 * dist)
        add(buf, pan(b, rng.uniform(-.9, .9)), rng.uniform(0, max(0.01, d - 1.0)))
    return reverb(buf, 1.0, 0.35)

def footstep2(surface):
    if surface == 'sand':
        L = n_(0.2); t = np.arange(L) / SR; return (bp(white(L), 300, 2500) * np.exp(-t / 0.05) * 0.5 + np.sin(2 * np.pi * 70 * t) * np.exp(-t / 0.03) * 0.3).astype(np.float32)
    return footstep(surface)

def steps2(d, frames, motion, surface, gain=1.0):
    buf = np.zeros((n_(d), 2), np.float32); k = 1
    while True:
        f = k * np.pi * 5.2; t = f / 30
        if t >= d - 0.05: break
        w = min(1, f / 12) * np.interp(f, [frames - 70, frames - 20], [1, .25]) if motion == 'forward' else min(1, f / 14) * np.interp(f, [60, 100], [1, 0])
        if w > 0.05: add(buf, pan(footstep2(surface) * w * rng.uniform(.8, 1.1), -0.25 if k % 2 else 0.25), t - 0.02)
        k += 1
    return reverb(buf, 0.6, 0.2) * gain

def traffic(d):
    """distant city traffic bed: rumble + far horns"""
    n = n_(d); y = stereo(hp(lp(brown(n), 500), 60) * 0.5 + bp(pink(n), 300, 1500) * 0.15, .7)
    for _ in range(int(d * 0.9)):
        h = reverb(pan(horn(rng.choice(['electric', 'scooter']), rng.uniform(.12, .35)) * rng.uniform(.2, .5), rng.uniform(-.9, .9)), 1.4, .6)
        add(y, lp(h[:, 0], 2500)[:, None] * np.ones((1, 2)), rng.uniform(0, d - .5))
    return y

def rainfall(d):
    n = n_(d); y = hp(pink(n), 800) * 0.25 + bp(white(n), 2000, 8000) * 0.1
    for _ in range(int(d * 120)):
        i = rng.integers(0, n - 200); y[i:i + 200] += hp(white(200), 3000) * np.exp(-np.arange(200) / 30) * rng.uniform(.05, .3)
    return stereo(y, .9)

def lapping(d):
    n = n_(d); t = tvec(d); w = 0.5 + 0.5 * np.sin(2 * np.pi * 0.35 * t + 2 * smooth_noise(n, .3))
    y = bp(pink(n), 200, 1500) * w ** 3 * 0.6
    for _ in range(int(d * 3)):
        i = rng.integers(0, n - n_(.3)); L = n_(.3); y[i:i + L] += bp(white(L), 400, 3000) * np.exp(-np.arange(L) / (0.06 * SR)) * rng.uniform(.1, .4)
    return stereo(y, .8)

def aarti(d):
    buf = np.zeros((n_(d), 2), np.float32)
    add(buf, reverb(pan(conch(2.8), 0), 2.4, .5), 0.0, db(-9))
    for k, (p, f0) in enumerate([(-.5, 1850), (0, 1720), (.5, 1980)]):
        if d > 2.4: add(buf, reverb(pan(handbells(d - 2.2, 9 + k, f0), p), 1.6, .4), 2.2 + k * 0.15, db(-21))
    for k in range(max(0, int((d - 2.6) / 1.7))): add(buf, reverb(pan(bell(470, 4, 1), .1), 2.4, .5), 2.6 + k * 1.7, db(-16))
    beat = 60 / 84
    for k in range(max(0, int((d - 2.8) / beat * 2))):
        tt = 2.8 + k * beat / 2
        if k % 4 in (0, 3): add(buf, reverb(pan(drum(105 if k % 4 == 0 else 140), -.2), 1.4, .35), tt, db(-14))
        if k % 2 == 0: add(buf, reverb(pan(manjira(), .3), 1.2, .3), tt, db(-22))
    if d > 2: add(buf, reverb(pan(harmonium([note(0, -1), note(7, -1), note(0, 0)], d - 1.6), -.1), 1.6, .4), 1.6, db(-20))
    return buf

def kirtan(d):
    buf = np.zeros((n_(d), 2), np.float32); beat = 60 / 76
    add(buf, reverb(pan(harmonium([note(0, -1), note(7, -1), note(0, 0), note(4, 0)], d), -.15), 2.0, .45), 0, db(-14))
    for k in range(int(d / beat * 2)):
        tt = k * beat / 2
        if k % 8 in (0, 3, 6): add(buf, reverb(pan(drum(95, .5, .5), .1), 1.6, .4), tt, db(-16))
        if k % 8 in (2, 5, 7): add(buf, reverb(pan(drum(230, .25, .6), .15), 1.6, .4), tt, db(-19))
        if k % 2 == 1: add(buf, reverb(pan(manjira(.3) * .7, .4), 1.4, .35), tt, db(-26))
    return buf

def realfile(path, d, start=0.0):
    x, sr = sf.read(path, always_2d=True); x = x.astype(np.float32)
    if sr != SR: x = signal.resample_poly(x, SR, sr, axis=0).astype(np.float32)
    if x.shape[1] == 1: x = np.repeat(x, 2, 1)
    x = x[n_(start):n_(start) + n_(d)]
    if len(x) < n_(d): x = np.concatenate([x, np.zeros((n_(d) - len(x), 2), np.float32)])
    return x[:, :2]


# ------------------------------------------------------------------ music: tanpura + santoor in a chosen raga
SA = 146.83
def note(deg, octv=0): return SA * 2 ** (octv + deg / 12)
SEMI = {'S': 0, 'R': 2, 'G': 4, 'M': 5, 'M#': 6, 'P': 7, 'D': 9, 'N': 11}
def parse(tok):
    o = tok.count("'") - tok.count('.'); base = tok.replace("'", '').replace('.', ''); return SEMI[base], o
RAGAS = {  # evening Yaman (tivra Ma), pentatonic Bhupali, Pahadi (folk, hills)
    'yaman': ["N. R G - R S - -", "G M# D N - D P -", "M# G R - G R S -", "P D N S' R' - S' -", "N D P M# G - R S", "G M# P - M# G R -", "N. R G M# D - N D", "P - M# G R - S -"],
    'bhupali': ["S R G - P G R -", "G P D S' - D P -", "P D S' R' G' - R' S'", "D P G R S - - -", "G R S D. S R G -", "P G D P G R S -"],
    'pahadi': ["S R G - G M G R", "G P D - P M G -", "R G R S N. S - -", "P D N S' - N D P", "M G R G - R S -", "S G P D P M G R"],
}
FINAL = {'yaman': 2, 'bhupali': 3, 'pahadi': 4}
def tanpura(d):
    out = np.zeros(n_(d), np.float32); cycle = [(note(7, -1), 0), (note(0), 1.05), (note(0), 2.1), (note(0, -1), 3.15)]; plucks = {}
    for f, _ in cycle:
        if f not in plucks: s = ks(f, 5.5, 0.9993, 0.6); plucks[f] = norm(s + hp(np.tanh(s * 4), 1500) * 0.15, 0.5)
    t0 = 0.0
    while t0 < d:
        for f, off in cycle:
            i = n_(t0 + off)
            if i >= len(out): break
            p = plucks[f] * rng.uniform(.85, 1); m = min(len(p), len(out) - i); out[i:i + m] += p[:m]
        t0 += 4.2
    return lp(out, 4000)
def santoor(d, starts, raga):
    out = np.zeros(n_(d), np.float32); beat = 0.42; ph_list = RAGAS[raga]
    for t0, ph in starts:
        toks = ph_list[ph % len(ph_list)].split(); k = 0
        while k < len(toks):
            hold = 1
            while k + hold < len(toks) and toks[k + hold] == '-': hold += 1
            deg, o = parse(toks[k]); f = note(deg, o + 1)
            dur = beat * hold + 1.2; s = np.zeros(n_(dur), np.float32)
            for j, st in enumerate([0.0] + ([beat * 0.5 * j for j in range(1, hold * 2)] if hold > 1 else [])):
                e = lp(white(n_(0.004)), 7000) * (1 if j == 0 else 0.45)
                a = ks(f, dur - st, 0.9965, excite=e) + 0.5 * ks(f * 1.0018, dur - st, 0.9965, excite=e)
                s[n_(st):n_(st) + len(a)] += a[:len(s) - n_(st)]
            i = n_(t0 + k * beat)
            if i < len(out): m = min(len(s), len(out) - i); out[i:i + m] += s[:m]
            k += hold
    return hp(out, 180)
def music_track(total, raga='yaman', sa=146.83):
    global SA
    SA = sa; phrase_t = [0.6, 4.4]; t = 9.0
    while t < total - 4: phrase_t.append(t); t += rng.uniform(4.2, 6.0)
    phrase_t.append(total - 4.6)
    starts = [(tt, k if tt < total - 5 else FINAL[raga]) for k, tt in enumerate(phrase_t)]
    return reverb(stereo(norm(tanpura(total + 1) * 0.55 + santoor(total + 1, starts, raga), 0.7), 0.5), 2.0, 0.35)


# ------------------------------------------------------------------ recipes
ONE_SHOT = {
    'horn': lambda e: pan(horn('electric', e.get('len', .28)), e.get('pan', 0)),
    'horn2': lambda e: pan(np.concatenate([horn('electric', .22), np.zeros(n_(.08), np.float32), horn('electric', .22)]), e.get('pan', 0)),
    'beep': lambda e: pan(horn('scooter', e.get('len', .16)), e.get('pan', .5)),
    'scooter': lambda e: scooter_pass(e.get('len', 3.0), e.get('side', 1)),
    'bell': lambda e: reverb(pan(bell(e.get('f0', 620), e.get('len', 4), .9), e.get('pan', 0)), 1.8, .5),
    'smallbell': lambda e: pan(bell(e.get('f0', 2500), .5, .5, 1.3), e.get('pan', 0)),
    'koel': lambda e: reverb(pan(bird('koel'), e.get('pan', 0)), 2.0, .55),
    'kite': lambda e: reverb(pan(bird('kite'), e.get('pan', 0)), 1.5, .5),
    'clink': lambda e: pan(clink(), e.get('pan', 0)),
    'cowbell': lambda e: pan(np.concatenate([cowbell(), cowbell() * .6]), e.get('pan', 0)),
    'conch': lambda e: reverb(pan(conch(e.get('len', 2.8)), e.get('pan', 0)), 2.4, .5),
    'tok': lambda e: pan(tok(e.get('f0', 620)), e.get('pan', 0)),
}

def speed_curve(d, N):
    return np.interp(np.arange(n_(d)) / SR * 30, [0, 36, N - 66, N - 14, N], [0, 1, 1, 0, 0])

def scene_audio(sc, d, root='.'):
    N = sc['frames']; buf = np.zeros((n_(d), 2), np.float32); motion = sc.get('motion', 'arrive')
    for L in sc.get('sound', []):
        g = db(L.get('gain', -12)); k = L.get('layer'); ev = L.get('sound')
        if ev:
            add(buf, ONE_SHOT[ev](L), L.get('at', 0), g); continue
        if k == 'engine': x = auto_engine(d, speed_curve(d, N))
        elif k == 'river': x = stereo(river(d, L.get('roar', 1.0)), .7)
        elif k == 'wind': x = stereo(wind(d, L.get('strength', 1.0), L.get('whistle', 0)), .8)
        elif k == 'steps': x = steps2(d, N, motion, L.get('surface', 'stone'))
        elif k == 'birds': x = birds2(d, L.get('kinds', ['sparrow', 'myna']), L.get('rate', 1.5), L.get('dist', .5))
        elif k == 'crowd': x = babble(d, L.get('voices', 16), 1, L.get('far', .5))
        elif k == 'leaves': x = stereo(leaves_rustle(d, 1.0), .8)
        elif k == 'cicadas': x = stereo(cicadas(d, 1.0), .5)
        elif k == 'sizzle': x = pan(sizzle(d) * np.interp(tvec(d), [0, L.get('until', d) * .5, L.get('until', d), d + .01], [1, 1, .3, .2]), L.get('pan', -.3))
        elif k == 'traffic': x = traffic(d)
        elif k == 'rain': x = rainfall(d)
        elif k == 'water': x = lapping(d)
        elif k == 'guitar':
            gt = np.zeros(n_(d), np.float32)
            for j, ch in enumerate([[196, 247, 294, 392], [165, 196, 247, 330], [131, 165, 196, 262], [147, 185, 220, 294]] * 3):
                i = n_(0.3 + j * 1.5)
                if i >= len(gt): break
                s = guitar_strum(ch, 1.8); m = min(len(s), len(gt) - i); gt[i:i + m] += s[:m]
            x = reverb(pan(gt, L.get('pan', -.5)), 1.2, .45)
        elif k == 'radio':
            hm = np.zeros(n_(d), np.float32)
            for j, ch in enumerate([[note(0), note(7)], [note(4), note(11)], [note(2), note(9)], [note(0), note(7)]] * 3):
                i = n_(j * 1.9)
                if i >= len(hm): break
                s = harmonium(ch, 2.2); m = min(len(s), len(hm) - i); hm[i:i + m] += s[:m]
            x = reverb(pan(bp(hm, 300, 3200), L.get('pan', .5)), 0.9, .4)
        elif k == 'aarti': x = np.zeros((n_(d), 2), np.float32); add(x, aarti(d - L.get('at', 0)), L.get('at', 0))
        elif k == 'kirtan': x = np.zeros((n_(d), 2), np.float32); add(x, kirtan(d - L.get('at', 0)), L.get('at', 0))
        elif k == 'file': x = realfile(os.path.join(root, L['path']), d, L.get('from', 0.0))
        else: raise ValueError(f"unknown sound layer {k!r} in scene {sc['id']}")
        buf += x[:len(buf)] * g
    return buf * db(sc.get('sound_gain', 0))

def map_audio(page, d, leg_mode=None, n_pins=4):
    buf = np.zeros((n_(d), 2), np.float32)
    add(buf, pan(rustle(0.7), -0.2), 0.05, db(-14))
    if page == 'intro':
        for j in range(n_pins): add(buf, pan(tok(rng.uniform(560, 700)), rng.uniform(-.4, .4)), 2.0 + j * 0.2, db(-22))
        add(buf, reverb(pan(bell(880, 3.0, 1, .6), .1), 1.6, .4), 3.2, db(-24))
    elif page == 'end':
        add(buf, reverb(pan(bell(330, 6.0, 1.2), 0), 2.2, .45), 0.4, db(-12)); add(buf, pan(rustle(0.8), 0.2), 4.0, db(-18))
    else:
        if leg_mode == 'auto':
            add(buf, auto_engine(d, np.interp(tvec(d), [0, .4, 2.3, 2.8], [0, 1, 1, 0])), 0, db(-24)); add(buf, pan(horn('electric', .12), .2), 1.3, db(-28))
        elif leg_mode == 'boat':
            add(buf, lapping(d), 0, db(-22))
            for j in range(4): add(buf, pan(bp(white(n_(.25)), 400, 3000) * np.exp(-np.arange(n_(.25)) / (0.05 * SR)), -.3 if j % 2 else .3), 0.5 + j * 0.55, db(-26))
        else:
            for j in range(8): add(buf, pan(footstep('stone') * .6, -.2 if j % 2 else .2), 0.35 + j * 0.27, db(-28))
        add(buf, reverb(pan(bell(1320, 1.5, 1, .8), .3), 1.0, .3), 2.55, db(-27))
    return buf

def build_mix(tour, timeline, out_dir, root='.'):
    """returns per-segment level report; writes mix_raw.wav, stem_ambience.wav, stem_music.wav"""
    segs, T, total = timeline['segments'], timeline['xfade'], timeline['total']
    scenes = {s['id']: s for s in tour['scenes']}; legs = tour['map']['legs']
    amb = np.zeros((n_(total) + SR, 2), np.float32)
    for s in segs:
        if s['kind'] == 'map':
            leg = legs[int(s['name'][3:]) - 1]['mode'] if s['name'].startswith('hop') else None
            a = map_audio(s['name'], s['dur'], leg, len(tour['map']['pins']))
        else:
            a = scene_audio(scenes[s['name']], s['dur'], root)
        add(amb, fades(a, T if s['start'] > 0 else 0.05, T), s['start'])
    mc = tour.get('music', {}); lv = {'map': -3, 'ride': -7, 'walk': -6}; lv.update(mc.get('levels', {}))
    mus = music_track(total, mc.get('raga', 'yaman'), mc.get('sa', 146.83))
    gain = np.full(len(amb), db(-11), np.float32)
    for s in segs:
        g = lv['map'] if s['kind'] == 'map' else scenes[s['name']].get('music', lv[scenes[s['name']]['kind']])
        gain[n_(s['start'] + 0.35):n_(s['start'] + s['dur'] - 0.35)] = db(g)
    gain = signal.sosfiltfilt(signal.butter(1, 0.6, 'lowpass', fs=SR, output='sos'), gain).astype(np.float32)
    mus = fades(mus[:len(gain)] * gain[:len(mus), None], 0.3, 2.5)
    mix = amb[:len(mus)] + mus * db(-2)
    mix = np.stack([hp(mix[:, c], 45, 4) for c in range(2)], 1)[:n_(total)]
    mix = fades(mix, 0.05, 1.5)
    sf.write(f'{out_dir}/stem_ambience.wav', amb[:n_(total)], SR); sf.write(f'{out_dir}/stem_music.wav', mus[:n_(total)], SR)
    sf.write(f'{out_dir}/mix_raw.wav', norm(mix, 0.95), SR)
    r = lambda y: 20 * np.log10(np.sqrt(np.mean(y ** 2)) + 1e-9); rep = []
    for s in segs:
        i0, i1 = n_(s['start'] + T), n_(s['start'] + s['dur'] - T)
        rep.append(f"{s['name']:8s} mix {r(mix[i0:i1]):6.1f} dB | ambience {r(amb[i0:i1]):6.1f} | music {r(mus[i0:i1]):6.1f}")
    return rep
