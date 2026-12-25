"""The sounds of the stage and the desk, cut from recordings in the public domain (CC0, Freesound). Sources: docs/credits.md

  python -E art/music/effects.py <folder with <id>.mp3>      writes src/ui/sound/fx-<name>.ogg

Each effect is a list of cuts: (recording, from s, to s, at s, dB, lowest Hz, highest Hz).
The level is the loudest tenth of a second in dB; a fader in the game would only hide a bad balance, so it is set here.
"""
import os, subprocess, sys, numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import FF, OUT, SR, db, eq, phone, rms
RAW = sys.argv[1]
KNOCK = (584941, .96, 1.42)
FX = {
    'tap': (-38, [(742356, 0, .2, 0, 0, 120, 3500)]),                                            # a wooden figure set down: every button
    'page': (-31, [(630019, .04, .6, 0, 0, 200, 9000)]),                                         # a sheet opens
    'crumple': (-27, [(82375, 0, .42, 0, 0, 200, 9000)]),                                        # a demand refused
    'coins': (-25, [(565699, .55, 1.15, 0, 0, 200, 12000)]),                                     # money changes hands
    'stamp': (-23, [(448474, .98, 1.62, 0, 0, 80, 7000)]),                                       # a deal, a charter
    'quill': (-27, [(856167, .4, 1.9, 0, 0, 500, 11000), (759526, .28, .6, 1.5, 2, 80, 6000)]),  # a signature, and the seal under it
    'curtain': (-25, [(718599, .1, 1.18, 0, 0, 150, 9000), (547838, .25, .8, 1.15, -5, 150, 9000)]),  # closes at once, opens after 1.2 s, as in stage.tsx
    'knocks': (-24, [(*KNOCK, 0, 0, 60, 5000), (*KNOCK, .5, 0, 60, 5000), (*KNOCK, 1, 2, 60, 5000)]),  # the three knocks before the curtain in an old theatre
    'build': (-26, [(707864, .15, 1.9, 0, 0, 100, 6000)]),
    'gate': (-26, [(673462, 5.1, 7.3, 0, 0, 80, 6000)]),                                         # a road is closed
    'raven': (-28, [(250095, 2.2, 3.5, 0, 0, 350, 7000)]),                                       # a secret arrives
    'bell': (-24, [(563885, 0, 5.2, 0, 0, 150, 6000)]),                                          # an empire has announced its army
    'drum': (-27, [(475246, .5, 2.95, 0, 0, 90, 3200)]),                                         # a war breaks out somewhere else
}


def cut(i, a, b, lo, hi):
    raw = subprocess.run([FF, '-v', 'error', '-ss', str(a), '-t', str(b - a), '-i', os.path.join(RAW, f'{i}.mp3'), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(float); x = eq(eq(x, 'highpass', lo), 'lowpass', hi)
    n = min(len(x) // 3, int(.12 * SR)); x[-n:] *= np.linspace(1, 0, n)[:, None] ** 1.5; x[:96] *= np.linspace(0, 1, 96)[:, None]; return x / rms_peak(x)


def rms_peak(x):
    h = SR // 10; y = np.concatenate([x, np.zeros((h, 2))]); return max(np.sqrt((y[i:i + h] ** 2).mean()) for i in range(0, max(1, len(x) - h // 2), h // 4))


os.makedirs(OUT, exist_ok=True); size = 0
for name, (level, cuts) in FX.items():
    y = np.zeros((int(max(at + b - a for _, a, b, at, *_ in cuts) * SR) + 100, 2))
    for i, a, b, at, gain, lo, hi in cuts: x = cut(i, a, b, lo, hi) * db(gain); k = int(at * SR); y[k:k + len(x)] += x[:len(y) - k]
    y *= db(level) / rms_peak(y); top = np.abs(y).max()
    if top > .4: y = np.tanh(y / .4) * .4                                    # a rustle has sharp peaks that nobody hears but the loudspeaker
    w = os.path.join(RAW, f'fx-{name}.wav'); sf.write(w, y, SR, subtype='PCM_16'); o = os.path.join(OUT, f'fx-{name}.ogg')
    subprocess.run([FF, '-v', 'error', '-y', '-i', w, '-c:a', 'libopus', '-b:a', '48k', '-ar', '48000', o], check=True); size += os.path.getsize(o)
    print(f'{name:8} {len(y) / SR:4.1f} s, loudest tenth {20 * np.log10(rms_peak(y)):.0f} dB, peak {20 * np.log10(np.abs(y).max()):.0f}, on a phone {rms(phone(y)):.0f}, {os.path.getsize(o) // 1024} KB')
print(f'together {size // 1024} KB')
