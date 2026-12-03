# -*- coding: utf-8 -*-
"""Writes src/core/pianoBallad.js: the notes of the piano tune 늦은 밤의 발라드, bar by bar.

  python -P build/piano-ballad.py

A jazz ballad in E flat, 32 measures of 4 s (two to a bar of the game's music; the beat is a
second, off-beats swung to two thirds). The melody is written note by note below (MEL); the
left hand is made from the chords (M): rolled voicings led to the nearest, then broken
chords, then bass and chord in turn, then full chords with a third or sixth under the tune.
No left-hand note sounds a semitone from a melody note it meets (the user, 2026-12-04, of a
first version whose tune was drawn by rule: "27->31초 이상, 52~53초 이상, 1:08~1:14 이상").
Each note: [second in its bar, MIDI note, volume, seconds held, role]; role b bass, h the
chord at a measure's head, c other accompaniment, m melody, u a note under the melody.
"""
import io, json, os, random
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = []
def piano(name, t, v, L, role='m'):
    OUT.append((t, mid(name), v, L, role))
NM=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B']
def mid(n):
    l,a,o=n[0],n[1:-1],int(n[-1]); return 12*(o+1)+{'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}[l]+{'':0,'b':-1,'#':1}[a]
rnd=random.Random(8)
Q={'maj9':[4,7,11,14],'m9':[3,7,10,14],'13':[4,10,14,21],'7b9':[4,10,13],'m7':[3,7,10],'7':[4,10,14],'7sus':[5,10,14],'m6':[3,7,9],'69':[4,9,14]}
PC={'C':0,'Db':1,'D':2,'Eb':3,'E':4,'F':5,'Gb':6,'G':7,'Ab':8,'A':9,'Bb':10,'B':11}
def C(s): r,q=s.split(':'); return (PC[r],q)
M=[['Eb:maj9'],['C:m9'],['F:m9'],['Bb:13'],['G:m7'],['C:7b9'],['F:m9'],['Bb:7sus','Bb:7'],
   ['Eb:maj9'],['C:m9'],['F:m9'],['Bb:13'],['G:m7'],['Ab:maj9'],['F:m7','Bb:7'],['Eb:maj9'],
   ['Ab:maj9'],['Ab:m6'],['G:m7'],['C:7'],['F:m9'],['Bb:13'],['G:m7','C:7'],['F:m7','Bb:7sus'],
   ['Eb:maj9'],['C:m9'],['F:m9'],['Bb:13'],['G:m7','C:7'],['F:m9','Bb:7'],['Ab:m6'],['Eb:69']]
MEL=[
 [(0,'G5'),(1.66,'F5'),(2,'G5'),(3,'Bb5')], [(1,'D5'),(1.66,'Eb5'),(2,'G5')], [(0,'Ab5'),(1.66,'G5'),(2,'F5'),(3,'C5')], [(0,'D5'),(2.66,'F5'),(3.66,'G5')],
 [(0,'Bb5'),(1.66,'G5'),(2,'F5'),(3,'D5')], [(0,'E5'),(1.66,'G5'),(2,'Bb5'),(3,'Db6')], [(0,'C6'),(2.66,'Ab5'),(3.66,'G5')], [(0,'Eb5'),(2,'D5'),(3.66,'Bb4')],
 [(0,'G5'),(1.66,'F5'),(2,'G5'),(3,'Bb5')], [(1,'D6'),(1.66,'C6'),(2,'Bb5'),(3,'G5')], [(0,'Ab5'),(0.66,'Bb5'),(1,'C6'),(2,'Eb6')], [(0,'D6'),(1.66,'C6'),(2,'G5'),(3,'F5')],
 [(0,'Bb5'),(2.66,'G5'),(3.66,'F5')], [(0,'Eb5'),(1,'G5'),(1.66,'Bb5'),(2,'C6')], [(0,'Ab5'),(1,'G5'),(2,'F5'),(3,'D5')], [(0,'Eb5'),(3.66,'G5')],
 [(0,'C6'),(0.66,'Bb5'),(1,'G5'),(2,'Eb5'),(2.66,'F5'),(3,'G5')], [(0,'B5'),(1.66,'Ab5'),(2,'F5'),(3,'Eb5')], [(0,'D5'),(1,'F5'),(1.66,'G5'),(2,'Bb5')], [(0,'A5'),(1.66,'G5'),(2,'E5'),(3,'C5')],
 [(0,'Ab5'),(2,'G5'),(2.66,'F5'),(3,'Eb5')], [(0,'D5'),(1,'F5'),(2,'G5'),(2.33,'Ab5'),(2.66,'G5'),(3,'F5')], [(0,'Bb5'),(1,'G5'),(2,'E5'),(3,'G5')], [(0,'Ab5'),(1,'F5'),(2,'Eb5'),(3,'F5'),(3.66,'G5')],
 [(0,'Bb5'),(1.66,'G5'),(2,'Bb5'),(3,'D6')], [(1,'Eb6'),(1.66,'D6'),(2,'C6'),(3,'G5')], [(0,'Ab5'),(0.66,'C6'),(1,'Eb6'),(2,'D6'),(3,'C6')], [(0,'D6'),(1.66,'C6'),(2,'Bb5'),(3,'G5')],
 [(0,'F5'),(1,'G5'),(2,'E5'),(3,'Bb5')], [(0,'Ab5'),(1,'G5'),(2,'F5'),(3,'D5')], [(0,'B5'),(2,'Ab5'),(3,'F5')], [(0,'G5')],
]
DUR=[4.0]*32; DUR[30]=4.3; DUR[31]=3.7   # a little slower at the end, inside the last 8 s bar
START=[sum(DUR[:i]) for i in range(32)]
def T(m,b): return START[m]+b*DUR[m]/4
def chord_at(m,b): return C(M[m][0] if b<2 or len(M[m])==1 else M[m][1])
# the melody as (t, midi, length, measure, beat)
mel=[]
flat=[(m,b,mid(n)) for m in range(32) for b,n in MEL[m]]
for i,(m,b,n) in enumerate(flat):
    t=T(m,b)
    tn=T(*flat[i+1][:2]) if i+1<len(flat) else t+6
    mel.append((t,n,min(4.5,max(0.5,(tn-t)*1.1)),m,b))
def sounding(t):   # melody notes held at time t
    return [n for (s,n,L,_,_) in mel if s-0.05<=t<s+L]
lh=[]
def lhnote(n,t,v,L,role='c'): lh.append((n,t,v,L,role))
prev=None
def voicing(ch):
    global prev
    r,q=ch; pcs=[(r+i)%12 for i in Q[q]]; best=None
    for rot in range(len(pcs)):
        order=pcs[rot:]+pcs[:rot]
        for base in range(50,64):
            v=[]; cur=base-1
            for p in order:
                n=cur+1
                while n%12!=p: n+=1
                v.append(n); cur=n
            if v[-1]>72: continue
            cost=(0 if prev is None else sum(abs(a-b) for a,b in zip(sorted(v),sorted(prev))))+abs(sum(v)/len(v)-60)*0.3
            if best is None or cost<best[0]: best=(cost,v)
    prev=best[1]; return best[1]
def bassnote(r,low=36):
    n=low
    while n%12!=r: n+=1
    return n
for m in range(32):
    sec=m//8; lvl={0:0.5,1:0.54,2:0.58,3:0.64}[sec]*(1.08 if m%4==2 else 1)
    for ci,cs in enumerate(M[m]):
        ch=C(cs); b0=0 if ci==0 else 2; span=4 if len(M[m])==1 else 2
        v=voicing(ch); bn=bassnote(ch[0])
        lhnote(bn,T(m,b0),0.55*lvl,6 if span==4 else 3,'b')
        if sec==0:
            for j,n in enumerate(v): lhnote(n,T(m,b0)+0.04*j+0.03,0.26*lvl,5)
            if span==4: [lhnote(n,T(m,2.66)+0.02*j,0.15*lvl,2.5) for j,n in enumerate(v[1:])]
        elif sec==1:
            seq=[bn+7]+v[:3]; times=[0.66,1,1.66,2] if span==4 else [0.66,1]
            for k,(n,tb) in enumerate(zip(seq,times)): lhnote(n,T(m,b0+tb),(0.24-0.02*k)*lvl/0.55,3)
            if span==4: lhnote(v[-1],T(m,3),0.16*lvl/0.55,2)
        elif sec==2:   # bass on one and three, chord on two and four, short
            for k in range(span//1):
                tb=b0+k
                if k%2==0 and k>0: lhnote(bn+7,T(m,tb),0.4*lvl,1.4)
                if k%2==1: [lhnote(n,T(m,tb)+0.01*j,0.2*lvl,0.8) for j,n in enumerate(v)]
        else:
            if m<31: lhnote(bn-12 if bn-12>=33 else bn,T(m,b0),0.3*lvl,6,'b')
            for j,n in enumerate(v+[v[0]+12]): lhnote(n,T(m,b0)+0.05*j+0.03,0.3*lvl,6 if m>=30 else 4)
            if span==4 and m<30: [lhnote(n,T(m,2)+0.02*j,0.17*lvl,2) for j,n in enumerate(v[1:])]
# drop any accompaniment note a semitone (or minor ninth) from a melody note it sounds against
kept=[]; dropped=0
for (n,t,v,L,role) in lh:
    clash=any(((n-x)%12 in (1,11)) for x in sounding(t+0.05))
    if clash and n>=48: dropped+=1; continue
    kept.append((n,t,v,L,role))
for (n,t,v,L,role) in kept: piano(NM[n%12]+str(n//12-1),t,v,L,role)
for (t,n,L,m,b) in mel:
    sec=m//8; strong=abs(b-round(b))<1e-6 and int(round(b))%2==0
    vel=({0:0.44,1:0.46,2:0.49,3:0.54}[sec])*(1 if strong else 0.88)*rnd.uniform(0.95,1.05)
    if m==31: L=7
    piano(NM[n%12]+str(n//12-1),t+rnd.uniform(-0.01,0.01),vel,L)
    if sec==3 and strong and m<31:   # a third or sixth under the tune in the last part, chord tones only
        pcs={(chord_at(m,b)[0]+i)%12 for i in [0]+Q[chord_at(m,b)[1]]}
        under=[x for x in range(n-9,n-2) if x%12 in pcs and (n-x) in (3,4,8,9)]
        if under: piano(NM[under[-1]%12]+str(under[-1]//12-1),t+0.01,vel*0.5,L,'u')
t=T(31,0); piano('A#5',t+1.6,0.34,7); piano('D6',t+2.6,0.28,6)
print('dropped',dropped,'of',len(lh))

bars = [[] for _ in range(16)]
for (t, n, v, L, role) in sorted(OUT):
    m = max(i for i in range(32) if START[i] <= t + 0.02)
    if role == 'c' and t - START[m] < 0.35: role = 'h'
    k = m // 2
    bars[k].append([round(max(0, t - START[2 * k]), 2), n, round(v, 2), round(L, 1), role])
lines = ',\n'.join('  ' + json.dumps(b, separators=(',', ':')).replace('"', "'") for b in bars)
js = ("// Made by build/piano-ballad.py: do not edit by hand. The piano tune 늦은 밤의 발라드, sixteen bars:\n"
      "// each note [second in its bar, MIDI note, volume, seconds held, role] (b bass, h the chord at a\n"
      "// measure's head, c other accompaniment, m melody, u a note under the melody).\n"
      "export const LATE_BALLAD = [\n" + lines + ",\n];\n")
io.open(os.path.join(ROOT, 'src/core/pianoBallad.js'), 'w', encoding='utf-8', newline='\n').write(js)
print(sum(len(b) for b in bars), 'notes', len(js), 'bytes')
