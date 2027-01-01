"""fillchecks2.py <M0> <M1> <M0F> <M1F> <MI>: checks43g.txt with the numbers -> into doc_0543.md (in place of @CHECKS@)"""
import sys
t=open('/tmp/hp28/checks43g.txt').read(); M=sys.argv[1:6]
R={'@LISTS@':'Mit den Denkfehlern bis 115 (cmp96, dist_612) nochmals: -1.10 % ± 0.54, 36 Listen kürzer, 9 länger, Rücksprünge 9.3 -> 8.7.',
 '@CUTS@':"208 Pläne an 3'427 Stellen: im Mittel 0.60 % kürzer, 45 über 1 % länger, 4 über 5 %, immer ein Plan) waren die grössten davon 118, 119 und 120",
 '@HOPS@':"Mit anderen Startzahlen und dem Stand bis 115 (cmp97h, 107 Fälle): 145 Stellen ohne Zufall im Mittel 1.01 % kürzer, höchstens 1.8 % länger, 138 mit Zufall 1.25 % kürzer, höchstens 2.2 % länger.",
 '@M0@':M[0],'@M1@':M[1],'@M0F@':M[2],'@M1F@':M[3],'@MI@':M[4]}
a="(cmp97, @CUTS@): das waren 118 und 119."; assert t.count(a)==1; t=t.replace(a,"(cmp97, @CUTS@.")
for k,v in R.items():
    assert t.count(k)==1,k; t=t.replace(k,v)
a="Alle 2'298 mit dem Kern nachgespielt: 2'258 spielen wie gespeichert, 2 etwas kürzer, 38 brauchen"; assert t.count(a)==1
t=t.replace(a,"Alle 2'298 mit dem Kern nachgespielt: 2'254 spielen wie gespeichert, 6 um höchstens 3.4 min anders, 38 brauchen")
p='/tmp/m17/doc_0543.md'; s=open(p).read(); assert s.count('@CHECKS@')==1; s=s.replace('@CHECKS@',t.strip()); assert '@' not in t, t[t.find('@')-60:t.find('@')+60]; open(p,'w').write(s); print(len(s))
