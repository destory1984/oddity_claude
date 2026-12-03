# -*- coding: utf-8 -*-
"""Writes src/core/pianoNightWalk.js: the notes of the piano tune 밤하늘 산책, bar by bar.

  python -P build/piano-nightwalk.py

D minor at 120 beats a minute, straight eighths (0.25 s), both hands pushing 3+3+2, after a
second recording the user liked (2026-12-04: "이번에는 이런 풍으로 한 번 만들어보자"; of a
half-speed version "이상해", of this one "이게 제일 낫다.. 이걸 게임에 넣자"). 32 slots of 4 s
(two measures, one chord each; two slots to a bar of the game's music): it starts bare, the
left hand runs in eighths in the third part, the tune is doubled an octave below in the last,
and it ends on D major. The melody is written note by note (MEL); no accompaniment note sounds
a semitone from a melody note it meets. Each note: [second in its bar, MIDI note, volume,
seconds held, role]; role b bass, h a chord on a measure's first beat, c other accompaniment,
m melody, u the melody's lower octave.
"""
import io, json, os, random
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = []
NM=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B']
def mid(n):
    l,a,o=n[0],n[1:-1],int(n[-1]); return 12*(o+1)+{'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}[l]+{'':0,'b':-1,'#':1}[a]
def P(n,t,v,L,role='m'): OUT.append((max(0,t),n,v,L,role))
rnd=random.Random(3)
E=0.25
CH={'Dm9':('D2','F3 A3 C4 E4'),'Bbmaj7':('Bb1','F3 A3 D4'),'Fadd9':('F2','G3 A3 C4'),'C/E':('E2','G3 C4 E4'),'Dm7':('D2','F3 A3 C4'),
    'Gm7':('G2','F3 Bb3 D4'),'A7sus':('A1','G3 A3 D4'),'A7':('A1','G3 A3 C#4'),'C':('C2','G3 C4 E4'),'Am7':('A1','G3 C4 E4'),
    'C7':('C2','G3 Bb3 E4'),'Fmaj7':('F2','A3 C4 E4'),'Dadd9':('D2','F#3 A3 E4')}
SLOTS=['Dm9','Bbmaj7','Fadd9','C/E','Dm7','Gm7','A7sus','A7', 'Dm9','Bbmaj7','Fadd9','C/E','Dm7','Gm7','A7sus','A7',
       'Bbmaj7','C','Am7','Dm7','Gm7','C7','Fmaj7','A7', 'Dm9','Bbmaj7','Fadd9','C/E','Gm7','A7','Dm9','Dadd9']
MEL=[[],[],
 [(0,'A4',3),(3,'C5',3),(6,'F5',2),(8,'E5',3),(11,'C5',5)], [(0,'G4',3),(3,'C5',3),(6,'E5',2),(8,'D5',6),(14,'E5',2)],
 [(0,'F5',3),(3,'E5',3),(6,'D5',2),(8,'A4',6),(14,'C5',2)], [(0,'D5',3),(3,'Bb4',3),(6,'G4',2),(8,'Bb4',3),(11,'D5',5)],
 [(0,'E5',6),(6,'D5',2),(8,'E5',3),(11,'G5',5)], [(0,'E5',3),(3,'C#5',3),(6,'A4',2),(8,'C#5',3),(11,'E5',3),(14,'A5',2)],
 [(0,'F5',3),(3,'A5',3),(6,'G5',2),(8,'F5',3),(11,'E5',3),(14,'D5',2)], [(0,'D5',3),(3,'F5',3),(6,'A5',2),(8,'G5',3),(11,'F5',5)],
 [(0,'A5',3),(3,'G5',3),(6,'F5',2),(8,'C5',3),(11,'A4',3),(14,'C5',2)], [(0,'E5',3),(3,'G5',3),(6,'C6',2),(8,'G5',6),(14,'E5',2)],
 [(0,'F5',3),(3,'E5',1),(4,'F5',2),(6,'A5',2),(8,'D6',6),(14,'C6',2)], [(0,'Bb5',3),(3,'A5',3),(6,'G5',2),(8,'F5',3),(11,'D5',5)],
 [(0,'E5',3),(3,'G5',3),(6,'A5',2),(8,'D5',8)], [(0,'C#5',3),(3,'E5',3),(6,'G5',2),(8,'A5',3),(11,'G5',3),(14,'E5',2)],
 [(0,'F5',6),(6,'D5',2),(8,'F5',3),(11,'A5',5)], [(0,'G5',6),(6,'E5',2),(8,'G5',3),(11,'C6',5)],
 [(0,'C6',3),(3,'A5',3),(6,'G5',2),(8,'E5',6),(14,'G5',2)], [(0,'A5',3),(3,'F5',3),(6,'D5',2),(8,'F5',3),(11,'A5',5)],
 [(0,'Bb5',3),(3,'D6',3),(6,'C6',2),(8,'Bb5',3),(11,'G5',5)], [(0,'E5',3),(3,'G5',3),(6,'Bb5',2),(8,'C6',6),(14,'Bb5',2)],
 [(0,'A5',3),(3,'C6',3),(6,'E6',2),(8,'C6',3),(11,'A5',5)], [(0,'G5',3),(3,'E5',3),(6,'C#5',2),(8,'E5',3),(11,'A5',3),(14,'C#6',2)],
 [(0,'D6',3),(3,'A5',3),(6,'F5',2),(8,'E5',3),(11,'F5',3),(14,'A5',2)], [(0,'D6',3),(3,'C6',3),(6,'A5',2),(8,'F5',6),(14,'A5',2)],
 [(0,'C6',3),(3,'A5',3),(6,'G5',2),(8,'A5',3),(11,'C6',5)], [(0,'E6',3),(3,'D6',3),(6,'C6',2),(8,'G5',6),(14,'E5',2)],
 [(0,'D5',3),(3,'G5',3),(6,'Bb5',2),(8,'A5',3),(11,'G5',5)], [(0,'E5',3),(3,'G5',3),(6,'A5',2),(8,'C#6',3),(11,'A5',5)],
 [(0,'D6',6),(6,'A5',2),(8,'F5',3),(11,'E5',5)], [(0,'F#5',6),(6,'A5',2),(8,'D6',8)]]
mel=[(s*4+e*E,mid(n),L*E*1.15,s) for s in range(32) for (e,n,L) in MEL[s]]
def sounding(t): return [n for (s,n,L,_) in mel if s-0.03<=t<s+L]
acc=[]
for s,name in enumerate(SLOTS):
    sec=s//8; lift=[0.75,0.9,1.0,1.15][sec]; bass,ch=CH[name]; b=mid(bass); v=[mid(x) for x in ch.split()]
    last=(s==31)
    for meas in range(2):
        t0=s*4+meas*2
        if last and meas==1: break
        # left hand, 3+3+2
        if sec==2:   # running eighths in the bridge
            for e,n in [(0,b),(2,b+7),(3,b+12),(5,b+7),(6,b+12),(7,b+7)]: acc.append((n,t0+e*E,(0.5 if e==0 else 0.3)*lift,1.0,'b' if e==0 else 'c'))
        else:
            acc.append((b,t0,0.55*lift,1.6,'b'))
            if sec==3: acc.append((b+12,t0,0.3*lift,1.6,'b'))
            acc.append((b+7,t0+3*E,0.36*lift,1.0,'c')); acc.append((b+12,t0+6*E,0.36*lift,0.8,'c'))
        # right-hand chords pushed on the 3+3+2
        hits={0:[3],1:[3,6],2:[0,3],3:[0,3,6]}[sec] if not (s<2) else [0,3]
        if s<2 and meas==1: hits=[3,6]
        for e in hits:
            for j,n in enumerate(v): acc.append((n,t0+e*E+0.008*j,(0.22 if e else 0.26)*lift,0.7 if e else 1.2,'h' if e==0 else 'c'))
    if last:
        for j,n in enumerate([b,b+12]+v+[v[0]+12]): acc.append((n,s*4+0.06*j,0.4,7,'b' if j<2 else 'h'))
drop=0
for (n,t,v,L,role) in acc:
    if n>=48 and any((n-x)%12 in (1,11) for x in sounding(t+0.02)): drop+=1; continue
    P(n,t+rnd.uniform(-0.006,0.006),v*rnd.uniform(0.93,1.05),L,role)
for (t,n,L,s) in mel:
    sec=s//8; lift=[0.75,0.9,1.0,1.15][sec]
    strong=abs((t%2))<1e-6
    vel=0.5*lift*(1.0 if strong else 0.9)*rnd.uniform(0.95,1.05)
    if s==31: L=max(L,5)
    P(n,t+rnd.uniform(-0.006,0.006),vel,max(0.5,L),'m')
    if sec==3 and s<31: P(n-12,t+0.005,vel*0.45,max(0.5,L),'u')    # octaves in the last part
print('dropped',drop,'of',len(acc))

bars = [[] for _ in range(16)]
for (t, n, v, L, role) in sorted(OUT):
    k = min(15, int((t + 0.02) // 8))
    bars[k].append([round(max(0, t - 8 * k), 2), n, round(v, 2), round(L, 1), role])
lines = ',\n'.join('  ' + json.dumps(b, separators=(',', ':')).replace('"', "'") for b in bars)
js = ("// Made by build/piano-nightwalk.py: do not edit by hand. The piano tune 밤하늘 산책, sixteen bars:\n"
      "// each note [second in its bar, MIDI note, volume, seconds held, role] (b bass, h a chord on a\n"
      "// measure's first beat, c other accompaniment, m melody, u the melody's lower octave).\n"
      "export const NIGHT_WALK = [\n" + lines + ",\n];\n")
io.open(os.path.join(ROOT, 'src/core/pianoNightWalk.js'), 'w', encoding='utf-8', newline='\n').write(js)
print(sum(len(b) for b in bars), 'notes', len(js), 'bytes', [len(b) for b in bars])
