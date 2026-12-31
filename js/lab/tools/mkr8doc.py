#!/usr/bin/env python3
"""mkr8doc.py <r8.json.txt>: hours of the chosen mixtures as one line for doc_0533.md"""
import json,sys,os
B={}
for l in open(sys.argv[1]).read().split():
    p='/tmp/'+l; d=json.load(open(p)); d=d.get('plan',d); B[os.path.basename(p)]=d['seconds']/3600
def h(*c):
    v=sorted(t for n,t in B.items() if n.split('_')[0] in c); return ', '.join(('%.1f'%t if t<1000 else "%d'%05.1f"%(t//1000,t%1000)) for t in v)
K=lambda a,b:['k%d'%i for i in range(a,b)]
print("- Endgültige Pläne in `mixes` (r8, js83s, je 420 s ab der Runde davor, nachgebaute Spielstände mit Plots, alle nachgespielt): kkos 28 Ziele %s h (vier Spielstände); Alle Skills 50 %s, 60 %s, 70 %s, 75 %s, 80 %s, 85 %s, 90 %s, 95 %s, 99 %s, mit Masteries %s h; Herblore 70 %s, 78 %s, 85 %s, 90 %s, 95 %s, 99 %s, Herblore 80 + Thieving 80 %s h; kkos 28 Ziele mit Herblore 80 %s, Herblore 99 %s, Alle Skills 70 %s, 80 %s, 90 %s, 99 %s, Impending Darkness %s h; Impending Darkness 1x %s, 5x %s h."%(h('q0','q1','q2','q3'),h('h10','h11','h12','h13'),h('h6','h7','h8','h9'),h('a12','a13','a14','a15'),h('n16','n17'),h('a8','a9','a10','a11'),h('n14','n15'),h('a4','a5','a6','a7'),h('n12','n13'),h('a0','a1','a2','a3'),h('a16','a17','a18','a19'),h('m1'),h('m4'),h('h0','h1'),h('h2','h3'),h('h4','h5'),h('m0'),h('m3'),h('m2'),h(*K(16,20)),h(*K(20,24)),h('n10','n11',*K(28,32)),h('n8','n9',*K(24,28)),h('n4','n5','n6','n7'),h(*K(8,12)),h(*K(0,4)),h(*K(4,8))))
