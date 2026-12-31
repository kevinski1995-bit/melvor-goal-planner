#!/usr/bin/env python3
"""docadd3.py: p83h, pmc149/150, rn17, mx6 into doc_0533.md (once)"""
p='/tmp/m17/doc_0533.md'; s=open(p).read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:60]); s=s.replace(a,b)
r("### Laufende Pläne mit Plots, Denkfehler 30 bis 32 (p83f, p83g, Vorlage pmc148): js83g","### Laufende Pläne mit Plots, Denkfehler 30 bis 32 (p83f, p83g, p83h, Vorlage pmc148): js83h")
r("- Prüfung: logic.js hat dafür EACH=1","""- Dazu p83h (`fields`): die stehenden Herbs geben beim Ernten auch ihre Mastery-XP, der Reihe nach, bevor die ersten eigenen Ernten gerechnet werden. Ohne das wuchs im laufenden Spiel alles ein paar Level zu langsam.
- Gegenprobe (je Ziel 4 Startzahlen, je 3 bis 4 erledigte Steps, der Rest neu gerechnet): Herblore 99 12 von 12 Mal höchstens 0.8 % länger, Herblore 70 und Herblore 80 + Thieving 80 zusammen 24 von 28 Mal gleich oder kürzer. Die übrigen (6 bis 13 h länger) hatten Pech mit den zufälligen Seeds oder wenige Seeds der wichtigsten Herb. Der Rest eines Plans ohne Zufall spielt jetzt auf 1 bis 4 h genau weiter (playx5.js).
- Prüfung: logic.js hat dafür EACH=1""")
r("- LEHRE: ein Plan aus einer sehr langen Suche passt in 8 bis 26 s","""- pmc149: mit Plots darf auch ein einzelnes Ziel einen fertigen Plan haben (Herblore 99; die gespeicherten Pläne für neue Charaktere kennen keine Plots). pmc150: gibt es für die Zielliste Pläne mit `farm: 1`, probiert ein Spieler mit Plots nur diese.
- Die Pläne mit Plots enthielten noch die Denkfehler 30 bis 32 und wurden mit js83h neu gerechnet (Cloud mx6, je 280 s): Alle Skills 99 1'488 -> 1'484 h (andere Spielstände 1'502, 1'505, 1'530), 90 893 -> 867, 80 419 -> 409, 70 233 -> 226, Herblore 99 393 -> 344 h, kkos 28 Ziele 311.8 bis 325.6 h.
- LEHRE: ein Plan aus einer sehr langen Suche passt in 8 bis 26 s""")
r("### Potions und Familiars, die es nicht gibt, Denkfehler 29","""### Potion-Zug auf den gespeicherten Plänen (rn17, gild10.js): pl73
Zuerst der Potion-Zug, dann 100 s Suche, dann `honest`. Von 1'133 Plänen über 10 h wurden 849 kürzer, 152'479 -> 151'463 h (-0.67 %), 18 davon um über 5 %: Damage Reduction Potion Mastery 99 324.6 -> 289.1 h, Stronghold of the Gods 20x 649.3 -> 595.4 h, Staff of Earth Mastery 99 128.2 -> 111.6 h, Dungeon Equipment Swapping 77.9 -> 67.1 h. Mit Potion laufen 425 statt 406 dieser Pläne. Werkzeuge: mkrn17.py, take4.py, gst.py.

### Potions und Familiars, die es nicht gibt, Denkfehler 29""")
open(p,'w').write(s); print('ok',len(s))
