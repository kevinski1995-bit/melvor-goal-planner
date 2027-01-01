---
name: Goal-Planner Rechenkern, aktueller Stand und offene Arbeiten
description: Zuerst lesen, wenn am Goal-Planner-Rechenkern weitergearbeitet werden soll
---
Stand 1.1.2027 8:25 CET.
- ÜBERGEBEN für 0.5.43: Kern js89v + Vorlage pmc201 + Pläne pl78 + firsts78i (Branch release-0.5.43, Commit 629a0e4597, aufgesetzt auf 0.5.42). Der Mod-Thread baut, testet in der Vollversion und liefert aus. Davor ausgeliefert: 0.5.39 (js86A + pmc196, 31.12. 22:05 CET).
- WO: Kette der Patches, Bau, Prüfungen in lab/next/core30/NOTES30.md (Branch bounds-dev), Denkfehler 1 bis 120 und was sich nicht lohnt in docs/neue-suche.md (Teile je Version).
- DRIN SEIT 0.5.39: Endziele nacheinander (siehe goal-planner-reihenfolge.md), Bank Slots, Einkommen aus Township (`state.income`), Kämpfe (86 bis 103), Neuplanen mitten im Spiel (76 bis 120).
- FERTIGE PLÄNE FÜR MEHRERE ZIELE (`mixes` in js/firsts.json, 79 Listen und 11 zweite Kandidaten): bei einer neuen Zielliste von kko lohnt sich ein eigener fertiger Plan mehr als jeder neue Suchzug. Ein Plan, der für EINEN Spielstand länger gerechnet wurde, passt auf andere manchmal schlechter, darum die zweiten Kandidaten. Was der Worker nimmt, zeigt t_mix2.js. Ändern sich gespeicherte Pläne, firsts neu machen (mkfirsts57, withmix.py).
- BESTE PLÄNE (kkos nachgebauter Stand): 28 Ziele 307 h, Summoning 99 196 h, Herblore 99 326 h, Alle Skills 99 1'427 h, mit Masteries 5'970 h.
- PRÜFEN NACH JEDER ÄNDERUNG AN KÄMPFEN: rp619.sh spielt alle 2'298 gespeicherten Pläne nach (4 min). Nach jedem Bau: fin617.sh (Nachricht des Mods und schwierige Listen). "first bank" beim Nachspielen ist harmlos.
- PRÜFEN MITTEN IM SPIEL: cutg3.sh, cutonly.sh, cocmp.sh, badrun.sh mit EVEN=1. Zählen tut die Länge am Schluss ("end"). x110.sh zeigt jede Reparatur.
- VERGLEICHE: Liste für Liste ansehen (ordtags.py), nicht nur das Mittel. Ist eine Liste bei JEDER Startzahl länger, wurde meist ein gespeicherter Plan verworfen.
- LEHREN: der Plan, mit dem verglichen wird, kann denselben Fehler haben (118). Gerundetes im Zwischenspeicher darf an einer Schwelle nicht entscheiden (103, 120). Ein Zug, der einmal nichts bringt, muss wieder drankommen, sobald sich der Plan geändert hat. Ein Sortierwert ist kein Preis (100). Ein Kandidat, der nicht geht, darf die Wahl nicht beenden.
- STREUUNG: Einzelläufe streuen um 5 bis 10 %, Vergleiche nur mit mindestens 4 gleichen Startzahlen je Liste.
- FEHLER IM WORKER: Suchzüge fangen Fehler still ab. Nach jedem Patch lint, over.py, eslint no-undef (mkk2.sh, mit A268=a268k). Neue Namen in ALLEN js-Dateien suchen.
- BROWSER: V8 räumt früher auf, wenn zweimal je Sekunde ein Block von 70 MB angelegt und bis zum nächsten behalten wird (Alle Skills 99: 1'012 -> 642 MB).
- OFFEN: eigene fertige Pläne für Listen ohne (Agility 99 mit Herblore 78, Magic 80 und Ranged 90 streut 460 bis 627 h); Weird Gloop auf Herb-Plots und Generous Harvest Potion (brauchen den Mod); Leprechaun + Monkey für GP in Alle Skills 99 (rund 12 h); Liste in NOTES30.md.
- SPEICHER hier: alle Prozesse zusammen höchstens rund 12 GB, ein Lauf 1 bis 2.5 GB.
