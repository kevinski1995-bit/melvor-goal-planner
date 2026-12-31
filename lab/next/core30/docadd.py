import sys
p='/tmp/m17/doc_0533.md'; s=open(p).read()
def after(h, t):
    global s
    assert s.count(h)==1,(h,s.count(h)); i=s.index(h); j=s.find('\n### ',i+5); j=len(s) if j<0 else j+1
    s=s[:j].rstrip('\n')+'\n'+t.rstrip('\n')+'\n\n'+s[j:]
if 'p83e' in s: sys.exit('already')
after('### Herbs und Bank Slots, Denkfehler 28 (p83c, js83c)','''- Nachbesserung p83e (js83e, ausgelieferter Kern): mit p83c wurden kleine Ziele mit Herblore schlechter (Herblore 99 im Schnitt 418 statt 402 h, Herblore 70 42.4 statt 39.1 h, je 100 s), weil in 8 s nur drei bis vier Versuche passen und der ursprüngliche Schluss des Plans (mit den Mastery-Zielen) nicht mehr darunter war. Jetzt: Pläne bis 700 Genes probieren zuerst ihren ursprünglichen Schluss, grössere zuerst den kahlen; der Teil vor dem Schluss wird bei grossen Plänen nur einmal trocken gespielt und wiederverwendet; ausserdem landete eine Marke des Versuchs `same` im falschen Feld.
  Gemessen (lg49, 100 s, mit Plots): Herblore 99 388 h (vorher 420), Herblore 70 45.3 h (46.5), Herblore 80 + Thieving 80 90.7 h (93.1), Herblore 78 25.7 h (27.6).''')
after('### Fertiger Plan für mehrere Ziele zusammen','''- pmc144: mehrere fertige Pläne je Zielliste (der nächste zuerst), auch für ein einzelnes Ziel "alle Skills" (Schlüssel `all:99`, `all:99m`), und `farm: 1` = nur mit SEMI Auto Farming. In `mixes` liegen 12 Pläne: drei für kkos 28 Ziele (312.1, 313.6, 319.9 h), je zwei für Alle Skills 99, 90, 80, 70 mit Plots und einer für Alle Skills + Masteries 99 mit Plots (6'154.6 h).
- pmc145, pmc146: der erste Plan aus einer Mischung wird schon nach seiner ersten Reparatur gezeigt, der Feinschliff kommt danach (Alle Skills 99 ab full29: 26 statt 48 s, 90 ab real29: 20.5 statt 37 s).
- pmc147 (bei sehr langen Mischungen zuerst den gespeicherten Plan zeigen) ist NICHT drin: der gespeicherte Plan braucht mit 48 bis 75 s gleich lange wie die Mischung und ist mit 7'700 h viel länger.
- Gemessen in der Cloud, 100 s Suche (lg48): kkos 28 Ziele in 8 Fällen zu 5 Läufen 409.8 -> 320.5 h. Mit Plots: Alle Skills 99 1'655 -> 1'505, 1'631 -> 1'509, 1'560 -> 1'494, 2'806 -> 1'543 h (Spielstände real29b, real29, st29, full29), 90 1'258 -> 869, 1'089 -> 889, 1'050 -> 903, 1'270 -> 896 h, 80 546 -> 413, 552 -> 427, 494 -> 423, 563 -> 463 h, 70 263 -> 231, 266 -> 232, 264 -> 234, 346 -> 259 h. 28 Ziele + Herblore 80 415 -> 336 h.
- LEHRE: ein Plan aus einer sehr langen Suche passt in 8 bis 26 s auf andere Spielstände desselben Spielers und schlägt jede Suche von vorne.''')
after('### Geprüft, lohnt nicht','''- Agility 80 bis 99 in Alle Skills 99 vor die GP-Steps ziehen (das Cape und die besseren Hindernisse geben mehr GP): 1'562 und 1'659 h statt 1'488 h.
- GP, die am Ende übrig bleiben (57 Mio. in Alle Skills 99 trotz 40 h GP-Steps): die GP-Steps sind in Wahrheit Training, das nebenbei Geld bringt. Über 1'629 Pläne gerechnet (surplus.js) ist nichts zu holen.''')
open(p,'w').write(s)
