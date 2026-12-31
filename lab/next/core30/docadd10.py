p='/tmp/m17/doc_0533.md'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b)
r('Betroffen sind 6 der 20 fertigen Pläne mit Plots','Betroffen sind 5 der 20 fertigen Pläne mit Plots')
r('### Laufende Pläne mit Plots, Denkfehler 30 bis 33 (p83f, p83g, p83h, Vorlage pmc148): js83h','### Laufende Pläne mit Plots, Denkfehler 30 bis 36 (p83f bis p83o, Vorlage pmc148 bis pmc151): js83s')
r('@@CMP86@@','''
  Vergleich in der Cloud (cmp86, 9 Fälle zu 4 Startzahlen, 100 s Suche, danach 4 erledigte Steps): der erste Plan ist im Schnitt 0.1 % kürzer als mit js83r, ohne Zufall wurde 1 von 49 neu gerechneten Resten länger (2.3 %; js83r 2 von 42, einmal 9.2 %), mit Zufall 1 von 45. Hat der Spieler dazwischen anderes gemacht und dabei Items verloren, wird der Rest zu Recht länger.''')
r("- LEHRE: ein Plan aus einer sehr langen Suche passt in 8 bis 26 s auf andere Spielstände desselben Spielers und schlägt jede Suche von vorne.\n",'''- LEHRE: ein Plan aus einer sehr langen Suche passt in 8 bis 26 s auf andere Spielstände desselben Spielers und schlägt jede Suche von vorne.
- pmc158 (`suit`, `mixture`), Ziele neben und zwischen den fertigen Plänen:
  1. Steht "alle Skills" in der Zielliste, zählt nur dieses Ziel (das höchste, mit Masteries vor ohne); wie viele der übrigen Ziele ein fertiger Plan sonst noch hat, bestimmt nur die Reihenfolge. Vorher passte der Plan für Alle Skills 99 nur, wenn es das einzige Ziel war: zusammen mit kkos 28 Zielen fand die Suche nach 162 s 3'569 h, jetzt nach 22 s 1'648 h und nach 129 s 1'582 h.
  2. Ohne Plan für genau dieses Level beginnt die Suche mit dem nächsttieferen, danach mit dem nächsthöheren (nur bis zum 1.7-fachen der XP, also höchstens rund 5 Level weit). Das Training bis zum Level des Plans endet dabei neu beim gewünschten Level (`suit`: XP-Enden darüber werden gesenkt, beim tieferen Plan die am eigenen Level angehoben). Alle Skills 75, 110 s Suche: von null 468.9 h, vom unveränderten Plan für 70 343 bis 362, für 80 391, angepasst 323 h (erster Plan nach 8.5 s 341.9 h). Alle Skills 85 670 h (unverändert 695 und 713), 95 1'355 h (1'418).
  3. Einzelne Skill-Ziele einer Mischung dürfen 0.6- bis 1.7-fach abweichen und werden gleich angepasst (Summoning 95 statt 99 in kkos 28 Zielen, Herblore 97). t_mix.js zeigt für eine Reihe von Ziellisten, welche Pläne genommen werden.
@@R8DOC@@
''')
open(p,'w').write(s); print('ok',len(s))
