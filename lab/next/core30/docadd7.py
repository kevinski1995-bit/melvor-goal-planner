p='/tmp/m17/doc_0533.md'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b)
r('@@MX9M@@\n','''Vergleich in der Cloud (72 gleiche Läufe zu 420 s ab den besten Plänen der Runde davor, js83k gegen js83m, mx9 und mx9m, cmpmx.py): im Schnitt 0.18 % kürzer, 41 von 72 kürzer. kkos 28 Ziele + Herblore 80 339.1 -> 329.1 h, Alle Skills 90 -0.6 %, 80 -0.3 %, 70 -0.3 %, Alle Skills 99 +0.1 %.
Potions in den besten Plänen (x_potsum.js, Stunden mit einer Potion, die es wirklich gibt): kkos 28 Ziele 91 von 311 h (Controlled Heat II), Alle Skills 99 163 von 1'473 h (Controlled Heat III 52, Elemental III 51, Necromancer III 21, Diamond Luck III 16, Melee Accuracy II 12), 90 48 von 857 h, 80 17 von 408 h, 70 39 von 217 h, Alle Skills + Masteries 99 688 von 6'116 h (Perfect Swing IV 174, Elemental IV 104, Fishermans III 72, Controlled Heat III 62, Melee Accuracy IV 52). Stufe IV lohnt sich fast nur dort: sie braucht Mastery 90, rund 26'000 Potions derselben Sorte.
''')
r('@@MX8@@','''- Endgültige Pläne in `mixes` (mx9 und mx9m, js83k und js83m, je 420 s ab der Runde davor; alle mit js83m nachgespielt, mixchk.sh, auf die Minute gleich): kkos 28 Ziele 310.8, 313.6, 313.0, 325.7 h (vier Spielstände), mit Herblore 80 328.1 h, Alle Skills 99 1'473.1 und 1'495.4, 90 851.2 und 857.0, 80 408.1, 415.6 und 422.1, 70 217.4, 219.1 und 229.5, Alle Skills + Masteries 99 6'116.3, Herblore 99 335.7, Herblore 70 40.3, Herblore 80 + Thieving 80 80.8, Herblore 78 22.6 h. Die Zahlen mit Plots in den Zeilen darüber enthielten noch Denkfehler 33 (zu viele Ernten).
''')
r('### Laufende Pläne mit Plots, Denkfehler 30 bis 32','### Laufende Pläne mit Plots, Denkfehler 30 bis 33')
open(p,'w').write(s)
