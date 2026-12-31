#!/usr/bin/env python3
"""docadd6.py: Denkfehler 34 (p83l) into doc_0533.md"""
f='/tmp/m17/doc_0533.md'; s=open(f).read(); a="### Potion-Zug auf den gespeicherten Plänen"; assert s.count(a)==1
new="""### Herbs mit Luft, Denkfehler 34 (p83l, js83m)
kko 31.12. 3:27 CET: Potions werden zu wenig verwendet. In langen Plänen mit Plots liegt alles, was am Schluss gebraut wird, schon lange reif da: in Alle Skills 99 warten die letzten 205'000 Pigtayle Herbs 182 h, in Alle Skills 90 die letzten 57'000 62 h. Trotzdem rechnete die Suche jede Herb mit einem Drittel der Zeit der Plots (`tilth`, 6 bis 10 s je Herb), und Potions unterwegs sahen zu teuer aus.
`furrow` merkt sich jetzt aus dem Plan, wann etwas angefordert wird und wie lange es und alles Spätere dann schon bereitliegt (`air_`); `hurried(t)` macht daraus den Preis: 3 % davon, sobald überall mehr als 2 % der Plandauer Luft ist (mindestens 6 h). Der Name `tight` war schon vergeben (Eigenschaft in planner.js): neue Namen immer als Wort suchen, nicht mit Klammer.
Probe (`tonics` allein, 30 s): Alle Skills 90 883.5 -> 879.3 h (vorher 881.7), Alle Skills 99 1'510.4 -> 1'504.3 h (vorher 1'508.0), dort 185 statt 163 h mit Potion.
@@MX9M@@

"""
s=s.replace(a,new+a); open(f,'w').write(s)
