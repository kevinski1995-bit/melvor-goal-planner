# Rechenkern nach 0.5.29: Tablets in allen langen Steps (Stand 29.12.2026, 20:25 CET, pausiert)

Ausgeliefert ist 0.5.29 (Branch release-0.5.29, Commit 8ed8a217e4, js61h). Alles hier ist noch nicht ausgeliefert.

## Reihenfolge der Patches
js61h -> `HV=hcn python3 p60o.py` (js62d) -> p62b.py (js63d) -> p62c.py (js64d) -> p62d.py (js65a) -> p62e.py (js65b) -> p62f.py (js65c, neuester Stand).
Jeder Patch nimmt den Ordner als Argument; jeder Schritt bekam einen eigenen Ordner (cp -r). Danach node --check, lint.sh, dup.py, over.py und
`bash mk3.sh js65c pl66 firsts66.json pmc135 dist_222` (Pläne pl66, Vorlage pmc135 wie bei 0.5.29).

- p62d: `worth` (planner.js) verglich bei sehr seltenen Funden nach XP statt nach der Chance auf den Fund.
- p62e: `premature`, `cleft` (search.js): zweite Linie in `harness`: alles andere zuerst, dann Training bis zum Level des einzigen Tablets eines Skills
  (Devil, Summoning 90, für Firemaking), dann dessen lange Steps mit dem Tablet, der Rest des Trainings am Schluss. Was das lange Training nebenbei fand
  (Ancient Ring of Skills), bekommt einen eigenen Step mit der gespielt schnellsten Action (Raw Seahorse).
- p62f: `medley`: Tablets mit mehreren Rezepten (Devil aus fünf Gems) werden aus allem gemacht, was übrig bleibt; so viel weniger Mining. Auch in `strive`.

## Gemessen (kkos 28 Ziele, r217_101 und r217_104, `harness` allein, x_harn.js)
- 104: 462.1 h -> 410.5 h nach 8 s -> 404.3 h nach 32 s. 101: 427.6 -> 426.7 h nach 32 s, die zweite Linie steht bei 430.0 h und kommt noch zu langsam voran.
- Probe x_m1c.js (nur Reihenfolge, ohne medley) und 72 s strive: 101 382.5 h (ohne Umbau 409.1 h), 104 409.8 h.
- Zwei lange Suchen (js64d, 1'500 s CPU): 363.5 h (101) und 381.2 h (104), gespeichert als r219L_101.gz und r219L_104.gz. So sieht der gute Plan aus:
  Leprechaun + Yak schon früh in Thieving, Training mit Raw Manta Ray + Octopus + Pig bis 90, Gems mit Tin Ore + Mole + Octopus + Gem Gloves,
  dann Firemaking mit Mole + Devil, der Ring am Schluss mit Raw Seahorse + Octopus + Pig.

## Als Nächstes
1. 101: warum kommt die Linie so langsam voran (`cleft` direkt aufgerufen ergibt 454 h, in `harness` steht sie bei 446 bis 450 h)? Wahrscheinlich bleibt dort die
   erste Linie (Training am Schluss) stehen, weil `cleft` mehr als 6 % darüber liegt oder die Zeit nicht reicht. "Yew_Logs bis 16 Marks" ohne Devil (18 bis 20 h) ist auch dabei.
2. Preis eines Tablets mit mehreren Rezepten in der Schätzung (heute nur ein Rezept, also zu teuer).
3. Lokale Seeds (t164.sh dist_222 js65c, r30cases 0 100 101 104 5), dann Cloud-Vergleich lg29 mit vielen Seeds gegen js61h.
4. rn12 (Cloud, tag lg23, Befehl 12) lief bei der Pause noch, Teile holen mit mon3.sh, bessere Pläne mit take4.py nach pl67/np67 (108 bessere Pläne liegen in np67.tgz).
5. Drei Hinweise aus dem Vollversionstest: langsame GP-Steps am Anfang (Raw Blowfish, Teak), Crafting 90 mit vielen kleinen Käufen, Thieving Gloves im Marauder-Step (`wasteful` bei gesperrten Tablets).
6. Danach Firsts, Seed-Prüfung, LOOK-Scan, Auslieferung.

## Stand 30.12. 17:40 CET (kko 16:16 CET: etwa 5 Cloud-Sitzungen, Teile 0, 1, 11)

Kette nach js65c: `p63a.py <js> a268` (js66a, die vier Änderungen aus 0.5.30) -> p66a (js67a, `lessen`: Training wird gekürzt, wenn Tablets die XP bringen) -> p66b (js67b, `likewise`, `quarry`) -> p66c (js67c, Cape rückt mit Firemaking nach hinten, `athand`) -> p67a (quickpay auch für GP-Steps mit fester Dauer) -> p67b (`ungloved` nach Namensteilen) -> p67c (Dragonhides samt Leather nebenbei gekauft: T.chained, `byway`) -> p67d (packpays/wasteful fragen nach der wirklich gespielten Variante) -> p67e (gloveless mit 60 s Spielraum) = js68a.
Vorlage pmc136 (Preis einer Hide samt Leather). Bau: `PLANS=pl66 FIRSTS=/tmp/m17/lab/firsts66.json PATCH=/tmp/m17/pmc136.py bash mkdisti.sh <js> <dist>`. dist_227 = js68a.
Pläne: pl68 = pl67 mit rebase.js unter js68a nachgespielt (154 mit Hides umgebaut, Liste hides.txt).

Messwerte: lg29 (js66a gegen 0.5.30, 258 Läufe): h -10.0 %, k -6.8, r -6.8, f -4.9, alle übrigen +-1 %. js67c vier volle Läufe: 411.8 / 373.1 / 419.6 / 374.0 h (101, 102, 104, 5).

p68a (js68b, Versuch): Gloves mit Charges mitten im Step nachkaufen. Pläne haben 107 bis 158 statt 360 bis 450 Genes, werden aber länger: 421 / 478 / 442 / 457 h. p68b senkt die Schwelle von `lengthy`. pmc137 gibt dem Mod `b.pairs`.
