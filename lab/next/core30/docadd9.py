p='/tmp/m17/doc_0533.md'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b)
r('- Vorlage pmc151: der fertige Plan','''- Denkfehler 36, verkaufte Herbs (p83o, js83s): fehlen für einen Kauf GP, verkauft der Simulator, was in GP-Steps neu dazukam, zuletzt auch gestohlene Herbs. Fehlten nach einem Step 31'000 GP (sechs Minuten Merchant), gingen dafür die letzten 1'300 Mantalyme Herbs weg, ohne dass jemand einen Mangel meldete. Später fehlten sie zum Brauen,
  35 Ernten Mantalyme belegten die Plots, dadurch fehlten 945 Poraxx Herbs, und der Rest wurde 8.3 h länger. Jetzt sind Herbs unverkäuflich, solange das Ziel Herblore braucht und die Plots zählen (`keep`, core.js, `brews_`); fehlt Geld, kommt ein GP-Step davor. 
  72 Schnitte ohne Zufall durch einen Plan für Herblore 80 + Thieving 80, der nach einer Pause neu gerechnet wurde: vorher 26 über 1 % + 15 min länger (bis 8.3 h, im Schnitt +1.7 %), jetzt 2 (bis 1.4 h, im Schnitt -0.35 %); ein zweiter Plan 25 -> 0. Die gespeicherten Pläne mit Plots bleiben gleich lang, zwei wurden 0.06 % und 0.3 % länger und sind mit mx10 neu gerechnet.@@CMP86@@
- Vorlage pmc151: der fertige Plan''')
open(p,'w').write(s)
