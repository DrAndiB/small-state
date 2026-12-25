"""A small court orchestra for Small State. Builds on the sound lab of Tabletop Turbo (tools/band.py there): strings and winds are
played by MuseScore 4 with Muse Sounds, the French harpsichord is a recording from the Versilian Community Sample Library (CC0).
A piece here is not a loop: it has a beginning and an end, and the game leaves silence between two pieces.

  SOUND_LAB   the folder tools/ of the sound lab (default: ../TabletopTurbo/_dev/sound/tools beside this repository)
  MUSIC_WORK  where the takes are kept (default: ../small-state-look/music)
"""
import os, subprocess, sys, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(os.path.dirname(HERE)); DEV = os.path.dirname(REPO)
LAB = os.environ.get('SOUND_LAB', os.path.join(DEV, 'TabletopTurbo', '_dev', 'sound', 'tools')); WORK = os.environ.get('MUSIC_WORK', os.path.join(DEV, 'small-state-look', 'music'))
sys.path.insert(0, LAB)
import mus
from scipy.signal import butter, sosfilt
from band import Band, SR, TAIL, PRE, lufs, phone, rms, eq, comp, db, limit, FF, midi, chord, voicing
mus.QUAL.update({'dim': (0, 3, 6), 'dim7': (0, 3, 6, 9), 'm6': (0, 3, 7, 9)})
OUT = os.path.join(REPO, 'src', 'ui', 'sound')
HPD = 'vcsl:Harpsichord, French|Normal'


class Piece(Band):
    def __init__(s, name, bpm, chart, meter=4, target=-20.0, scale=None, flats=False):
        super().__init__(name, bpm, len(chart), chart, meter, target, scale=scale); s.out = os.path.join(WORK, name); s.flats = flats

    def voice(s, lo, hi, start, taken=()):
        """an inner voice through the chords: always the nearest chord tone, never the note another inner voice has, and the third if nobody has it"""
        out = []; at = midi(start)
        for i, (t, d, sym) in enumerate(s.chords):
            r, iv = chord(sym.split('/')[0]); pcs = [(r + x) % 12 for x in iv]; no = {v[i][2] for v in taken}; third = (r + iv[1]) % 12; have = {m % 12 for m in no}
            c = [m for m in range(midi(lo), midi(hi) + 1) if m % 12 in pcs and m not in no]
            at = min(c, key=lambda m: (abs(m - at) + (4 if taken and third not in have and m % 12 != third else 0), m)); out.append((t, d, at))
        return out

    def hold(s, part, voice, bars, vel):
        """the voice as one note for each chord"""
        for t, d, m in voice:
            if int(t // s.meter) in bars: part.add(t, d * .95, m, vel)

    def tap(s, part, voice, bars, at, dur, vel, short=False):
        """the voice as repeated notes at these beats of the bar"""
        for t, d, m in voice:
            b = int(t // s.meter)
            if b not in bars: continue
            for a in at:
                q = b * s.meter + a
                if t - 1e-6 <= q < t + d - 1e-6: part.add(q, dur * (.5 if short else .95), m, vel, ['staccato'] if short else [])

    def low(s, parts, bars, at, dur, vel, fifth=()):
        """the bass of each chord at these beats in every part of parts = [(part, lowest note)]; at the beats in `fifth` the chord's fifth instead"""
        for part, lo in parts:
            for t, d, sym in s.chords:
                b = int(t // s.meter)
                if b not in bars: continue
                r = s.bass_root(sym, midi(lo)); f = (chord(sym.split('/')[0])[0] + 7) % 12; five = min((m for m in range(midi(lo), midi(lo) + 15) if m % 12 == f), key=lambda m: abs(m - r))
                for a in at:
                    q = b * s.meter + a
                    if t - 1e-6 <= q < t + d - 1e-6: part.add(q, dur * .95, five if a in fifth and '/' not in sym else r, vel)

    def rough(s):
        """long notes on a beat that are not in the chord: each should be a suspension or an appoggiatura on purpose"""
        out = []
        for P in s.main.values():
            if P.ch == 9: continue
            for t, d, m, _ in P.notes:
                r, iv = chord(s.chord_at(t).split('/')[0]); pcs = [(r + x) % 12 for x in iv]
                if m % 12 not in pcs and abs(t - round(t)) < .01 and d > .9: out.append((P.name, int(t // s.meter) + 1, round(t % s.meter, 2), m, s.chord_at(t)))
        return out

    def balance(s, solo):
        """how far each part stands out where the ear listens for a tune (0.5 to 4 kHz): its level against everything else, for every 4 bars"""
        bp = lambda x: sosfilt(butter(2, [500, 4000], 'bandpass', fs=SR, output='sos'), x.mean(1)); b = {k: bp(v) for k, v in solo.items()}; bar = s.meter * s.beat * SR; full = sum(b.values())
        for k, v in b.items():
            row = []
            for a in range(0, s.bars, 4):
                i, j = round(a * bar), round(min(a + 4, s.bars) * bar); l = rms(v[i:j]); row.append('   .' if l < -60 else f'{l - rms((full - v)[i:j]):4.0f}')
            print(f'  {k:5}', ' '.join(row))

    def finish(s, cues=None, kbps=64):
        """cues = {name: (first bar, bars, LUFS)} cuts several short pieces out of one take"""
        bad = s.check_key(s.scale); print('  long notes against the chord:', s.rough() or 'none')
        for P in s.main.values():                                               # one player, one line: nothing may start while a note of the same part still sounds
            if P.ch == 9 or P.player.startswith('vcsl'): continue
            L = sorted({(round(t, 3), round(t + d, 3)) for t, d, _, _ in P.notes})
            for (a, b), (c, _) in zip(L, L[1:]): assert c >= b - .02, (s.name, P.name, 'overlap in bar', int(c // s.meter) + 1)
        if '--check' in sys.argv: return
        x, solo = s.layer(s.main)
        if '--balance' in sys.argv: return s.balance(solo)
        x = eq(eq(comp(eq(x, 'highpass', 45), thr=-22, ratio=1.8, att=.02, rel=.25), 'lowshelf', 220, .7, -2), 'peak', 2200, .6, 1)
        pre = round(PRE * SR); bar = s.meter * s.beat * SR; os.makedirs(OUT, exist_ok=True); size = 0
        for name, (a, n, lev) in (cues or {s.name: (0, s.bars, s.target)}).items():
            i = max(0, round(a * bar)); j = min(len(x), round((a + n) * bar) + pre + int((1.6 if cues else TAIL) * SR)); y = x[i:j].copy()
            k = int(.7 * SR); y[-k:] *= np.linspace(1, 0, k)[:, None] ** 2; y[:200] *= np.linspace(0, 1, 200)[:, None]
            y = limit(y, 12); y *= db(lev - lufs(y)); y *= min(1, .84 / np.abs(y).max()); w = os.path.join(s.out, name + '.wav'); sf.write(w, y, SR, subtype='PCM_16')
            o = os.path.join(OUT, name + '.ogg'); subprocess.run([FF, '-v', 'error', '-y', '-i', w, '-c:a', 'libopus', '-b:a', f'{kbps}k', '-ar', '48000', o], check=True); size += os.path.getsize(o)
            part = [y[round(b * bar):round((b + 4) * bar)] for b in range(0, n, 4)]; part = [q for q in part if len(q) > SR // 2]
            print(f'  {name}: {len(y) / SR:.1f} s, {lufs(y):.1f} LUFS, peak {20 * np.log10(np.abs(y).max()):.1f} | every 4 bars {" ".join(f"{lufs(q):.0f}" for q in part)} | on a phone {" ".join(f"{rms(phone(q)):.0f}" for q in part)}')
        print(f'{s.name}: {len(bad)} notes out of key, {getattr(s, "miss", 0)} missing, {size // 1024} KB', flush=True)
