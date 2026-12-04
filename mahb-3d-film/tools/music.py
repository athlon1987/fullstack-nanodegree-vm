# Original soundtrack for the film: 128 BPM festival house, synthesised from scratch (no samples).
# python3 tools/music.py assets/soundtrack.wav
#
# Bar = 1.875 s. Structure (bars):  0-7 intro | 8-14 groove | 15-18 build | 19-26 drop A |
# 27-33 drop B | 34-39 breakdown + build | 40-41 finale | 42 final chord.
# The film's cuts are mapped onto these bar lines in src/main.js (SYNC).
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


# ---------------------------------------------------------------- harmony
Am, F, C, G = 'Am', 'F', 'C', 'G'
VOICE = {  # pad voicing, bass root (MIDI)
    Am: ([57, 60, 64, 69, 72], 33), F: ([53, 57, 60, 65, 69], 29),
    C: ([55, 60, 64, 67, 72], 36), G: ([55, 59, 62, 67, 71], 31),
}
LOOP = [Am, F, C, G]


def chord_at(bar):
    if bar <= 14:
        return LOOP[bar % 4]
    if bar in (15, 16):
        return F
    if bar in (17, 18):
        return G
    if 19 <= bar <= 33:
        return LOOP[(bar - 19) % 4]
    return {34: Am, 35: F, 36: C, 37: G, 38: F, 39: G, 40: Am, 41: F, 42: C}.get(bar, C)


# hook: (step, length, midi) per chord, 3+3+2 big-room rhythm
def P(n1, n2, n3, n4, n5):
    return [(0, 3, n1), (3, 3, n1), (6, 2, n2), (8, 2, n3), (10, 2, n4), (12, 4, n5)]


HOOK = {Am: P(76, 81, 79, 76, 74), F: P(77, 81, 79, 77, 72), C: P(79, 84, 83, 79, 76), G: P(74, 79, 81, 83, 86)}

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


# ---------------------------------------------------------------- arrangement
DRUMS, BASS, PADS, LEAD, PLUCK, FX = buf(), buf(), buf(), buf(), buf(), buf()
kicks = []


def has_kick(bar):
    return 4 <= bar <= 16 or 19 <= bar <= 33 or 38 <= bar <= 41


for bar in range(0, 42):
    ch = chord_at(bar)
    notes, root = VOICE[ch]
    # --- kick
    if has_kick(bar):
        for b in range(4):
            tk = bt(bar, b * 4)
            if bar <= 7:   # filtered "through the wall" kick in the intro
                add(DRUMS, tk, kick(0.55, lp=180 + (bar - 4) * 120))
            elif 38 <= bar <= 39:
                add(DRUMS, tk, kick(0.6, lp=260 + (bar - 38) * 500 + b * 120))
            else:
                add(DRUMS, tk, kick(0.62))
                kicks.append(tk)
    if bar == 16:   # build: kick doubles in the last build bar of the kick
        for s in (2, 6, 10, 14):
            add(DRUMS, bt(bar, s), kick(0.5))
    # --- clap / hats
    groove = 8 <= bar <= 16 or 19 <= bar <= 33 or 40 <= bar <= 41
    if groove:
        for b in (1, 3):
            add(DRUMS, bt(bar, b * 4), clap(), 0.42)
        for s in (2, 6, 10, 14):
            add(DRUMS, bt(bar, s), hat(True), 0.15, 0.25)
    if bar >= 4 and has_kick(bar) and not (38 <= bar <= 39):
        for s in range(16):
            if s % 2 == 0:
                add(DRUMS, bt(bar, s), hat(), 0.07 + 0.03 * (s % 4 == 2), -0.3)
    if (12 <= bar <= 16) or (19 <= bar <= 33) or (40 <= bar <= 41):  # shaker 16ths
        for s in range(16):
            sh = filt(noise(int(0.05 * SR)), 'bp', 9000, 1.2) * np.exp(-np.arange(int(0.05 * SR)) / SR * 80)
            add(DRUMS, bt(bar, s), sh, 0.05 + 0.04 * (s % 2), 0.35)
    # --- bass
    if 8 <= bar <= 14:  # offbeat house bass
        for s in (2, 6, 10, 14):
            y = filt(saw(mf(root + 12), int(S16 * 1.6 * SR)), 'lp', 520 + (bar - 8) * 60, 1.2) * adsr(int(S16 * 1.6 * SR), 0.003, 0.08, 0.6, 0.03, S16 * 1.3)
            add(BASS, bt(bar, s), y, 0.55)
            add(BASS, bt(bar, s), sub(root + 12, S16 * 1.5), 0.45)
    if 19 <= bar <= 33 or 40 <= bar <= 41:  # rolling drop bass: everything but the kick
        for s in range(16):
            if s % 4 == 0:
                continue
            n = int(S16 * 0.95 * SR)
            y = saw(mf(root + 12), n) * 0.7 + saw(mf(root + 24) * 1.003, n) * 0.25
            y = filt(y, 'lp', 900 if s % 2 else 650, 1.6) * adsr(n, 0.002, 0.06, 0.5, 0.02, S16 * 0.8)
            add(BASS, bt(bar, s), y, 0.19)
        add(BASS, bt(bar), sub(root + 12, BAR), 0.26)
    if 34 <= bar <= 39:  # breakdown sub swell
        add(BASS, bt(bar), sub(root + 12, BAR) * np.linspace(0.4, 1, int((BAR + 0.05) * SR)), 0.35)
    # --- pads (supersaw chords)
    if bar <= 18 or 34 <= bar <= 39:
        for m in notes[:4]:
            add(PADS, bt(bar), supersaw(m, BAR, detune=0.18, a=0.25 if bar < 15 else 0.02, rel=0.5), 0.3 if bar < 8 or 15 <= bar <= 18 else 0.17)
    if 19 <= bar <= 33 or 40 <= bar <= 41:  # stabby drop chords on the off-beats + held layer
        for s in (2, 5, 8, 10, 13):
            for m in notes:
                add(PADS, bt(bar, s), supersaw(m + 12 if m < 60 else m, S16 * 1.6, detune=0.24, rel=0.06, d=0.12, s=0.6), 0.22)
        for m in notes[:3]:
            add(PADS, bt(bar), supersaw(m, BAR, detune=0.2, a=0.01, rel=0.3), 0.16)
    # --- plucks: arpeggio
    if 2 <= bar <= 18 or 34 <= bar <= 39:
        arp = [notes[0] + 12, notes[1] + 12, notes[2] + 12, notes[3] + 12]
        seq = [0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 2, 3, 1, 2]
        for s in range(16):
            br = 900 + min(bar, 18) * 160 if bar <= 18 else 2200
            add(PLUCK, bt(bar, s), pluck(arp[seq[s]], S16 * 0.9, br), 0.2 + 0.06 * (s % 4 == 0), 0.35 * (1 if s % 2 else -1))
    # --- hook
    if 19 <= bar <= 33 or 40 <= bar <= 41:
        for (st, ln, m) in HOOK[ch]:
            m2 = m
            d = ln * S16 * 0.92
            add(LEAD, bt(bar, st), supersaw(m2, d, voices=9, detune=0.3, rel=0.12, d=0.25, s=0.75), 0.42)
            add(LEAD, bt(bar, st), supersaw(m2 - 12, d, voices=5, detune=0.15, rel=0.1, d=0.2, s=0.7), 0.26)
            if bar >= 27:
                add(LEAD, bt(bar, st), pluck(m2 + 12, d, 5000), 0.18)
    if 10 <= bar <= 14 or 34 <= bar <= 37:  # teaser: hook as a soft pluck
        for (st, ln, m) in HOOK[ch]:
            add(PLUCK, bt(bar, st), pluck(m, ln * S16, 2600 if bar < 30 else 3400), 0.32)

# final chord: big C major stab ringing out
for m in [48, 55, 60, 64, 67, 72, 76]:
    add(PADS, bt(42), supersaw(m, 1.0, voices=9, detune=0.28, rel=0.6, d=0.6, s=0.7), 0.24)
add(BASS, bt(42), sub(36, 1.2) * np.exp(-np.arange(int(1.25 * SR)) / SR * 1.5), 0.7)

# ---- build-up 15-18: snare roll accelerating + riser + filter
for bar, div in ((15, 4), (16, 2), (17, 1), (18, 1)):
    for s in range(0, 16, div):
        if bar == 18 and s >= 12:
            continue
        g = 0.12 + 0.3 * ((bar - 15) * 16 + s) / 64
        add(DRUMS, bt(bar, s), snare(1 + (bar - 15) * 0.15), g)
        if bar == 18 and s < 12:
            add(DRUMS, bt(bar, s) + S16 / 2, snare(1.5), g * 0.8)
add(FX, bt(15), riser(BAR * 3.75, 250, 9000, 0.4))
# breakdown build 38-39
for bar, div in ((38, 4), (39, 2)):
    for s in range(0, 16, div):
        add(DRUMS, bt(bar, s), snare(1.1 + (bar - 38) * 0.2), 0.12 + 0.2 * ((bar - 38) * 16 + s) / 32)
add(FX, bt(38), riser(BAR * 2, 300, 8000, 0.35))
# intro riser into the KLIA reveal, small riser into drop B
add(FX, bt(6), riser(BAR * 2, 400, 6000, 0.22))
add(FX, bt(25), riser(BAR * 2, 500, 7000, 0.18))

# accents: impacts + crashes on the film's cuts
for tb, g in ((bt(8), 0.7), (bt(19), 1.0), (bt(23), 0.6), (bt(27), 0.75), (bt(29), 0.45), (bt(31), 0.6), (bt(34), 0.55), (bt(40), 0.9), (bt(42), 1.0)):
    add(FX, tb, impact(gain=g), 0.42)
    add(DRUMS, tb, crash(), 0.5 * g + 0.1)
for tb in (bt(19), bt(34)):
    add(FX, tb, downlifter(2.2), 0.25)
# reverse crash swells into big moments
for tb in (bt(8), bt(19), bt(27), bt(40)):
    rc = crash(1.4)[::-1]
    add(FX, tb - len(rc) / SR, rc, 0.45)

# airport atmosphere: a jet passing overhead at the top of the film
n = int(6.5 * SR)
t = np.arange(n) / SR
x = np.stack([noise(n), noise(n)], 1)
jet = sweep(x, 'lp', lambda q: 500 + 3500 * np.exp(-((q - 2.6) / 1.3) ** 2), 0.9)
jenv = np.exp(-((t - 2.6) / 1.6) ** 2)
pan = np.clip((t - 2.6) / 2.5, -1, 1)
jet[:, 0] *= jenv * (1 - pan) * 0.5
jet[:, 1] *= jenv * (1 + pan) * 0.5
whine = np.sin(2 * np.pi * np.cumsum(1900 - 700 / (1 + np.exp(-(t - 2.6) * 2.5))) / SR) * jenv * 0.05
add(FX, 0.0, jet * 0.55 + whine[:, None])

# ---------------------------------------------------------------- mix
time = np.arange(N) / SR
sc = np.ones(N)
for k in kicks:
    i = int(k * SR)
    seg = np.arange(int(BEAT * SR))
    g = 1 - 0.72 * (1 - sstep(0, 0.22, seg / SR))
    j = min(N, i + len(seg))
    sc[i:j] = np.minimum(sc[i:j], g[:j - i])
sc2 = sc[:, None]

# build-up master low-pass on music (not FX), opens into the drop; the beat before the drop is silent
lp_build = lambda q: np.where(q < bt(15), 20000, np.where(q < bt(18, 12), 600 * (14000 / 600) ** ((q - bt(15)) / (bt(18, 12) - bt(15))), 20000))
PADS = sweep(PADS, 'lp', lambda q: np.minimum(lp_build(q), np.where(q < bt(8), 1200 + q * 120, 20000)), 0.8)
PLUCK = sweep(PLUCK, 'hp', lambda q: np.where((q > bt(15)) & (q < bt(19)), 150 + 900 * (q - bt(15)) / (bt(19) - bt(15)), 120), 0.7)

delay_bus = PLUCK * 0.35 + LEAD * 0.18
dl = int(BEAT * 0.75 * SR)
echo = np.zeros_like(delay_bus)
for k in range(1, 6):
    sh = np.roll(delay_bus, dl * k, axis=0) * (0.42 ** k)
    sh[:dl * k] = 0
    if k % 2:
        sh = sh[:, ::-1]
    echo += sh
echo = filt(filt(echo, 'hp', 400), 'lp', 6000)

music = DRUMS * 1.0 + BASS * sc2 * 1.0 + PADS * sc2 * 1.2 + LEAD * sc2 * 2.0 + PLUCK * sc2 * 1.0 + echo * sc2 * 1.0
rev_in = PADS * 0.25 + LEAD * 0.22 + PLUCK * 0.35 + DRUMS * 0.06 + FX * 0.3

# reverb: decaying stereo noise impulse
rl = int(2.6 * SR)
ir_t = np.arange(rl) / SR
ir = np.stack([noise(rl), noise(rl)], 1) * np.exp(-ir_t * 2.6)[:, None]
ir = filt(filt(ir, 'lp', 6500), 'hp', 250)
ir[: int(0.02 * SR)] = 0
ir /= np.sqrt((ir ** 2).sum(0))
rev = np.stack([signal.oaconvolve(rev_in[:, c], ir[:, c])[:N] for c in range(2)], 1)

# section dynamics: hold the groove back so the drop hits harder
dyn = np.interp(time, [0, bt(8), bt(15), bt(17), bt(18, 12), bt(19), bt(34), bt(34) + 0.01, bt(39), bt(40), 999],
                [1, 0.78, 0.74, 0.86, 1.0, 1.06, 1.06, 0.8, 0.85, 1.06, 1.06])[:, None]
music *= dyn
mix = music + FX + rev * 0.55
if '--stats' in sys.argv:
    secs = (('intro', 0, bt(8)), ('groove', bt(8), bt(15)), ('build', bt(15), bt(19)), ('dropA', bt(19), bt(27)), ('break', bt(34), bt(40)))
    for nm, bus in (('drums', DRUMS), ('bass', BASS * sc2), ('pads', PADS * sc2), ('lead', LEAD * sc2), ('pluck', PLUCK * sc2), ('echo', echo), ('fx', FX), ('rev', rev * 0.55), ('MIX', mix)):
        row = []
        for _, a_, b_ in secs:
            seg = bus[int(a_ * SR):int(b_ * SR)]
            row.append(f'{20 * np.log10(np.sqrt((seg ** 2).mean()) + 1e-9):6.1f}/{20 * np.log10(np.abs(seg).max() + 1e-9):5.1f}')
        print(f'{nm:6s}', '  '.join(row))
# pre-drop breath: one beat of silence (except reverb tail) before the drop
gap = (time > bt(18, 12)) & (time < bt(19) - 0.01)
mix[gap] = rev[gap] * 0.35 + FX[gap] * 0.6
mix = filt(mix, 'hp', 28)
# gain staging: the drop sits around -12 dBFS RMS before the master
ref = mix[int(bt(19) * SR):int(bt(27) * SR)]
mix *= 10 ** ((-12.5 - 20 * np.log10(np.sqrt((ref ** 2).mean()))) / 20)

# intro fade-in for the music bed under the jet
mix *= (0.35 + 0.65 * sstep(0.0, bt(2), time))[:, None]
# master: glue + limiter
mix = np.tanh(mix * 0.9) / 0.9
env = np.abs(mix).max(1)
look = int(0.004 * SR)
peak = np.lib.stride_tricks.sliding_window_view(np.pad(env, (0, look)), look + 1).max(1)[:N]
ceil = 0.89
gain = np.minimum(1, ceil / np.maximum(peak, 1e-6))
gain = signal.lfilter([1 - 0.9995], [1, -0.9995], gain - 1) + 1  # smooth release
gain = np.minimum(gain, ceil / np.maximum(peak, 1e-6))
mix *= gain[:, None]
mix = mix[: int(DUR * SR)]
fade = np.ones(len(mix))
fo = int(0.45 * SR)
fade[-fo:] = np.linspace(1, 0, fo) ** 2
mix *= fade[:, None]
mix /= max(1e-6, np.abs(mix).max()) / 0.93

from scipy.io import wavfile
wavfile.write(sys.argv[1], SR, (mix * 32767).astype(np.int16))
for name, a, b in (('intro', 0, bt(8)), ('groove', bt(8), bt(15)), ('build', bt(15), bt(19)), ('dropA', bt(19), bt(27)), ('dropB', bt(27), bt(34)), ('break', bt(34), bt(40)), ('finale', bt(40), 80)):
    seg = mix[int(a * SR):int(b * SR)]
    print(f'{name:7s} rms {20 * np.log10(np.sqrt((seg ** 2).mean()) + 1e-9):6.1f} dBFS')
