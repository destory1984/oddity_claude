"""Play a score (a MIDI file or a MusicXML .mxl) on the game's recorded piano notes and write a WAV.

    python -P build/promo/long/score-piano.py <score.mid|score.mxl> <out.wav> [--bpm N] [--merge]

The notes are the 22 recorded piano notes in public/assets/music/piano/ (CC BY, THIRD-PARTY.md),
each shifted to the wanted pitch by playing it faster or slower, as src/core/music.js pianoSample does,
then put in a small hall: noise dying away over 1.8 s, like the game's convolver (src/ui/sound.js).
A long video's music is a public-domain piece played this way, so no one's recording is used
(the user, 2026-12-12: 짐노페디 1번, 몽상 for milkyLong).

--bpm sets the speed in quarter notes a minute (default: the score's own). Every part of a MusicXML
score is played on the piano (a score arranged for cello and piano becomes a piano piece again).
--bars 1-39,1-31,40-47 --meter 3 plays those bars in that order (a repeat the file does not write
out: Mutopia's Gymnopedie No. 1 has bars 1-39, then the second ending as 40-47).
--fix 2:90:2-4:2>3 moves every D (pitch class 2) to E flat (3) in part 2, bar 90, from beat 2 to 4
(an arranger's change put back as the composer wrote it); give --fix as often as needed.
The pedal is not written in these scores, so each note rings at least PEDAL seconds, the way a
pianist's pedal would let it.
"""
import os, subprocess, sys, zipfile, xml.etree.ElementTree as ET
import numpy as np
from scipy.signal import fftconvolve

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..', '..'))
PIANO = os.path.join(ROOT, 'public', 'assets', 'music', 'piano')
SR = 48000
PEDAL = 1.6     # s a note rings at least
RELEASE = 0.35  # s of fade after a note lets go
NAMES = ['A1', 'C2', 'Ds2', 'Fs2', 'A2', 'C3', 'Ds3', 'Fs3', 'A3', 'C4', 'Ds4', 'Fs4', 'A4', 'C5', 'Ds5', 'Fs5', 'A5', 'C6', 'Ds6', 'Fs6', 'A6', 'C7']
STEP = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def midi_of(name):
    return 12 * (int(name[-1]) + 1) + STEP[name[0]] + (1 if 's' in name else 0)


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2)


def read_midi(path):
    """Notes as (beat, length in beats, midi, velocity 0-1) from a standard MIDI file."""
    d = open(path, 'rb').read()
    assert d[:4] == b'MThd'
    ntracks, div = int.from_bytes(d[10:12], 'big'), int.from_bytes(d[12:14], 'big')
    pos, notes, tempo = 14, [], None
    for _ in range(ntracks):
        assert d[pos:pos + 4] == b'MTrk'
        end = pos + 8 + int.from_bytes(d[pos + 4:pos + 8], 'big')
        pos += 8
        tick, status, on = 0, 0, {}
        while pos < end:
            dt = 0
            while True:
                b = d[pos]; pos += 1; dt = (dt << 7) | (b & 0x7F)
                if b < 0x80: break
            tick += dt
            if d[pos] >= 0x80: status = d[pos]; pos += 1
            kind = status & 0xF0
            if status == 0xFF:
                typ = d[pos]; pos += 1
                ln = 0
                while True:
                    b = d[pos]; pos += 1; ln = (ln << 7) | (b & 0x7F)
                    if b < 0x80: break
                if typ == 0x51 and tempo is None: tempo = 60e6 / int.from_bytes(d[pos:pos + 3], 'big')
                pos += ln
            elif status in (0xF0, 0xF7):
                ln = 0
                while True:
                    b = d[pos]; pos += 1; ln = (ln << 7) | (b & 0x7F)
                    if b < 0x80: break
                pos += ln
            elif kind in (0xC0, 0xD0):
                pos += 1
            else:
                a, b = d[pos], d[pos + 1]; pos += 2
                if kind == 0x90 and b > 0: on[a] = (tick, b)
                elif kind in (0x80, 0x90) and a in on:
                    t0, v = on.pop(a)
                    notes.append((t0 / div, (tick - t0) / div, a, v / 127))
        pos = end
    return notes, tempo or 100


BAR_AT = []  # beat where each bar starts, from the score (a 2/4 bar among 4/4 ones moves the rest)


def read_mxl(path):
    """Notes as (beat, length in beats, midi, velocity) from every part of a compressed MusicXML score."""
    z = zipfile.ZipFile(path)
    name = next(n for n in z.namelist() if n.endswith(('.musicxml', '.xml')) and not n.startswith('META'))
    root = ET.fromstring(z.read(name))
    notes, tempo = [], None
    for pi, part in enumerate(root.iter('part'), 1):
        div, at, ties, mstart = 1, 0.0, {}, 0.0
        for meas in part.iter('measure'):
            # Each bar starts where the longest voice of the last one ended, so a voice that stops early
            # (no <forward> to the bar's end) does not pull the next bar back.
            at, last, reach = mstart, mstart, mstart
            if pi == 1: BAR_AT.append(mstart)
            for el in meas:
                if el.tag == 'attributes' and el.find('divisions') is not None:
                    div = int(el.find('divisions').text)
                elif el.tag == 'sound' or el.tag == 'direction':
                    s = el if el.tag == 'sound' else el.find('sound')
                    if s is not None and s.get('tempo') and tempo is None: tempo = float(s.get('tempo'))
                elif el.tag == 'backup':
                    at -= int(el.find('duration').text) / div
                elif el.tag == 'forward':
                    at += int(el.find('duration').text) / div
                elif el.tag == 'note':
                    if el.find('grace') is not None: continue
                    dur = int(el.find('duration').text) / div if el.find('duration') is not None else 0
                    start = last if el.find('chord') is not None else at
                    p = el.find('pitch')
                    if p is not None:
                        m = 12 * (int(p.find('octave').text) + 1) + STEP[p.find('step').text] + int(float(p.findtext('alter') or 0))
                        tie = [t.get('type') for t in el.findall('tie')]
                        if 'stop' in tie and m in ties:
                            i = ties.pop(m); b, l, mm, v, pp = notes[i]; notes[i] = (b, start + dur - b, mm, v, pp)
                        else:
                            notes.append((start, dur, m, 0.6, pi)); i = len(notes) - 1
                        if 'start' in tie: ties[m] = i
                    if el.find('chord') is None: last = at; at += dur
                reach = max(reach, at)
            mstart = reach
    return notes, tempo or 100


def main():
    args = sys.argv[1:]
    src, out = args[0], args[1]
    bpm = float(args[args.index('--bpm') + 1]) if '--bpm' in args else None
    if src.lower().endswith('.mid'):
        notes, own = read_midi(src); notes = [n + (1,) for n in notes]
    else:
        notes, own = read_mxl(src)
    bpm = bpm or own
    meter = float(args[args.index('--meter') + 1]) if '--meter' in args else 4
    for fi in [i for i, x in enumerate(args) if x == '--fix']:
        part, bar, span, swap = args[fi + 1].split(':')
        b0, b1 = (float(x) for x in span.split('-')); pf, pt = (int(x) for x in swap.split('>'))
        at0 = BAR_AT[int(bar) - 1] if BAR_AT else (int(bar) - 1) * meter
        lo, hi = at0 + b0 - 1, at0 + b1
        moved = 0
        for i, (b, l, m, v, pp) in enumerate(notes):
            if pp == int(part) and lo <= b < hi and m % 12 == pf:
                notes[i] = (b, l, m + pt - pf, v, pp); moved += 1
        print(f'fix: {moved} notes moved')
    if '--bars' in args:
        out_notes, at = [], 0.0
        for rg in args[args.index('--bars') + 1].split(','):
            a, b = (int(x) for x in rg.split('-'))
            lo, hi = (a - 1) * meter, b * meter
            out_notes += [(at + n[0] - lo,) + n[1:] for n in notes if lo <= n[0] < hi]
            at += hi - lo
        notes = out_notes
    spb = 60 / bpm
    samples = {n: load(os.path.join(PIANO, n + '.mp3')) for n in NAMES}
    mids = [(midi_of(n), n) for n in NAMES]
    end = max(n[0] + n[1] for n in notes) * spb + 6
    mix = np.zeros((int(end * SR) + SR, 2), np.float32)
    for beat, length, m, vel, _ in notes:
        sm, sn = min(mids, key=lambda x: abs(x[0] - m))
        rate = 2 ** ((m - sm) / 12)
        ring = max(length * spb, PEDAL) + RELEASE
        smp = samples[sn]
        n_out = min(int(ring * SR), int(len(smp) / rate) - 1)
        idx = np.arange(n_out) * rate
        i0 = idx.astype(int); fr = (idx - i0)[:, None]
        tone = smp[i0] * (1 - fr) + smp[i0 + 1] * fr
        env = np.ones(n_out, np.float32)
        r = int(RELEASE * SR)
        if n_out > r: env[-r:] = np.linspace(1, 0, r)
        s0 = int(beat * spb * SR)
        mix[s0:s0 + n_out] += tone * env[:, None] * (0.35 + 0.65 * vel)
    rng = np.random.default_rng(1)
    tail = int(1.8 * SR)
    ir = rng.standard_normal((tail, 2)).astype(np.float32) * np.exp(-np.linspace(0, 6, tail))[:, None]
    ir /= np.abs(ir).sum(0) ** 0.5 * 4
    wet = np.stack([fftconvolve(mix[:, c], ir[:, c])[:len(mix)] for c in range(2)], 1)
    mix = 0.8 * mix + 0.35 * wet
    mix /= max(1e-6, np.abs(mix).max()) / 0.8
    nz = np.nonzero(np.abs(mix).max(1) > 1e-4)[0]
    mix = mix[:nz[-1] + SR // 2] if len(nz) else mix
    import wave
    with wave.open(out, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())
    print(f'{os.path.basename(src)}: {len(notes)} notes at {bpm:g}/min, {len(mix) / SR:.1f} s -> {out}')


if __name__ == '__main__':
    main()
