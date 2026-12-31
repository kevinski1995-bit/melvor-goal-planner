import sys
p='/tmp/m17/doc_0533.md'; s=open(p).read(); mix=open('/tmp/m17/mem/r8doc.txt').read().strip()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b)
r('- pmc158 (`suit`, `mixture`), Ziele neben und zwischen den fertigen Plänen:','- pmc160 (`named`, `suit`, `mixture`), Ziele neben und zwischen den fertigen Plänen:')
r('@@R8DOC@@','''  4. Denkfehler 37, ein langes Zusatzziel: sein eigener gespeicherter Plan (über 250 Steps, das sind rund 80 h und mehr) kommt jetzt direkt hinter den fertigen Plan. Vorher musste die Reparatur 1'200 h neue Steps in einen Plan von 311 h flicken: kkos 28 Ziele + Impending Darkness nach 61 s 5'415 h, nach 230 s 2'149 h, obwohl beide Pläne nacheinander höchstens rund 1'550 h dauern. Jetzt nach 33 s 1'512 h, nach 90 s 1'451 h (umgekehrt, zuerst Impending Darkness, 1'585 h). kkos 28 Ziele + Herblore 99 nach 90 s 503 statt 556 h.
'''+mix)
open(p,'w').write(s); print('ok',len(s))
