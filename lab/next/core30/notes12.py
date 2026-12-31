import sys,re
T,R8=sys.argv[1],open('/tmp/m17/mem/r8notes.txt').read().strip()
p='/tmp/m17/NOTES30.md'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
r('@@T@@',T); r('@@R8@@',' '+R8)
r('- Vorlage jetzt pmc163 (= pmc151 + `named`/`suit`/`mixture` neu, gebaut mit `python3 mk163.py 0.3 pmc163.py`)','- Vorlage jetzt pmc166 (= pmc151 + `named`/`suit`/`mixture` neu, gebaut mit `python3 mk166.py 0.3 pmc166.py`)')
r('pmc153 bis pmc162 sind Zwischenstände (dist_380 bis dist_389).','Gleich gute Pläne stehen nach Nähe geordnet (`far`), höchstens vier. `farm: 1` = zuerst für Spieler mit Plots; andere nehmen solche Pläne, wenn es keine anderen gibt und kein Herblore-Ziel darin steht. pmc153 bis pmc165 sind Zwischenstände (dist_380 bis dist_394).')
open(p,'w').write(s); print('ok',len(s))
