import sys
p='/tmp/m17/doc_0533.md'; s=open(p).read(); mix=open('/tmp/m17/mem/r8doc.txt').read().strip()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b)
r('### Fertiger Plan für mehrere Ziele zusammen (Vorlage pmc143, pmc144, `mixes` in js/firsts.json)','### Fertige Pläne als Anfang, Denkfehler 37 (Vorlage pmc143 bis pmc166, `mixes` in js/firsts.json)')
r('- pmc158 (`suit`, `mixture`), Ziele neben und zwischen den fertigen Plänen:','- pmc158 bis pmc166 (`named`, `suit`, `mixture`), Ziele neben und zwischen den fertigen Plänen:')
r('@@R8DOC@@','''  4. Denkfehler 37, ein grosses Zusatzziel wird nicht in einen kleinen Plan geflickt: Ziele, die ein fertiger Plan nicht kennt, bringen ihren eigenen gespeicherten Plan mit (`whole`), einen aus `mixes` oder den Plan für ein einzelnes Ziel mit über 250 Steps. Beide Pläne stehen hintereinander, die Reparatur streicht das Doppelte. Vorher musste sie 1'200 h neue Steps in einen Plan von 311 h flicken: kkos 28 Ziele + Impending Darkness nach 61 s 5'415 h, nach 230 s 2'149 h, obwohl beide Pläne nacheinander höchstens rund 1'550 h dauern. Jetzt nach 33 s 1'512 h, nach 90 s 1'451 h.
     Reihenfolge (gemessen, je ab real29b oder real29): der Plan mit dem grossen Summoning-Training über Tablets zuerst, dann der andere. 28 Ziele zuerst: + Herblore 99 503 h (geflickt 556, umgekehrt 583), + Alle Skills 80 671.5 h (umgekehrt 687.4, geflickt nach 420 s 731 bis 812), + Alle Skills 70 510 h (umgekehrt 551), + Alle Skills 90 1'048 h (geflickt rund 1'100). Die Mischungen wechseln ab (`k` gerade: davor, ungerade: dahinter), die kürzeste gewinnt.
     Nur wenn die fehlenden Ziele mehr als 0.3-mal so lange dauern wie der fertige Plan (`secs`): bei Alle Skills 99 + 28 Ziele (0.21) ist das Flicken besser (1'579 statt 1'636 h).
  5. pmc164: gleich gute Pläne nach Nähe geordnet (`far`), höchstens vier. pmc166: `farm: 1` heisst nicht mehr "nur mit SEMI Auto Farming", sondern "zuerst dort". Wer es nicht hat, bekommt solche Pläne, wenn es keine anderen gibt und keiner davon ein Herblore-Ziel hat (ohne Plots sind Herbs dort unbegrenzt): Alle Skills 99 + 28 Ziele ohne Plots 1'570 h nach 10 s, 1'552 h nach 173 s, vorher 2'085 h nach 48 s, 1'931 h nach 131 s.
'''+mix)
open(p,'w').write(s); print('ok',len(s))
