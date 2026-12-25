"""All the music of Small State: original pieces for a small court orchestra around 1760 that takes itself too seriously.

  python -E art/music/scores.py entrance council ...   plays, mixes and writes src/ui/sound/<name>.ogg (no name: everything)
  python -E art/music/scores.py --balance council       shows which part stands out where
  python -E art/music/scores.py --check                only reads the scores: notes out of key, long notes against the chord

Tunes are 'pitch:beats' per bar, r = rest, + = chord, a trailing ' = short, a trailing ! = accent.
"""
import sys
from kit import *
D_MAJ, G_MAJ, F_MAJ, D_MIN, B_FLAT = {2, 4, 6, 7, 9, 11, 1}, {7, 9, 11, 0, 2, 4, 6}, {5, 7, 9, 10, 0, 2, 4}, {2, 4, 5, 7, 9, 10, 0, 1}, {10, 0, 2, 3, 5, 7, 9}
R = range


def strings(p, vn1=-23, vn2=-26, va=-27, vc=-25, cb=-27, send=.22):
    """violins on the left, the low strings on the right"""
    return (p.part('vn1', 'muse:vn1', vn1, send=send, pan=-.35, width=.6), p.part('vn2', 'muse:vn2', vn2, send=send, pan=-.1, width=.6), p.part('va', 'muse:va', va, send=send, pan=.2, width=.6),
            p.part('vc', 'muse:vc', vc, send=send * .8, pan=.3, width=.6), p.part('cb', 'muse:cb', cb, send=send * .5, pan=.2, width=.5))


def entrance():
    """The menu. "Entrance of a Small Power": D major, dotted and grand. The strings announce somebody important, the bassoon
    clears its throat in every silence, and the last chord comes late. A (8) B (8, flute and plucked strings) A (8) tag (2)."""
    A = ['D', 'D G', 'A7', 'D', 'D7/F#', 'G Em', 'D/A A7', 'D']
    p = Piece('entrance', 92, A + ['A', 'E7', 'A', 'D A', 'Bm', 'F#7', 'Bm G', 'A7'] + A + ['A7', 'D'], scale=D_MAJ)
    T = ["D5:1.5 A4:.5 D5:.75 E5:.25 F#5:.75 G5:.25", "A5:2 B5:1 G5:1", "E5:1.5 C#5:.5 E5:.75 F#5:.25 G5:.75 E5:.25", "F#5:2 D5:1 r:1",
         "F#5:1.5 D5:.5 F#5:.75 G5:.25 A5:.75 C6:.25", "B5:2 G5:1 E5:1", "F#5:1 A5:.75 F#5:.25 E5:1.5 C#5:.5", "D5:1 r:3"]
    S = ["F#4:1.5 F#4:.5 F#4:.75 G4:.25 A4:.75 A4:.25", "F#4:2 G4:1 D5:1", "C#5:1.5 A4:.5 C#5:.75 D5:.25 E5:.75 C#5:.25", "D5:2 A4:1 r:1",
         "A4:1.5 A4:.5 A4:.75 B4:.25 C5:.75 A4:.25", "D5:2 B4:1 G4:1", "A4:1 F#4:.75 A4:.25 G4:1.5 E4:.5", "F#4:1 r:3"]
    vn1, vn2, va, vc, cb = strings(p, -21, -25, -27, -25, -27)
    fl, ob, bn = p.part('fl', 'muse:fl', -23, send=.25, pan=.1, width=.5), p.part('ob', 'muse:ob', -25, send=.22, pan=.2, width=.5), p.part('bn', 'muse:bn', -22, send=.2, pan=.35, width=.5)
    hn, ti, hp = p.part('hn', 'muse:hn', -26, send=.3, pan=-.2, width=.6), p.part('timp', 'muse:timp', -27, send=.2, width=.5), p.part('hpd', HPD, -27, send=.15, pan=-.15, width=.6)
    pz, pv = p.part('pz', 'muse:va:pizz.', -28, send=.2, pan=.1, width=.6), p.part('pv', 'muse:vc:pizz.', -26, send=.2, pan=.3, width=.6)
    p.tune(vn1, 0, T, 96); p.tune(vn2, 0, S, 86)
    p.tune(vn1, 16, T[:6] + ["F#5:1 A5:1 D6:1 C#6:1", "D6:1.5 r:2.5", "r:4", "D5:.5' r:3.5"], 104); p.tune(vn2, 16, S[:6] + ["A4:1 F#5:1 G5:1 E5:1", "F#5:1.5 r:2.5", "r:4", "F#4:.5' r:3.5"], 96)
    p.tune(fl, 8, ["E6:.5' C#6:.5' A5:1 r:.5 A5:.5' B5:.5' C#6:.5'", "B5:.5' G#5:.5' E5:1 r:.5 E5:.5' F#5:.5' G#5:.5'", "A5:.5' C#6:.5' E6:1 r:.5 E6:.5' D6:.5' C#6:.5'", "D6:.75 E6:.25 F#6:1 E6:1 C#6:1",
                   "D6:.5' B5:.5' F#5:1 r:.5 F#5:.5' G5:.5' A5:.5'", "A#5:.5' C#6:.5' E6:1 r:.5 E6:.5' D6:.5' C#6:.5'", "D6:1 B5:1 B5:.75 A5:.25 G5:1", "E5:1 G5:1 F#5:1 E5:1"], 74)
    p.tune(ob, 16, ["A5:2 F#5:2", "F#5:2 G5:2", "G5:2 E5:2", "F#5:2 A5:1 r:1", "A5:2 F#5:2", "G5:2 G5:1 B5:1", "A5:2 E5:1 G5:1", "F#5:1.5 r:2.5"], 84)
    p.tune(bn, 3, ["r:3 A2:.5' A2:.5'"], 88); p.tune(bn, 7, ["r:1 D3:.5' D3:.5' A2:.5' B2:.5' C#3:1'"], 92)
    p.tune(bn, 8, ["A2:.5' r:1.5 E3:.5' r:1.5", "E3:.5' r:1.5 B2:.5' r:1.5", "A2:.5' r:1.5 C#3:.5' r:1.5", "D3:.5' r:1.5 A2:.5' r:1.5", "B2:.5' r:1.5 D3:.5' r:1.5", "F#2:.5' r:1.5 A#2:.5' r:1.5", "B2:.5' r:1.5 G2:.5' r:1.5", "A2:1 B2:1 C#3:1 A2:1"], 80)
    p.tune(bn, 16, ["D3:2 D3:2", "D3:2 G2:2", "A2:2 C#3:2", "D3:2 r:1 A2:.5' A2:.5'", "F#3:2 F#3:2", "G3:2 E3:2", "A3:2 A2:2", "D3:1.5 r:2.5"], 88); p.tune(bn, 24, ["r:1 D3:.5' D3:.5' A2:.5' B2:.5' C#3:1'"], 92)
    p.low([(vc, 'D2'), (cb, 'E2')], [*R(7), *R(16, 23)], (0, 1.5, 2, 3.5), .5, 90); p.low([(vc, 'D2'), (cb, 'E2')], [7, 23, 25], (0,), .6, 92)
    v = p.voice('F3', 'D4', 'A3'); w = p.voice('D4', 'B4', 'F#4', (v,)); p.tap(va, v, [*R(7), *R(16, 23)], (0, 2), 1.9, 82); p.tap(va, v, [7, 23], (0,), 1, 84)
    p.tap(pz, w, R(8, 16), (.5, 1, 2.5, 3), .5, 72, True); p.low([(pv, 'D2')], R(8, 16), (0, 2), .8, 78, fifth=(2,))
    H = ["D4+A4:2 D4+A4:.75 D4+A4:.25 D4+A4:1", "D4+A4:2 D4+B4:2", "E4+A4:2 E4+A4:2", "D4+A4:3 r:1", "D4+A4:4", "D4+B4:2 E4+B4:2", "D4+A4:2 E4+G4:2"]; p.tune(hn, 0, H + ["D4+A4:1 r:3"], 80); p.tune(hn, 16, H + ["D4+A4:1.5 r:2.5"], 90)
    K = ["D3:1' r:.5 A2:.5' D3:1' r:1", "D3:1' r:3", "A2:1' r:.5 A2:.5' A2:1' r:1", "D3:1' r:3", "D3:1' r:3", "r:4"]; p.tune(ti, 0, K + ["A2:1' r:1 A2:1' A2:1'", "D3:1' r:3"], 84); p.tune(ti, 16, K + ["A2:.5' A2:.5' A2:1' A2:.5' A2:.5' A2:1'", "D3:1' r:3"], 98)
    p.block(hp, (0, 1), 62, 4, 74, .9, only=lambda b: b not in (7, 23, 24, 25)); p.tune(hp, 23, ["D4+F#4+A4+D5:1 r:3", "r:4", "D4+F#4+A4:.5 r:3.5"], 78)
    p.finish()


def council():
    """Peace. "The Council Meets": a gavotte in G, plucked strings, oboe and flute; in the middle the bassoon has a point to make (G minor).
    A (8) B (8) A (8) C (8, minor) A (8)."""
    A = ['G', 'C D', 'G', 'Am D', 'G', 'C', 'G/D D7', 'G']
    p = Piece('council', 104, A + ['Em', 'B7', 'Em', 'A7', 'D', 'A7', 'D A7', 'D7'] + A + ['Gm', 'Gm D7', 'Eb', 'F7', 'Bb', 'Cm', 'Gm/D D7', 'G'] + A, scale=G_MAJ)
    T = ["G5:1' G5:.5 A5:.5 B5:1' D5:1'", "C5:.5 E5:.5 G5:1' F#5:.5 E5:.5 D5:1'", "B4:1' D5:.5 G5:.5 B5:1' G5:1'", "A5:.5 G5:.5 E5:1' D5:2", "G5:1' G5:.5 A5:.5 B5:1' D6:1'", "C6:.5 B5:.5 A5:.5 G5:.5 E5:1' C5:1'", "B4:.5 D5:.5 G5:1 F#5:.75 G5:.25 A5:1", "G5:2 r:2"]
    U = ["B4:1' B4:.5 C5:.5 D5:1' B4:1'", "G4:.5 C5:.5 E5:1' D5:.5 C5:.5 A4:1'", "G4:1' B4:.5 D5:.5 G5:1' D5:1'", "C5:.5 B4:.5 C5:1' A4:2", "B4:1' B4:.5 C5:.5 D5:1' G5:1'", "E5:.5 D5:.5 C5:.5 B4:.5 G4:1' G4:1'", "G4:.5 B4:.5 D5:1 C5:.75 B4:.25 C5:1", "B4:2 r:2"]
    vn1, ob, fl, bn = p.part('vn1', 'muse:vn1', -23, send=.2, pan=-.35, width=.6), p.part('ob', 'muse:ob', -23, send=.22, pan=.15, width=.5), p.part('fl', 'muse:fl', -23, send=.25, pan=-.1, width=.5), p.part('bn', 'muse:bn', -21.5, send=.2, pan=.3, width=.5)
    pz2, pza, pzc, cb = p.part('pz2', 'muse:vn2:pizz.', -27, send=.2, pan=-.2, width=.6), p.part('pza', 'muse:va:pizz.', -27, send=.2, pan=.2, width=.6), p.part('pzc', 'muse:vc:pizz.', -24, send=.15, pan=.3, width=.6), p.part('cb', 'muse:cb:pizz.', -27, send=.1, pan=.2, width=.5)
    hp, hn = p.part('hpd', HPD, -26, send=.15, pan=-.15, width=.6), p.part('hn', 'muse:hn', -28, send=.3, pan=-.2, width=.6)
    p.tune(ob, 0, T, 78); p.tune(vn1, 16, T, 84); p.tune(ob, 16, U, 72); p.tune((fl, vn1), 32, T, 88); p.tune(ob, 32, U, 78); ob.ride.append((32, 40, -2))
    p.tune(ob, 8, ["E5:1 G5:.5 F#5:.5 E5:1 B4:1", "D#5:1 F#5:.5 E5:.5 D#5:1 B4:1", "E5:1 G5:.5 A5:.5 B5:1.5 A5:.5", "G5:1 E5:.5 D5:.5 C#5:2"], 80)
    p.tune(fl, 12, ["D5:.5' F#5:.5' A5:.5' D6:.5' A5:1 F#5:1", "C#5:.5' E5:.5' G5:.5' B5:.5' A5:1 G5:1", "F#5:.5 A5:.5 D6:1 C#6:.5 B5:.5 C#6:1", "D6:1 C6:1 A5:1 F#5:1"], 82)
    p.tune(fl, 17, ["r:2 A5:.5' B5:.5' C6:1'", "r:4", "r:2 F#5:.5' G5:.5' A5:1'", "r:4", "r:2 G5:.5' A5:.5' G5:1'", "r:4", "r:1 D6:.5' B5:.5' G5:1' r:1"], 74)
    p.tune(bn, 24, ["G3:1 Bb3:.5 A3:.5 G3:1 D3:1", "G3:.5 A3:.5 Bb3:1 A3:.5 G3:.5 F#3:1", "G3:1 Bb3:.5 Ab3:.5 G3:1 Eb3:1", "F3:.5 G3:.5 A3:.5 C4:.5 Eb4:1 C4:1", "D4:1.5 C4:.5 Bb3:1 F3:1", "Eb4:1 D4:.5 C4:.5 G3:1 C4:1", "Bb3:1 G3:1 A3:1 F#3:1", "G3:2 r:1 D3:.5' D3:.5'"], 92)
    p.tune(fl, 28, ["r:3 D6:.5' F6:.5'", "r:3 G5:.5' Eb6:.5'", "D6:1' r:3", "r:2 B5:.5' D6:.5' G6:1'"], 66)
    p.tune(bn, 7, ["r:2 G2:.5' G2:.5' D3:1'"], 80); p.tune(bn, 32, ["G2:2 B2:2", "C3:2 D3:2", "G2:2 G3:2", "A2:2 D3:2", "G2:2 B2:2", "C3:2 E3:2", "D3:2 D3:1 D3:1", "G3:.5' D3:.5' B2:.5' D3:.5' G2:1' r:1"], 76)
    a = p.voice('G3', 'E4', 'B3'); b = p.voice('D4', 'B4', 'G4', (a,)); p.tap(pza, a, R(39), (1, 3), .5, 74, True); p.tap(pz2, b, R(39), (1, 3), .5, 72, True)
    p.low([(pzc, 'G2'), (cb, 'E2')], R(39), (0, 2), .8, 82, fifth=(2,)); p.low([(pzc, 'G2'), (cb, 'E2')], [39], (0, 2), .8, 88)
    p.arp(hp, 65, step=.5, shape='updown', n=4, vel=70, only=lambda q: q < 24 or 32 <= q < 39); p.block(hp, (0, 2), 60, 4, 70, .8, only=lambda q: 24 <= q < 32); p.tune(hp, 39, ["G4+B4+D5:.5 r:1.5 G3+D4+G4+B4:.5 r:1.5"], 78)
    p.tune(hn, 32, ["D4+G4:4", "E4+G4:2 D4+F#4:2", "D4+G4:4", "E4+A4:2 D4+F#4:2", "D4+G4:4", "E4+G4:4", "D4+G4:2 D4+F#4:2", "D4+G4:2 G3+D4:1 r:1"], 70)
    p.finish()


def carts():
    """Peace. "Carts on the Road": a pastoral in F, six quavers to the bar, over a drone like a hurdy-gurdy. Oboe, then flute;
    a cloud passes (D minor), and nothing comes of it."""
    A = ['F', 'Bb F', 'F C', 'Gm C7', 'F', 'Bb', 'F/C C7', 'F']
    p = Piece('carts', 99, A + ['C', 'G7 C', 'C', 'G7 C', 'Dm', 'A7 Dm', 'Bb G7', 'C C7'] + A + ['Dm', 'A7', 'Dm', 'Gm A7', 'F', 'C7', 'F Bb', 'C C7'] + A + ['Bb F', 'Gm C7', 'F', 'F'], meter=3, scale=F_MAJ, flats=True)
    T = ["C5:1 F5:.5 A5:1 G5:.5", "F5:1 D5:.5 C5:1.5", "A4:1 C5:.5 F5:1 E5:.5", "D5:1 G5:.5 E5:1.5", "C5:1 F5:.5 A5:1 C6:.5", "D6:1 C6:.5 Bb5:1 G5:.5", "A5:1 F5:.5 G5:1 E5:.5", "F5:1.5 r:1.5"]
    U = ["A4:1 C5:.5 F5:1 E5:.5", "D5:1 Bb4:.5 A4:1.5", "F4:1 A4:.5 D5:1 C5:.5", "Bb4:1 D5:.5 C5:1.5", "A4:1 C5:.5 F5:1 A5:.5", "Bb5:1 A5:.5 G5:1 D5:.5", "F5:1 C5:.5 E5:1 C5:.5", "A4:1.5 r:1.5"]
    vn1, vn2, va, vc, _ = strings(p, -25, -27, -28, -26, -27, .25)
    ob, fl, bn = p.part('ob', 'muse:ob', -22.5, send=.28, pan=.15, width=.5), p.part('fl', 'muse:fl', -22.5, send=.3, pan=-.15, width=.5), p.part('bn', 'muse:bn', -25, send=.2, pan=.3, width=.5)
    pc, hp = p.part('pc', 'muse:cb:pizz.', -27, send=.1, pan=.2, width=.5), p.part('hpd', HPD, -28, send=.15, pan=-.1, width=.6)
    p.tune(ob, 0, T, 78)
    p.tune(fl, 8, ["G5:1 E5:.5 C5:1 E5:.5", "F5:1 D5:.5 E5:1.5", "G5:1 E5:.5 C6:1 E5:.5", "D6:1 B5:.5 C6:1.5", "A5:1 F5:.5 D5:1 F5:.5", "G5:1 E5:.5 F5:1.5", "D5:1 F5:.5 G5:1 B5:.5", "C6:1.5 Bb5:.5 G5:.5 E5:.5"], 78)
    p.tune(fl, 16, T, 84); p.tune(ob, 16, U, 78); p.tune(vn1, 16, T, 66)
    p.tune(vn1, 24, ["D5:.5 E5:.5 F5:.5 A5:1 F5:.5", "A5:.5 G5:.5 E5:.5 C#5:1.5", "D5:.5 F5:.5 A5:.5 D6:1 A5:.5", "Bb5:1 G5:.5 A5:1.5", "A5:.5 C6:.5 A5:.5 F5:1 C5:.5", "E5:.5 G5:.5 Bb5:.5 G5:1 E5:.5", "F5:1 A5:.5 Bb5:1 D6:.5", "C6:1.5 r:1.5"], 88)
    p.tune(bn, 24, ["D3:1.5 F3:1.5", "E3:1.5 A3:1.5", "D3:1.5 F3:1.5", "G3:1.5 A3:1.5", "F3:1.5 A3:1.5", "C4:1.5 Bb3:1.5", "A3:1.5 Bb3:1.5", "C4:1 G3:.5' E3:.5' G3:.5' C3:.5'"], 80)
    p.tune((fl, vn1), 32, T, 88); p.tune(ob, 32, U, 82); ob.ride.append((32, 44, -3))    # the second voice stays the second voice
    p.tune(fl, 40, ["D6:1 Bb5:.5 C6:1 A5:.5", "Bb5:1 G5:.5 E5:1 G5:.5", "F5:1.5 C5:1.5", "F5:1.5 r:1.5"], 76); p.tune(ob, 40, ["F5:1 D5:.5 F5:1 F5:.5", "D5:1 D5:.5 C5:1 Bb4:.5", "A4:1.5 A4:1.5", "A4:1.5 r:1.5"], 70)
    a = p.voice('A3', 'F4', 'C4'); b = p.voice('E4', 'C5', 'A4', (a,)); soft = [*R(8, 24), *R(32, 44)]
    p.hold(va, a, soft, 66); p.hold(vn2, b, soft, 64); p.tap(va, a, R(24, 32), (.5, 1, 2, 2.5), .5, 78, True); p.tap(vn2, b, R(24, 32), (.5, 1, 2, 2.5), .5, 78, True)
    for q in [*R(0, 8), *R(16, 24), *R(32, 40), 42, 43]: vc.add(q * 3, 2.9, midi('F2'), 70); vc.add(q * 3, 2.9, midi('C3'), 70)
    p.low([(vc, 'C2')], [*R(8, 16), *R(24, 32), 40, 41], (0, 1.5), 1.4, 76); p.low([(pc, 'E2')], R(43), (0, 1.5), 1, 78); p.low([(pc, 'E2')], [43], (0,), 1, 78)
    p.tune(bn, 17, ["r:1.5 F3:.5' A3:.5' C4:.5'", "r:3", "r:1.5 C4:.5' Bb3:.5' G3:.5'", "r:3", "r:1.5 Bb3:.5' D4:.5' Bb3:.5'", "r:3", "F3:.5' A3:.5' C4:.5' F3:1' r:.5"], 74)
    p.arp(hp, 62, step=.5, shape='up', n=3, vel=66, only=lambda q: q < 43); p.tune(hp, 43, ["F3+C4+F4+A4:1.5 r:1.5"], 66)
    p.finish()


def lanterns():
    """Danger. "Three Lanterns": D minor, a clock in the harpsichord, the bassoon thinking aloud, then the violins thinking the same, louder.
    Clock (2) bassoon (6) violins (8) waiting (8) end (4): it stops without an answer."""
    p = Piece('lanterns', 88, ['Dm', 'Dm', 'Dm', 'A7', 'Dm', 'Bb', 'Gm', 'A7', 'Dm', 'F', 'Gm', 'A7', 'Bb', 'Gm', 'A7', 'Dm', 'Bb', 'F/A', 'Gm', 'Dm', 'Bb', 'Eb/G', 'A7', 'A7', 'Dm', 'Gm', 'Dm A7', 'Dm'], scale=D_MIN, flats=True)
    bn, vn1, vn2, va = p.part('bn', 'muse:bn', -22, send=.25, pan=.25, width=.5), p.part('vn1', 'muse:vn1', -22.5, send=.25, pan=-.35, width=.6), p.part('vn2', 'muse:vn2', -27, send=.25, pan=-.15, width=.6), p.part('va', 'muse:va', -27, send=.2, pan=.2, width=.6)
    pzc, cb, hp, ti = p.part('pzc', 'muse:vc:pizz.', -24.5, send=.2, pan=.3, width=.6), p.part('cb', 'muse:cb:pizz.', -26, send=.15, pan=.2, width=.5), p.part('hpd', HPD, -25, send=.2, pan=-.1, width=.6), p.part('timp', 'muse:timp', -28, send=.25, width=.5)
    hn, fl, ob = p.part('hn', 'muse:hn', -26, send=.35, pan=-.25, width=.6), p.part('fl', 'muse:fl', -26, send=.3, pan=.1, width=.5), p.part('ob', 'muse:ob', -26, send=.25, pan=.15, width=.5)
    p.tune(bn, 2, ["A3:1.5 G#3:.5 A3:1 F3:1", "E3:1.5 F3:.5 E3:1 C#3:1", "D3:1.5 E3:.5 F3:1 A3:1", "Bb3:1.5 A3:.5 G3:.5 F3:.5 D3:1", "G3:1.5 A3:.5 Bb3:1 D4:1", "C#4:2 A3:1 r:1"], 84)
    p.tune(vn1, 8, ["A5:1.5 G#5:.5 A5:1 F5:1", "C6:1.5 Bb5:.5 A5:1 F5:1", "Bb5:1.5 A5:.5 G5:1 D5:1", "E5:1.5 F5:.5 E5:1 C#5:1", "D5:1 F5:1 Bb5:1.5 A5:.5", "G5:1 Bb5:1 D6:1.5 C6:.5", "Bb5:.5 A5:.5 G5:.5 F5:.5 E5:1 C#5:1", "D5:2 r:2"], 94)
    p.tune(ob, 8, ["F5:4", "F5:2 C5:2", "D5:4", "C#5:2 G5:2", "F5:4", "D5:2 G5:2", "C#5:2 G5:1 E5:1", "F5:2 r:2"], 78)
    p.tune(hn, 16, ["F4:3 D4:1", "C4:4", "D4:3 Bb3:1", "A3:4", "F4:3 D4:1", "Eb4:4", "E4:4", "C#4:3 r:1"], 74)
    p.tune(fl, 16, ["r:1 D6:.5' r:1.5 D6:.5' r:.5", "r:1 C6:.5' r:1.5 A5:.5' r:.5", "r:1 Bb5:.5' r:1.5 G5:.5' r:.5", "r:1 A5:.5' r:1.5 F5:.5' r:.5", "r:1 D6:.5' r:1.5 F6:.5' r:.5", "r:1 G5:.5' r:1.5 Bb5:.5' r:.5", "r:1 C#6:.5' r:1.5 E6:.5' r:.5", "G6:.5' E6:.5' C#6:.5' A5:.5' G5:.5' E5:.5' C#5:1'"], 72)
    p.tune(bn, 16, ["Bb2:4", "A2:4", "G2:4", "D3:4", "Bb2:4", "G2:4", "A2:4", "A2:3 r:1"], 70); p.tune(bn, 24, ["A3:1.5 G#3:.5 A3:1 F3:1", "G3:1.5 F3:.5 E3:1 D3:1", "F3:1 D3:1 E3:1 C#3:1", "D3:1' r:3"], 78); bn.ride.append((24, 28, 2))
    a = p.voice('F3', 'D4', 'A3'); b = p.voice('D4', 'B4', 'F4', (a,)); eighths = (0, .5, 1, 1.5, 2, 2.5, 3, 3.5)
    p.tap(va, a, R(8, 15), eighths, .5, 78, True); p.tap(vn2, b, R(8, 15), eighths, .5, 78, True); p.hold(va, a, R(15, 24), 62); p.hold(vn2, b, R(15, 24), 60)
    for t, d, sym in p.chords:                                                # the clock: tick high, tock low
        v = voicing(sym, 69, 3)
        for k in np.arange(0, d, 1):
            if t + k < 27 * 4: hp.add(t + k, .3, v[2], 76); hp.add(t + k + .5, .3, v[0], 62)
    hp.add(27 * 4, .3, midi('D5'), 70)
    p.low([(pzc, 'D2'), (cb, 'E2')], R(27), (0, 2), .8, 82); p.low([(pzc, 'D2'), (cb, 'E2')], [27], (0,), .8, 70)
    p.tune(ti, 7, ["A2:.5' A2:.5' A2:1' r:2", "D3:1' r:3", "r:4", "r:4", "A2:1' r:2 A2:1'", "r:4", "r:4", "A2:.5' A2:.5' A2:1' A2:1' A2:1'", "D3:1' r:3"], 84); p.tune(ti, 23, ["A2:1' r:1 A2:1' r:1"], 60)
    p.finish()


def march():
    """War, but not here. "Somebody Else's War": a fife band on the left in B flat, trumpets on the right who believe it is in D. In between
    the strings of the valley worry in G minor. Then both bands at once, in one key and out of step, and off they go."""
    M, N = ['Bb', 'F7', 'Bb', 'F7 Bb'], ['D', 'A7', 'D', 'A7 D']
    p = Piece('march', 112, M + N + ['Gm', 'Cm', 'D7', 'Gm', 'Eb', 'Cm', 'Gm/D D7', 'Gm'] + M * 3 + ['Bb'], scale=B_FLAT, flats=True)
    T = ["F5:1' Bb5:.75 C6:.25 D6:1' Bb5:1'", "C6:.75 Bb5:.25 A5:1' F5:2", "F5:1' Bb5:.75 C6:.25 D6:1' F6:1'", "Eb6:.75 C6:.25 A5:1 Bb5:2"]
    low = ["F4:1' Bb4:.75 C5:.25 D5:1' Bb4:1'", "C5:.75 Bb4:.25 A4:1' F4:2", "F4:1' Bb4:.75 C5:.25 D5:1' F5:1'", "Eb5:.75 C5:.25 A4:1 Bb4:2"]
    pc, tp = p.part('picc', 'muse:picc', -25, send=.45, pan=-.6, width=.4), p.part('tpt', 'muse:tpt', -25.5, send=.5, pan=.6, width=.4)
    vn1, vn2, va = p.part('vn1', 'muse:vn1', -23.5, send=.25, pan=-.2, width=.6), p.part('vn2', 'muse:vn2', -27, send=.25, width=.6), p.part('va', 'muse:va', -27, send=.2, pan=.2, width=.6)
    pzc, cb, sd, bn = p.part('pzc', 'muse:vc:pizz.', -25, send=.2, pan=.2, width=.6), p.part('cb', 'muse:cb:pizz.', -27, send=.15, pan=.1, width=.5), p.part('sd', 'muse:sd', -26, send=.5, pan=-.3, width=.4), p.part('bn', 'muse:bn', -25, send=.25, pan=.1, width=.5)
    p.tune(pc, 0, T, 84); p.tune(tp, 4, ["A4:1' D5:.75 E5:.25 F#5:1' D5:1'", "E5:.75 D5:.25 C#5:1' A4:2", "A4:1' D5:.75 E5:.25 F#5:1' A5:1'", "G5:.75 E5:.25 C#5:1 D5:2"], 80)
    p.tune(vn1, 8, ["D5:3 Eb5:1", "Eb5:2 C5:2", "C5:1 A4:1 F#4:1 A4:1", "Bb4:3 r:1", "G5:3 F5:1", "Eb5:2 G5:2", "Bb4:2 A4:2", "G4:3 r:1"], 88); p.tune(pc, 11, ["r:2 D6:.5' D6:.5' G6:1'"], 66); p.tune(tp, 15, ["r:2 D5:.5' D5:.5' G4:1'"], 66)
    p.tune(pc, 16, T + T, 94); p.tune(tp, 18, low + low[:2], 88); p.tune(pc, 24, T, 72); p.tune(tp, 26, ["Bb4:1' D5:1' F5:2", "Eb5:1 C5:1 D5:2", "r:1 F4:.75 F4:.25 Bb4:1' r:1"], 66)
    p.tune(bn, 16, ["Bb2:1' F3:1' Bb2:1' F3:1'", "F3:1' C3:1' F3:1' C3:1'", "Bb2:1' F3:1' Bb2:1' D3:1'", "F3:1' F2:1' Bb2:1' r:1"] * 2, 82)
    a = p.voice('F3', 'D4', 'Bb3'); b = p.voice('D4', 'Bb4', 'F4', (a,)); p.hold(va, a, R(8, 16), 70); p.hold(vn2, b, R(8, 16), 70); p.tap(va, a, R(16, 24), (1, 3), .5, 76, True); p.tap(vn2, b, R(16, 24), (1, 3), .5, 76, True)
    p.low([(pzc, 'G2'), (cb, 'E2')], R(8, 28), (0, 2), .8, 82, fifth=(2,)); p.low([(pzc, 'G2'), (cb, 'E2')], [28], (0,), .8, 70)
    for q in R(28):
        lev = 92 if q < 8 else 60 if q < 16 else 104 if q < 24 else 84 - 9 * (q - 24)
        for t in ((0, 1, 1.5, 2, 3, 3.5) if q % 4 < 3 else (0, .5, 1, 1.5, 2, 2.25, 2.5, 2.75, 3)): sd.add(q * 4 + t, .2, 60, lev if t in (0, 2) else lev * .8)
    p.finish()


def congress():
    """The peace congress. "Sarabande for Three Signatures": D minor, slow, strings and harpsichord, kettledrums far away.
    The last chord is major, which commits nobody."""
    p = Piece('congress', 66, ['Dm', 'Gm', 'A7', 'Dm', 'F', 'C7', 'F', 'A7', 'Bb', 'F', 'Gm', 'Dm', 'Eb/G', 'A7', 'Dm . A7', 'D', 'Dm', 'Gm', 'A7', 'Dm', 'Eb/G', 'A7', 'Dm . A7', 'D'], meter=3, scale=D_MIN, flats=True)
    T = ["A5:1 A5:1.5 G5:.5", "Bb5:1 Bb5:1.5 A5:.5", "G5:1 E5:1 C#5:1", "D5:2 r:1", "C6:1 C6:1.5 Bb5:.5", "Bb5:1 G5:1 E5:1", "F5:1 A5:1.5 F5:.5", "E5:2 r:1", "D6:1 D6:1.5 C6:.5", "C6:1 A5:1 F5:1", "Bb5:1 Bb5:1.5 A5:.5", "A5:1 F5:1 D5:1", "G5:1 Bb5:1.5 G5:.5", "E5:1 G5:1 C#5:1", "F5:1 D5:1 C#5:1", "D5:2.5 r:.5"]
    vn1, vn2, va, vc, cb = strings(p, -21.5, -25, -26, -24, -26, .3)
    hp, ti, ob = p.part('hpd', HPD, -25, send=.2, pan=-.1, width=.6), p.part('timp', 'muse:timp', -29, send=.35, width=.5), p.part('ob', 'muse:ob', -23, send=.3, pan=.15, width=.5)
    p.tune(vn1, 0, T, 84); p.tune(ob, 16, T[:4], 76); p.tune((ob, vn1), 20, T[12:15] + ["D5:3"], 72)
    a = p.voice('F3', 'D4', 'A3'); b = p.voice('D4', 'Bb4', 'F4', (a,)); p.hold(va, a, R(24), 74); p.hold(vn2, b, R(24), 74)
    for t, d, sym in p.chords: vc.add(t, d * .95, p.bass_root(sym, midi('C2')), 78); cb.add(t, d * .95, p.bass_root(sym, midi('E2')), 76)
    p.arp(hp, 60, step=.5, shape='up', n=4, vel=68, only=lambda q: q not in (15, 23)); p.tune(hp, 15, ["D3+A3+D4+F#4:3"], 70); p.tune(hp, 23, ["D3+A3+D4+F#4:3"], 62)
    p.tune(ti, 0, ["D3:1' r:1 D3:.5' D3:.5'", "r:3", "A2:1' r:2", "D3:1' r:2", "r:3", "r:3", "r:3", "A2:1' r:1 A2:.5' A2:.5'", "r:3", "r:3", "r:3", "D3:1' r:2", "r:3", "A2:1' r:2", "r:2 A2:1'", "D3:1' r:2"], 72); p.tune(ti, 22, ["r:2 A2:1'", "D3:1' r:2"], 56)
    p.finish()


def signals():
    """The short ones, played in one take with silence between them: independent, protectorate, annexed, rise, and three ways to open a curtain."""
    p = Piece('signals', 108, ['D', 'G A7', 'D', 'D', 'D', 'D', 'G A7', 'Bb', 'Gm', 'D', 'Dm', 'Gm A7', 'Dm', 'Dm', 'D', 'D A7', 'D', 'D', 'D', 'D', 'G', 'D', 'A7', 'D'], scale=D_MAJ | {0, 5, 10})
    vn1, vn2, va, vc, _ = strings(p, -21, -24, -25, -22, -27, .25)
    tp, hn, bn, ti = p.part('tpt', 'muse:tpt', -22, send=.3, pan=.25, width=.5), p.part('hn', 'muse:hn', -23, send=.35, pan=-.25, width=.6), p.part('bn', 'muse:bn', -21, send=.2, pan=.2, width=.5), p.part('timp', 'muse:timp', -24, send=.25, width=.5)
    hp, pz = p.part('hpd', HPD, -22, send=.2, pan=-.1, width=.6), p.part('pz', 'muse:vc:pizz.', -23, send=.2, pan=.2, width=.6)
    # independent: everybody, and the bassoon has the last word
    p.tune(tp, 0, ["D5:.75 D5:.25 D5:1 F#5:1 A5:1", "B5:1.5 A5:.5 G5:1 E5:1", "D5:.5' D5:.5' A5:1 F#5:1 A5:1", "D5:2 r:2"], 104); p.tune(vn1, 0, ["r:2 A5:.5 B5:.5 C#6:.5 D6:.5", "D6:1.5 C#6:.5 B5:1 C#6:1", "D6:.5 C#6:.5 B5:.5 A5:.5 F#5:.5 G5:.5 A5:.5 C#6:.5", "D6:2 r:2"], 104); p.tune(vn2, 0, ["F#4:2 A4:2", "D5:2 E5:1 G4:1", "F#4:2 D5:1 A4:1", "F#5:2 r:2"], 96)
    p.tune(hn, 0, ["D4+A4:.75 D4+A4:.25 D4+A4:1 D4+A4:2", "D4+B4:2 E4+A4:2", "D4+A4:4", "D4+A4:2 r:2"], 100); p.tune(vc, 0, ["D3:2 D3:1 F#3:1", "G3:2 A3:1 A2:1", "D3:1 F#3:1 A3:1 A2:1", "D3:2 r:2"], 100); p.tune(ti, 0, ["D3:.5' r:.25 D3:.25' D3:1' D3:1' D3:1'", "r:2 A2:1' A2:1'", "D3:1' r:1 D3:.5' D3:.5' A2:.5' A2:.5'", "D3:1' r:3"], 104)
    p.tune(bn, 0, ["D3:2 D3:2", "G2:2 A2:2", "D3:2 D3:2", "D3:1' r:1.5 A2:.5' D3:1'"], 96); p.block(hp, (0, 1, 2, 3), 64, 4, 84, .9, only=lambda b: b < 3); p.tune(hp, 3, ["D4+F#4+A4+D5:1.5 r:2.5"], 84)
    # protectorate: begins the same way, and somebody takes the chord away
    p.tune(tp, 5, ["D5:.75 D5:.25 D5:1 F#5:1 A5:1", "B5:1.5 A5:.5 G5:1 r:1"], 96); p.tune(vn1, 5, ["r:2 A5:.5 B5:.5 C#6:.5 D6:.5", "D6:1.5 C#6:.5 B5:1 C#6:1", "D6:3 r:1", "Bb5:1 G5:1 r:2"], 92); p.tune(vn2, 5, ["F#4:2 A4:2", "D5:2 E5:1 G4:1", "F5:3 r:1", "D5:1 D5:1 r:2"], 84)
    p.tune(vc, 5, ["D3:2 D3:1 F#3:1", "G3:2 A3:1 A2:1", "Bb2:3 r:1", "G2:2 r:2"], 88); p.tune(hn, 5, ["D4+A4:.75 D4+A4:.25 D4+A4:1 D4+A4:2", "D4+B4:2 E4+A4:1 r:1"], 90); p.tune(ti, 5, ["D3:.5' r:.25 D3:.25' D3:1' D3:1' D3:1'"], 92); p.tune(bn, 8, ["r:2 G2:.5' G2:.5' D3:1'"], 74); p.block(hp, (0, 2), 62, 4, 74, 1.4, only=lambda b: b in (5, 6, 7))
    # annexed: the lights go down
    p.tune(vc, 10, ["D3:1.5 C3:.5 Bb2:1 A2:1", "G2:2 A2:2", "D2:4"], 92); p.tune(va, 10, ["F3:2 D3:1 F3:1", "Bb3:2 G3:2", "F3:4"], 84); p.tune(vn2, 10, ["A4:2 F4:1 A4:1", "G4:2 E4:2", "D4:4"], 80); p.tune(vn1, 10, ["D5:2 D5:1 C5:1", "Bb4:2 C#5:2", "A4:4"], 84); p.tune(bn, 12, ["r:2 A2:.5' r:.25 A2:.25' D2:1"], 84); p.tune(ti, 12, ["D3:1' r:3"], 84)
    # a rise in standing
    p.tune(hn, 15, ["D4+A4:.75 D4+A4:.25 D4+A4:1 E4+A4:2", "D4+A4:2 r:2"], 96); p.tune(tp, 15, ["F#5:.75 F#5:.25 A5:1 G5:.75 E5:.25 C#5:1", "D5:2 r:2"], 92); p.tune(vn1, 15, ["D5:.5 E5:.5 F#5:.5 G5:.5 A5:.5 B5:.5 C#6:1", "D6:2 r:2"], 96); p.tune(vc, 15, ["D3:2 A2:2", "D3:2 r:2"], 92); p.tune(ti, 15, ["D3:1' r:1 A2:.5' A2:.5' A2:1'", "D3:1' r:3"], 92)
    p.block(hp, (0, 1), 64, 4, 80, .9, only=lambda b: b == 15); p.tune(hp, 16, ["D4+F#4+A4+D5:1.5 r:2.5"], 80)
    # the curtain, three ways
    p.tune(hp, 18, ["D4:.25 F#4:.25 A4:.25 D5:.25 F#5:.25 A5:.25 D6:1.5 r:1"], 84); p.tune(pz, 18, ["r:1.5 D3:.5 r:2"], 84); p.tune(hp, 20, ["B4:.25 A4:.25 G4:.25 F#4:.25 G4:.25 B4:.25 D5:1.5 r:1"], 84); p.tune(pz, 20, ["r:1.5 G2:.5 r:2"], 84); p.tune(hp, 22, ["A4:.25 C#5:.25 E5:.25 G5:.25 E5:.25 C#5:.25 A4:1.5 r:1"], 84); p.tune(pz, 22, ["r:1.5 A2:.5 r:2"], 84)
    p.finish({'independent': (0, 4, -17.5), 'protectorate': (5, 4, -18.5), 'annexed': (10, 4, -18.5), 'rise': (15, 2, -18), 'year-0': (18, 1, -21), 'year-1': (20, 1, -21), 'year-2': (22, 1, -21)}, kbps=72)


ALL = dict(entrance=entrance, council=council, carts=carts, lanterns=lanterns, march=march, congress=congress, signals=signals)
if __name__ == '__main__':
    for n in [a for a in sys.argv[1:] if a in ALL] or ALL: print(n, flush=True); ALL[n]()
