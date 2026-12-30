# Stand 30.12.2026, 23:16 CET (zuerst lesen, darunter ältere Notizen)
- 0.5.31 ist ausgeliefert: Kern js69i = release-0.5.31, Commit 42c18119db; Mod-Stand 501ab135c6 auf claude/project-thread-vate4l. Der nächste Kern setzt auf dem Mod-Stand auf (Mod-Thread, 21:17 CET).
- Kette: js69i + p70a, p70b, p70c + p71a bis p71e + p72a, p72b + p73a, p73b, p73c (js73h) + p74a (js74a) + p74b (js74b) + p74c (js74c, dist_264) + p74d mit BOLD=1 SIDE=0 (js74e, dist_269) + p74f (js74j, dist_274) + p74h (js74l, dist_276) + p74i (js74m, dist_277) + p74j (js74n, dist_278, noch in Prüfung).
  p74e = Vorstufe von p74f, p74g = Vorstufe von p74h (fehlerhaft: `wage` gab es schon), beide nicht verwenden. Bauen immer nacheinander, nie zwei zugleich (gemeinsamer Zwischenordner): `A268=a268k PLANS=pl70 FIRSTS=/tmp/m17/lab/firsts70.json bash mkk.sh <von> <patch.py,..> <nach> <dist> [pmc139.py]`.
- Was drin ist, was geprüft ist und nicht lohnt: doc_0532.md.
- Cloud: Tag lg30 = lg37.q (206 Läufe: js74j = mak, js74l = gem, gleiche Fälle wie lg36 = avo, js74a; seit 23:10 CET). Auswertung: `BASE=avo python3 lgsum.py "/tmp/lg30,/tmp/lg29" -v`. Danach die übrigen gespeicherten Pläne mit dem neuen Kern (`FIRST=ev/blindlist71.txt python3 mkrn16.py <js> pl71 rn16 73,74 60 60`).
- Lokal: s2runc.sh (Dateiname mit Falldatei, s2runb.sh überschrieb gleiche Nummern verschiedener Falldateien), q2.sh bis q4.sh = Warteschlangen.
- Pläne pl71/np71 = pl70/np70 + bessere Hauptziele aus rn15.
- Freie Namen: p75a.py, js75a, dist_279, pmc140, lg38, Tag lg31, pl72, bk35.sh.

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

## Stand 30.12. 19:05 CET: js69f + pmc139 = Kandidat für die nächste Version

- lg30 (js68a gegen 0.5.30, 129 Läufe): h -12.6 % (464.6 -> 404.4 h), k -12.2, r -10.2, f -5.2, alle übrigen Ziele gleich (w0 +1.9 %, w4 +2.4 % mit nur drei Seeds).
- p68a/p68b (Gloves mitten im Step) endgültig verworfen: 30 bis 60 h länger.
- pmc138/pmc139: bei Plänen über 100 h sucht der Worker in Stücken von 8 statt 4 s, sonst kommt `harness` nie ans Ende (250 s: 370.7 / 365.8 / 436.5 / 352.4 h mit Seeds 101, 102, 104, 5).
- p69a (`seize`): was hilft und ein Level braucht, das der Plan nebenbei erreicht, kommt sofort dann, auch mitten in einem Step. Bringt rund 0.1 %, wird noch nirgends aufgerufen.
- p69b (`aloft`): Summoning Skillcape (Level 99) stand vor dem Firemaking, das Training musste darum ganz nach vorne (436.5 h). Käufe, die mehr verlangen, als dann da ist, kommen ans Ende: 389 h nach 48 s.
- p69c: 42 h Bob the Farmer ohne eigene Leprechaun Tablets. Drei Ursachen: (1) 13 h Raw Manta Ray galten als GP-Step, deren GP nie gebraucht wurden (`serves` gibt ihnen jetzt das Ziel Summoning), (2) der Umbau
  braucht 3 bis 6 s: Reparatur 376.9, `excess` 370.1, `vend` 362.1 h (`amends`), (3) Pläne mit unter einem Zehntel Training bekamen nur Aufrufe von 1.2 s, die in der Reihenfolge der Steps hängen blieben
  (`direct`: erster Blick nur auf die Tablets, bei grossem Gewinn `wish_` und ein Aufruf von 8 s). r231_102: 365.8 -> 355.4 und 356.6 h in 56 s, ohne p69c 362.4 und 364.7 h.
- Spielcode geprüft: Tablets haben keine Anforderung zum Anziehen (equipRequirements leer), nur zum Herstellen. Vorhandene Leprechaun Tablets darf der Plan also schon vor Summoning 45 benutzen.
- Bau: `bash mk.sh <js alt> <patches> <js neu> <dist neu>`. dist_237 = js69f + pmc139 (js68a -> p69a -> p69b -> p69c).
- Cloud: lg31 (Tag lg25, 48 Teile, flags_lg31.json) seit 19:00 CET: Label ups = js69f, own = 0.5.30, Buchstabe l = kkos 28 Ziele mit 250 s. Danach zurück auf flags_rn14b.json (Tag lg24, rn14_2 bis rn14_13 rechnen dann mit js69f).

Ideen danach: Pig Tablets aus den Seahorses, die der Ring-Step nebenbei fängt und brät (25'000 bis 32'000 bleiben liegen), den Ring-Step dafür in zwei Teile teilen; `seize` in `strive` einhängen.

## Stand 30.12. 19:55 CET: js69i + pmc139 + Tasks-Änderung = Kandidat für die nächste Version

- lg31 (js69f gegen 0.5.30, 156 Läufe, kein Absturz): h 464.6 -> 391.0 h (12 von 12 besser), l (250 s) 428.7 -> 372.8 h, r -14.0 %, k -10.9 %, f -8.6 %, w0 +1.3 % (Streuung), übrige 26 Fälle -0.5 %.
- det_check js69f: 2'053 Pläne spielen gleich, 0 nicht.
- Township Tasks: `chores` (worker_task.py) nahm in langen Plänen 27 % der Zeit und versuchte klare Gewinne erst am Ende. a268k/worker_task.py: `duties` gibt nach dem ersten Blick 10 % (3 %, solange viel Summoning absichtlich trainiert wird), Gewinne über 1 % des Plans sofort. Vergleich tk1 (Cloud, 36 Läufe, Tag tk1).
- p69d: `skins`: Leather in der Bank geht zuerst weg, wenn Hides nebenbei gekauft werden (`skinned`, auch bei Upgrades und Käufen). rebase3.js stellt alte Pläne exakt um (GP-Ziele steigen um das, was die Hides im Lager gekostet haben). 217 Pläne, danach 2'298 von 2'298 gleich gespielt. pl70 = pl69 + rc1 + rc2 (pl69 = pl68 + 76 bessere aus rn14_1).
- p69e: `grind` bleibt bei der Arbeit, die am meisten bringt, auch wenn etwas Erzwungenes (excess, defer, outset) dazwischenkommt. w0: 254 und 259 statt 262 und 263 h.
- Bau: js69f -> p69d -> js69h (dist_240) -> p69e -> js69i (dist_241). dist_242 = js69i + pmc139 + a268k + pl70 + firsts70 (mit mkdistk.sh, A268=a268k).
- Cloud danach: lg32.q (letzte Probe, 78 Läufe, Label rel), rn15.q (Hauptziele, drei Seeds, 36 Läufe), dann rn14_1 fertig (Tag lg24) und rn14_2 bis 13 mit js69i und pl70.
