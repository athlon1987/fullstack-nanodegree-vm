# Original soundtrack for the film: futuristic cinematic electronica in D minor, 128 BPM grid
# (half-time feel), synthesised from scratch (no samples).
# python3 tools/music.py soundtrack.wav [--stats]
#
# Bar = 1.875 s. Structure (bars):  0-3 opening (counter) | 4-7 sequencer enters (globe) |
# 8-14 half-time pulse | 15-18 build | 19-26 drop A | 27-33 drop B + motif | 34-39 breakdown + build | 40-41 finale | 42 final chord.
# These sections are then spliced into the film's order (see "arrangement" below); the film's cuts are mapped onto the
# output's bar lines in src/main.js (SYNC).
import sys
import numpy as np
from scipy import signal

SR = 44100
BPM = 128
BEAT = 60 / BPM
BAR = 4 * BEAT
S16 = BEAT / 4
DUR = 80.0
N = int(DUR * SR) + SR * 3
rng = np.random.default_rng(7)


def bt(bar, step=0):  # bar + 16th step -> seconds
    return bar * BAR + step * S16


def mf(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def buf():
    return np.zeros((N, 2))


def add(dst, t, sig, gain=1.0, pan=0.0):
    i = int(round(t * SR))
    if sig.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        sig = np.stack([sig * l * 1.414, sig * r * 1.414], 1)
    n = min(len(sig), N - i)
    if n > 0 and i >= 0:
        dst[i:i + n] += sig[:n] * gain


def tt(dur):
    return np.arange(int(dur * SR)) / SR


def saw(freq, n, phase=0.0):
    """PolyBLEP band-limited saw; freq may be scalar or per-sample array."""
    f = np.broadcast_to(np.asarray(freq, float), (n,))
    dt = f / SR
    ph = (phase + np.cumsum(dt)) % 1.0
    y = 2 * ph - 1
    m = ph < dt
    x = ph[m] / dt[m]
    y[m] -= x + x - x * x - 1
    m = ph > 1 - dt
    x = (ph[m] - 1) / dt[m]
    y[m] -= x * x + x + x + 1
    return y


def adsr(n, a, d, s, r, hold):
    t = np.arange(n) / SR
    e = np.where(t < a, t / max(a, 1e-4), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)))
    rel = t > hold
    e[rel] *= np.exp(-(t[rel] - hold) / max(r, 1e-4))
    return e


def biquad(kind, fc, q=0.707, gain_db=0):
    fc = min(max(fc, 20), SR * 0.45)
    w = 2 * np.pi * fc / SR
    al = np.sin(w) / (2 * q)
    c = np.cos(w)
    if kind == 'lp':
        b = [(1 - c) / 2, 1 - c, (1 - c) / 2]
        a = [1 + al, -2 * c, 1 - al]
    elif kind == 'hp':
        b = [(1 + c) / 2, -(1 + c), (1 + c) / 2]
        a = [1 + al, -2 * c, 1 - al]
    else:  # bandpass (constant 0 dB peak)
        b = [al, 0, -al]
        a = [1 + al, -2 * c, 1 - al]
    return np.array(b) / a[0], np.array(a) / a[0]


def filt(x, kind, fc, q=0.707):
    b, a = biquad(kind, fc, q)
    return signal.lfilter(b, a, x, axis=0)


def sweep(x, kind, fc_fn, q=0.707, block=256):
    """Time-varying filter: fc_fn(t_seconds_array) evaluated per block."""
    y = np.zeros_like(x)
    zi = None
    for i in range(0, len(x), block):
        seg = x[i:i + block]
        b, a = biquad(kind, float(fc_fn(np.array([(i + block / 2) / SR]))[0]), q)
        if zi is None:
            zi = np.zeros((2,) + seg.shape[1:])
        y[i:i + block], zi = signal.lfilter(b, a, seg, axis=0, zi=zi)
    return y


def noise(n):
    return rng.standard_normal(n)


def sstep(a, b, x):
    x = np.clip((x - a) / (b - a), 0, 1)
    return x * x * (3 - 2 * x)



# ---------------------------------------------------------------- instruments


def kick(gain=1.0, lp=None):
    t = tt(0.42)
    f = 48 + 150 * np.exp(-t * 32) + 40 * np.exp(-t * 180)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) * np.exp(-t * 6.5) * (1 - np.exp(-t * 900))
    click = noise(len(t)) * np.exp(-t * 600) * 0.25
    y = np.tanh((y + click) * 1.8) / np.tanh(1.8)
    if lp:
        y = filt(y, 'lp', lp)
    return y * gain


def clap():
    t = tt(0.32)
    n = filt(noise(len(t)), 'bp', 1600, 0.9)
    e = np.zeros(len(t))
    for d in (0, 0.009, 0.019, 0.028):
        m = t >= d
        e[m] += np.exp(-(t[m] - d) * (90 if d < 0.028 else 16))
    y = n * e
    return np.stack([y, filt(y, 'bp', 1900, 0.9) * 1.1], 1) * 0.7


def snare(bright=1.0):
    t = tt(0.22)
    n = filt(noise(len(t)), 'bp', 2600 * bright, 0.6) * np.exp(-t * 22)
    tone = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * 0.5
    return n + tone


def hat(open_=False):
    t = tt(0.3 if open_ else 0.06)
    y = filt(filt(noise(len(t)), 'hp', 7500), 'hp', 7500) * np.exp(-t * (14 if open_ else 70))
    return y


def crash(dur=2.6):
    t = tt(dur)
    y = filt(noise(len(t)), 'hp', 3800) * np.exp(-t * 2.2)
    metal = sum(np.sign(np.sin(2 * np.pi * f * t)) for f in (3120, 4430, 5710, 6890)) * 0.05 * np.exp(-t * 3)
    y = y + filt(metal, 'hp', 3000)
    return np.stack([y, np.roll(y, 211)], 1) * 0.55


def impact(dur=2.2, gain=1.0):
    t = tt(dur)
    f = 30 + 55 * np.exp(-t * 7)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.4)
    hit = filt(noise(len(t)), 'lp', 1800) * np.exp(-t * 9) * 0.6
    return np.tanh((boom + hit) * 1.5) * gain


def riser(dur, f0=300, f1=9000, gain=1.0):
    n = int(dur * SR)
    x = np.stack([noise(n), noise(n)], 1)
    y = sweep(x, 'bp', lambda tt_: f0 * (f1 / f0) ** (tt_ / dur), 1.4)
    env = (np.arange(n) / n) ** 1.8
    t = np.arange(n) / SR
    pitch = saw(220 * 2 ** (2.0 * (t / dur) ** 1.5), n) * 0.12 * env
    return (y * env[:, None] * 1.6 + pitch[:, None]) * gain


def downlifter(dur=2.0, gain=1.0):
    n = int(dur * SR)
    x = np.stack([noise(n), noise(n)], 1)
    y = sweep(x, 'bp', lambda tt_: 7000 * (200 / 7000) ** (tt_ / dur), 1.2)
    env = np.exp(-np.arange(n) / SR * 2.2)
    return y * env[:, None] * gain


def supersaw(m, dur, voices=7, detune=0.22, rel=0.25, a=0.005, s=1.0, d=0.3):
    n = int((dur + rel * 4) * SR)
    l = np.zeros(n)
    r = np.zeros(n)
    f = mf(m)
    for v in range(voices):
        dv = (v - (voices - 1) / 2) / ((voices - 1) / 2)
        fv = f * 2 ** (dv * detune / 12)
        y = saw(fv, n, rng.random())
        pan = dv * 0.9
        l += y * np.cos((pan + 1) * np.pi / 4)
        r += y * np.sin((pan + 1) * np.pi / 4)
    e = adsr(n, a, d, s, rel, dur)
    return np.stack([l, r], 1) * e[:, None] / voices * 1.6


def pluck(m, dur, bright=3000):
    n = int((dur + 0.5) * SR)
    t = np.arange(n) / SR
    y = saw(mf(m), n, 0) * 0.6 + saw(mf(m) * 1.004, n, 0.3) * 0.5
    y = sweep(y, 'lp', lambda x: 300 + bright * np.exp(-x * 14), 1.1)
    return y * np.exp(-t * 6.5)


def sub(m, dur):
    n = int((dur + 0.05) * SR)
    t = np.arange(n) / SR
    e = np.minimum(1, t / 0.004) * np.minimum(1, np.maximum(0, (dur + 0.05 - t) / 0.03))
    return np.sin(2 * np.pi * mf(m) * t) * e




def fm_bell(m, dur=1.2, ratio=3.0, index=2.4, decay=3.2):
    n = int(dur * SR)
    t = np.arange(n) / SR
    fc = mf(m)
    mod = np.sin(2 * np.pi * fc * ratio * t) * index * np.exp(-t * 7)
    y = np.sin(2 * np.pi * fc * t + mod) * np.exp(-t * decay)
    y += 0.25 * np.sin(2 * np.pi * fc * 2.01 * t) * np.exp(-t * decay * 2)
    return y * np.minimum(1, t / 0.002)


def blip(freq, dur=0.04):
    t = tt(dur)
    return np.sin(2 * np.pi * freq * t) * np.exp(-t * 90) * np.minimum(1, t / 0.001)


def seq_note(m, dur, cutoff, res=3.0, accent=1.0):
    n = int((dur + 0.03) * SR)
    t = np.arange(n) / SR
    y = saw(mf(m), n, 0.0) * 0.6 + saw(mf(m) * 0.997, n, 0.5) * 0.4
    y = sweep(y, 'lp', lambda x: cutoff * (1 + 2.5 * accent * np.exp(-x * 30)), res, block=128)
    e = np.minimum(1, t / 0.002) * np.exp(-t * 9) * np.minimum(1, np.maximum(0, (dur + 0.03 - t) / 0.02))
    return y * e * (0.75 + 0.25 * accent)


def braam(notes, dur=2.6, gain=1.0):
    n = int(dur * SR)
    out = np.zeros((n, 2))
    for m in notes:
        out += supersaw(m, dur - 0.6, voices=9, detune=0.16, a=0.12, d=1.0, s=0.8, rel=0.5)[:n]
    t = np.arange(n) / SR
    out = sweep(out, 'lp', lambda x: 180 + 1900 * np.exp(-((x - 0.35) / 0.5) ** 2) + 250 * np.exp(-x), 1.3)
    return np.tanh(out * 1.8) * gain


def tom(freq=110, dur=0.5):
    t = tt(dur)
    f = freq * (1 + 0.6 * np.exp(-t * 18))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7)
    y += filt(noise(len(t)), 'bp', 1500, 0.8) * np.exp(-t * 40) * 0.25
    return np.tanh(y * 1.4)


def kick_cine(gain=1.0, lp=None):
    t = tt(0.75)
    f = 38 + 120 * np.exp(-t * 22) + 50 * np.exp(-t * 160)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5.5) * (1 - np.exp(-t * 900))
    y += noise(len(t)) * np.exp(-t * 700) * 0.18
    y = np.tanh(y * 2.0) / np.tanh(2.0)
    if lp:
        y = filt(y, 'lp', lp)
    return y * gain


def snare_cine():
    t = tt(0.45)
    n = filt(noise(len(t)), 'bp', 2200, 0.5) * np.exp(-t * 11)
    body = np.sin(2 * np.pi * (180 + 40 * np.exp(-t * 30)) * t) * np.exp(-t * 18) * 0.6
    return np.tanh((n + body) * 1.3)


def sub_drop(dur=1.8, gain=1.0):
    t = tt(dur)
    f = 30 + 60 * np.exp(-t * 2.5)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6) * np.minimum(1, t / 0.01) * gain


def shepard(dur, base=110, gain=1.0):
    """Endlessly rising tone: octave-spaced voices gliding up with a bell-shaped spectral window."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for k in range(6):
        pos = (k + t / dur * 1.5) % 6          # octave position over time
        f = base * 2 ** pos
        amp = np.exp(-((pos - 3) / 1.2) ** 2)
        ph = 2 * np.pi * np.cumsum(f) / SR
        y += (np.sin(ph) + 0.3 * np.sin(2 * ph)) * amp
    return y * (t / dur) ** 1.4 * gain / 3


def lead_note(m, dur):
    n = int((dur + 0.5) * SR)
    t = np.arange(n) / SR
    vib = 1 + 0.004 * np.sin(2 * np.pi * 5.2 * t) * sstep(0.25, 0.6, t)
    f = mf(m) * vib
    y = saw(f, n, 0.1) * 0.5 + saw(f * 1.006, n, 0.6) * 0.5 + np.sin(2 * np.pi * np.cumsum(f / 2) / SR) * 0.35
    y = filt(y, 'lp', 2600, 0.9)
    return y * adsr(n, 0.04, 0.4, 0.75, 0.3, dur)


# ---------------------------------------------------------------- harmony (D minor)
Dm, Bb, F, C = 'Dm', 'Bb', 'F', 'C'
PAD = {Dm: [50, 57, 62, 65, 69], Bb: [46, 53, 58, 62, 69], F: [53, 57, 60, 64, 69], C: [48, 55, 62, 64, 67]}
ROOT = {Dm: 38, Bb: 34, F: 41, C: 36}
LOOP = [Dm, Bb, F, C]


def chord_at(bar):
    if bar <= 14:
        return LOOP[bar % 4]
    if bar in (15, 16):
        return Bb
    if bar in (17, 18):
        return C
    if 19 <= bar <= 33:
        return LOOP[(bar - 19) % 4]
    return {34: Dm, 35: Bb, 36: F, 37: C, 38: Bb, 39: C, 40: Dm, 41: Bb}.get(bar, Dm)


MOTIF = {Dm: [(0, 6, 69), (6, 2, 72), (8, 8, 74)], Bb: [(0, 6, 74), (6, 2, 72), (8, 8, 70)],
         F: [(0, 6, 69), (6, 2, 72), (8, 8, 77)], C: [(0, 10, 76), (10, 6, 74)]}
SEQ = [0, 0, 12, 0, 0, 7, 0, 12, 0, 0, 12, 0, 0, 7, 12, 0]
ACC = [1, .3, .7, .3, .5, .8, .3, .6, 1, .3, .7, .3, .5, .8, .4, .6]
ARP = [0, 2, 4, 1, 3, 4, 2, 1, 0, 2, 4, 3, 1, 4, 2, 3]

# ---------------------------------------------------------------- arrangement
DRUMS, BASS, PADS, LEAD, BELLS, FX = buf(), buf(), buf(), buf(), buf(), buf()
kicks = []
drng = np.random.default_rng(11)


def seq_cutoff(bar):
    if bar < 4:
        return 0
    if bar <= 18:
        return 260 + (bar - 4) ** 1.6 * 38
    if 19 <= bar <= 33 or 40 <= bar <= 41:
        return 1250 if bar < 27 else 1500
    if 34 <= bar <= 37:
        return 420
    return 600 + (bar - 38) * 350


for bar in range(0, 42):
    ch = chord_at(bar)
    pad, root = PAD[ch], ROOT[ch]
    drop = 19 <= bar <= 33 or 40 <= bar <= 41

    # pads: wide, slow, always present (thinner in the drop where the sequencer carries it)
    pg = 0.2 if bar < 4 else 0.14 if not drop else 0.11
    for m in pad:
        add(PADS, bt(bar), supersaw(m, BAR, voices=5, detune=0.12, a=0.6 if bar < 19 else 0.15, d=1.0, s=0.9, rel=0.9), pg)
    # high shimmer: sine cluster with slow tremolo
    if bar < 19 or bar >= 34:
        n_ = int((BAR + 0.6) * SR)
        tq = np.arange(n_) / SR
        sh = sum(np.sin(2 * np.pi * mf(m + 24) * tq + i) for i, m in enumerate(pad[2:])) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.8 * tq)) * sstep(0, 0.5, tq) * sstep(BAR + 0.6, BAR, tq)
        add(PADS, bt(bar), sh, 0.012, 0.0)

    # sequencer bass (16ths)
    cut = seq_cutoff(bar)
    if cut and bar != 18:
        for s in range(16):
            if bar == 17 and s >= 12:
                continue
            add(BASS, bt(bar, s), seq_note(root + SEQ[s], S16 * 0.9, cut, 3.2 if not drop else 2.6, ACC[s]), 0.5 if bar < 19 else 0.3 if bar >= 34 and bar < 40 else 0.19, 0.15 * np.sin(s))
    # sub under the drop / finale
    if drop:
        add(BASS, bt(bar), sub(root, BAR), 0.17)

    # glass arpeggio (FM bells), 16ths, upper register
    if bar >= 4:
        tones = [m + 12 for m in pad]
        for s in range(16):
            if bar < 8 and s % 2:
                continue
            g = (0.05 if bar < 15 else 0.035 if 19 <= bar <= 26 else 0.06) * (1.25 if s % 4 == 0 else 1.0)
            add(BELLS, bt(bar, s), fm_bell(tones[ARP[s]], 0.9, 3.0, 1.8, 5.0), g, 0.55 * (1 if s % 2 else -1))
    # data blips
    if bar < 34:
        for s in range(16):
            if drng.random() < (0.18 if bar < 8 else 0.28):
                add(BELLS, bt(bar, s), blip(drng.choice([2349, 2794, 3136, 3520, 4186])), 0.035, drng.uniform(-0.9, 0.9))

    # heroic motif: drop B and finale
    if 27 <= bar <= 33 or bar >= 40:
        for st, ln, m in MOTIF[ch]:
            add(LEAD, bt(bar, st), lead_note(m, ln * S16 * 0.95), 0.2)
            add(BELLS, bt(bar, st), fm_bell(m + 12, 1.6, 2.0, 1.2, 2.2), 0.06)

    # drums
    if 4 <= bar <= 7:   # distant heartbeat on 1 and 3
        for s in (0, 8):
            add(DRUMS, bt(bar, s), kick_cine(0.4, lp=140 + (bar - 4) * 40))
    if 8 <= bar <= 14:  # half-time pulse
        for s in (0, 10):
            add(DRUMS, bt(bar, s), kick_cine(0.55)); kicks.append(bt(bar, s))
        add(DRUMS, bt(bar, 8), snare_cine(), 0.22)
        for s in range(0, 16, 2 if bar < 12 else 1):
            add(DRUMS, bt(bar, s), hat(), 0.05 + 0.03 * (s % 4 == 2), 0.3)
    if drop:
        ks = (0, 7, 10, 14) if bar % 4 == 3 else (0, 7, 10)
        for s in ks:
            add(DRUMS, bt(bar, s), kick_cine(0.56)); kicks.append(bt(bar, s))
        add(DRUMS, bt(bar, 8), snare_cine(), 0.33)
        add(DRUMS, bt(bar, 8), clap(), 0.18)
        for s in range(16):
            add(DRUMS, bt(bar, s), hat(), 0.045 + 0.04 * (s % 4 == 2) + 0.02 * (s % 2), -0.25)
        for s in (4, 12):
            add(DRUMS, bt(bar, s), blip(1400, 0.03), 0.12, 0.4)  # rim tick
        if bar in (22, 26, 30, 33, 41):  # tom fills into the next phrase
            for s, f in ((12, 140), (13, 120), (14, 100), (15, 82)):
                add(DRUMS, bt(bar, s), tom(f), 0.35, (s - 13.5) / 3)

# ---- build 15-18: toms, rising snare roll, shepard tone, riser
for bar in (15, 16, 17, 18):
    hits = {15: (0, 6, 8, 12), 16: (0, 3, 6, 8, 10, 12, 14), 17: tuple(range(0, 16, 2)), 18: tuple(range(0, 12))}[bar]
    for s in hits:
        prog = ((bar - 15) * 16 + s) / 60
        add(DRUMS, bt(bar, s), tom(90 + 50 * prog), 0.22 + 0.25 * prog, 0.3 * np.sin(s))
        if bar >= 17:
            add(DRUMS, bt(bar, s), snare_cine(), 0.08 + 0.22 * prog)
    if bar <= 16:
        add(DRUMS, bt(bar), kick_cine(0.6)); kicks.append(bt(bar))
add(FX, bt(15), shepard(bt(18, 12) - bt(15), 70, 0.22)[:, None] * np.ones(2))
add(FX, bt(15), riser(bt(18, 12) - bt(15), 300, 9000, 0.3))
# breakdown build 38-39
for bar in (38, 39):
    for s in (range(0, 16, 4) if bar == 38 else range(0, 16, 2)):
        prog = ((bar - 38) * 16 + s) / 32
        add(DRUMS, bt(bar, s), tom(85 + 40 * prog), 0.2 + 0.2 * prog)
    add(DRUMS, bt(bar), kick_cine(0.5, lp=300 + 500 * (bar - 38)))
add(FX, bt(38), riser(BAR * 2, 300, 8000, 0.26))
add(FX, bt(38), shepard(BAR * 2, 80, 0.15)[:, None] * np.ones(2))
add(FX, bt(6), riser(BAR * 2, 400, 6000, 0.16))
add(FX, bt(25), riser(BAR * 2, 500, 7000, 0.12))

# ---- braams, impacts, swells on the film's cuts
BR = {8: [26, 33], 19: [26, 33, 38], 27: [22, 29, 34], 34: [26, 33], 40: [26, 33, 38], 42: [26, 33, 38]}
for b, notes in BR.items():
    add(PADS, bt(b), braam(notes, 2.8 if b != 42 else 1.25), 0.32 if b in (19, 40, 42) else 0.22)
for b, g in ((8, 0.7), (19, 1.0), (23, 0.55), (27, 0.75), (29, 0.45), (31, 0.6), (34, 0.5), (40, 0.9), (42, 1.0)):
    add(FX, bt(b), impact(gain=g), 0.38)
    add(FX, bt(b), sub_drop(gain=g), 0.35)
for b in (19, 40, 42):
    add(DRUMS, bt(b), crash(3.0), 0.28)
for tb in (bt(8), bt(19), bt(27), bt(40), bt(42)):  # reverse swells
    rs = fm_bell(74, 1.5, 2.0, 2.0, 1.5)[::-1] * np.linspace(0, 1, int(1.5 * SR)) ** 2
    add(FX, tb - 1.5, rs, 0.18)
    rc = crash(1.4)[::-1]
    add(FX, tb - len(rc) / SR, rc, 0.22)
for b in (19, 34):
    add(FX, bt(b), downlifter(2.4), 0.18)

# ---- the counter (0.3-3.4 s): ticks follow the rolling number, chime when it lands; 135m sting
count = lambda tq: (1 - (1 - np.clip((tq - 0.3) / 3.1, 0, 1)) ** 3) * sstep(0, 0.1, np.clip((tq - 0.3) / 3.1, 0, 1))
tq = np.arange(int(0.25 * SR), int(3.45 * SR)) / SR
v = 1 + 103.5 * count(tq)
steps = np.nonzero(np.diff(np.floor(v / 2.5)))[0]
for i in steps:
    tk = tq[i]
    add(BELLS, tk, blip(1800 + 1600 * count(np.array([tk]))[0], 0.03), 0.05, np.sin(tk * 9) * 0.5)
for m, g in ((86, 0.1), (93, 0.07), (74, 0.08)):
    add(BELLS, 3.4, fm_bell(m, 2.5, 3.0, 1.5, 1.6), g)
for m, g in ((89, 0.08), (81, 0.08)):
    add(BELLS, 3.6, fm_bell(m, 2.5, 2.0, 1.5, 1.8), g, 0.3)
add(FX, 3.4, sub_drop(1.6, 0.5), 0.3)
# logo sting on the final chord
for m, g in ((86, 0.09), (90, 0.06), (93, 0.07), (98, 0.04)):
    add(BELLS, bt(42) + 0.02, fm_bell(m, 1.3, 3.0, 1.2, 2.0), g)
add(BASS, bt(42), sub(26 + 12, 1.2) * np.exp(-np.arange(int(1.25 * SR)) / SR * 1.5), 0.6)

# airport atmosphere: a jet passing overhead at the top of the film
n = int(6.5 * SR)
t = np.arange(n) / SR
x = np.stack([noise(n), noise(n)], 1)
jet = sweep(x, 'lp', lambda q: 500 + 3000 * np.exp(-((q - 2.6) / 1.3) ** 2), 0.9)
jenv = np.exp(-((t - 2.6) / 1.6) ** 2)
pan = np.clip((t - 2.6) / 2.5, -1, 1)
jet[:, 0] *= jenv * (1 - pan) * 0.5
jet[:, 1] *= jenv * (1 + pan) * 0.5
add(FX, 0.0, jet * 0.35)

# ---------------------------------------------------------------- mix
time = np.arange(N) / SR
sc = np.ones(N)
for k in kicks:
    i = int(k * SR)
    seg = np.arange(int(BEAT * SR))
    g = 1 - 0.45 * (1 - sstep(0, 0.2, seg / SR))
    j = min(N, i + len(seg))
    sc[i:j] = np.minimum(sc[i:j], g[:j - i])
sc2 = sc[:, None]

PADS = sweep(PADS, 'lp', lambda q: np.where(q < bt(8), 900 + q * 180, np.where((q > bt(15)) & (q < bt(19)), 3000 + 9000 * (q - bt(15)) / (bt(19) - bt(15)), 12000)), 0.7)

delay_bus = BELLS * 0.5 + LEAD * 0.35
dl = int(BEAT * 0.75 * SR)
echo = np.zeros_like(delay_bus)
for k in range(1, 7):
    sh_ = np.roll(delay_bus, dl * k, axis=0) * (0.45 ** k)
    sh_[:dl * k] = 0
    if k % 2:
        sh_ = sh_[:, ::-1]
    echo += sh_
echo = filt(filt(echo, 'hp', 500), 'lp', 7000)

music = DRUMS * 1.0 + BASS * sc2 * 1.0 + PADS * sc2 * 1.0 + LEAD * sc2 * 1.0 + BELLS * 1.0 + echo * 0.8
rev_in = PADS * 0.3 + LEAD * 0.35 + BELLS * 0.45 + DRUMS * 0.12 + FX * 0.35

rl = int(3.4 * SR)
ir_t = np.arange(rl) / SR
ir = np.stack([noise(rl), noise(rl)], 1) * np.exp(-ir_t * 2.0)[:, None]
ir = filt(filt(ir, 'lp', 7000), 'hp', 220)
ir[: int(0.03 * SR)] = 0
ir /= np.sqrt((ir ** 2).sum(0))
rev = np.stack([signal.oaconvolve(rev_in[:, c], ir[:, c])[:N] for c in range(2)], 1)

dyn = np.interp(time, [0, bt(8), bt(15), bt(18, 12), bt(19), bt(34), bt(34) + 0.01, bt(39), bt(40), 999],
                [1, 0.85, 0.82, 1.0, 1.05, 1.05, 0.85, 0.9, 1.08, 1.08])[:, None]
music *= dyn
mix = music + FX + rev * 0.6
if '--stats' in sys.argv:
    secs = (('open', 0, bt(8)), ('pulse', bt(8), bt(15)), ('build', bt(15), bt(19)), ('dropA', bt(19), bt(27)), ('dropB', bt(27), bt(34)), ('break', bt(34), bt(40)))
    for nm, bus in (('drums', DRUMS), ('bass', BASS * sc2), ('pads', PADS * sc2), ('lead', LEAD), ('bells', BELLS), ('echo', echo * 0.8), ('fx', FX), ('rev', rev * 0.6), ('MIX', mix)):
        row = []
        for _, a_, b_ in secs:
            seg = bus[int(a_ * SR):int(b_ * SR)]
            row.append(f'{20 * np.log10(np.sqrt((seg ** 2).mean()) + 1e-9):6.1f}')
        print(f'{nm:6s}', '  '.join(row))
# pre-drop breath: one beat of near-silence before the drop
gap = (time > bt(18, 12)) & (time < bt(19) - 0.01)
mix[gap] = rev[gap] * 0.4 + FX[gap] * 0.6
mix = filt(mix, 'hp', 26)
ref = mix[int(bt(19) * SR):int(bt(27) * SR)]
gnorm = 10 ** ((-13.5 - 20 * np.log10(np.sqrt((ref ** 2).mean()))) / 20)
mix *= gnorm

# ---------------------------------------------------------------- arrangement
# The film's order: KLIA, then the passenger journey (kerbside to aerobridge), the take-off, Beyond KLIA, Growing capacity,
# Penang, One network ... The source sections are spliced into that order (whole bars, so every seam is on a bar line):
#   0-10.75 opening, globe and KLIA (pulse)  | the pre-drop breath beat | 19-22 kerbside (drop A) | 23-26 check-in | 23-26 dwell
#   27-30 x4 pier, Aerotrain, satellite, aerobridge (drop B + motif) | 8-11 take-off into Beyond KLIA (pulse; impact + braam)
#   15-18 Growing capacity (build) | 19-22 Penang (drop A) | 31-end One network to the close.
ARR = [(0, bt(10, 12)), (bt(18, 12), bt(19)), (bt(19), bt(23)), (bt(23), bt(27)), (bt(23), bt(27))] + [(bt(27), bt(31))] * 4 + \
      [(bt(8), bt(12)), (bt(15), bt(19)), (bt(19), bt(23)), (bt(31), N / SR)]
xf = int(0.015 * SR)
parts, pos, seams = [], 0, []
for a, b in ARR:
    ia, ib = int(round(a * SR)), min(N, int(round(b * SR)))
    seg = mix[ia:ib].copy()
    if parts:  # short crossfade with the end of the previous source section
        prev = parts[-1]
        ramp = np.linspace(0, 1, xf)[:, None]
        tail = mix[prev_end:prev_end + xf] if prev_end + xf <= N else np.zeros((xf, 2))
        seg[:xf] = seg[:xf] * ramp + tail * (1 - ramp)
        seams.append(pos / SR)
    parts.append(seg); pos += len(seg); prev_end = ib
mix = np.concatenate(parts, 0)
DUR_OUT = 117.5
mix = mix[: int(DUR_OUT * SR)]
NO = len(mix)
OV = np.zeros((NO + SR * 8, 2))
def ov(t, sig, gain=1.0):
    i = int(round(t * SR))
    if sig.ndim == 1:
        sig = np.stack([sig, sig], 1)
    OV[i:i + len(sig)] += sig * gain
T_CUT, T_MAP = bt(11), bt(39)   # 20.625 s KLIA -> kerbside, 73.125 s take-off -> Beyond KLIA (output time)
# a short riser into the new KLIA -> kerbside cut (the breath beat follows it)
ov(T_CUT - BEAT - BAR, riser(BAR, 400, 7000, 0.22))
# take-off: the engines spool up as the aircraft rolls, a roar as it lifts off and climbs away
dur = 8.0
n = int(dur * SR); tq = np.arange(n) / SR
x = np.stack([noise(n), noise(n)], 1)
t0 = bt(37, 8)   # 70.3125 s: the cut to the runway
roar = sweep(x, 'lp', lambda q: 300 + 2600 * sstep(0.0, 2.2, q) * (1 - 0.65 * sstep(3.2, 7.5, q)), 0.8)
whine = np.sin(2 * np.pi * np.cumsum(900 + 1400 * sstep(0, 2.0, tq)) / SR) * 0.05
renv = sstep(-0.3, 1.6, tq) * (1 - sstep(2.6, 7.5, tq)) ** 1.5
pan = np.clip((tq - 1.2) / 2.0, -0.7, 0.7)
roar[:, 0] = (roar[:, 0] + whine) * renv * (1 - pan) * 0.5
roar[:, 1] = (roar[:, 1] + whine) * renv * (1 + pan) * 0.5
ov(t0, roar, 0.42)
ov(t0, filt(noise(n), 'lp', 90) * renv * 0.5, 0.5)   # rumble
# reverse swell into the map (the source swell before bar 8 is not in this arrangement)
rs = fm_bell(74, 1.5, 2.0, 2.0, 1.5)[::-1] * np.linspace(0, 1, int(1.5 * SR)) ** 2
ov(T_MAP - 1.5, rs, 0.18)
rc = crash(1.4)[::-1]
ov(T_MAP - len(rc) / SR, rc, 0.22)
# let the take-off breathe: ease the music under the roar
duck = 1 - 0.3 * np.interp(np.arange(NO) / SR, [t0 - 0.2, t0 + 0.4, T_MAP - 0.4, T_MAP], [0, 1, 1, 0])
mix = mix * duck[:, None] + OV[:NO] * gnorm

# master: gentle glue + limiter
mix = np.tanh(mix * 0.8) / 0.8
env = np.abs(mix).max(1)
look = int(0.004 * SR)
peak = np.lib.stride_tricks.sliding_window_view(np.pad(env, (0, look)), look + 1).max(1)[:NO]
ceil = 0.9
gain = np.minimum(1, ceil / np.maximum(peak, 1e-6))
gain = signal.lfilter([1 - 0.9995], [1, -0.9995], gain - 1) + 1
gain = np.minimum(gain, ceil / np.maximum(peak, 1e-6))
mix *= gain[:, None]
fade = np.ones(len(mix))
fo = int(0.45 * SR)
fade[-fo:] = np.linspace(1, 0, fo) ** 2
mix *= fade[:, None]
mix /= max(1e-6, np.abs(mix).max()) / 0.93

from scipy.io import wavfile
wavfile.write(sys.argv[1], SR, (mix * 32767).astype(np.int16))
for name, a, b in (('open', 0, 15), ('klia', 15, 20.625), ('kerb+in', 20.625, 43.125), ('pier-ab', 43.125, 70.3125), ('takeoff', 70.3125, 73.125), ('beyond', 73.125, 80.625), ('growing', 80.625, 88.125), ('penang', 88.125, 95.625), ('close', 95.625, 117.5)):
    seg = mix[int(a * SR):int(b * SR)]
    print(f'{name:7s} rms {20 * np.log10(np.sqrt((seg ** 2).mean()) + 1e-9):6.1f} dBFS')
