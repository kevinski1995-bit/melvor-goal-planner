# Stand 31.12.2026, 12:35 CET: Kandidat für 0.5.34 = js84j + pmc178 (dist_423 mit pmc177), zuerst lesen
- Kette ab js84c: p83y (js84d, dist_417: `quaff`, Potions der Bank gleich in den Plan, pmc176 = zweiter gespeicherter Plan gleich nach dem ersten) -> p83z (js84e, dist_418, pmc177: Speicher, `openings`, kleinere Zwischenspeicher, Merker halten nur Genes) -> p84a (js84f, dist_419: Denkfehler 39, `learns`/`inbulk`, zweite Zutat für die ganze Menge) -> p84c (js84i, dist_422: `airing`, 70 MB zweimal je Sekunde, nur im Browser) -> p84d (js84j, dist_423: `sow` nur zuerst, wenn der Plan über 2 % Herbs holt).
  VERWORFEN: p84b (js84g dist_420, js84h dist_421: `scaled` mit Lernen für jede Wahl, 1.6 % länger). pmc178 = pmc177 + `mixes` darf die Genes als Text enthalten (weniger Speicher).
- Listen: 50 cmp50 (415 gegen 407, gleich lang, erster Plan doppelt so schnell), 51 cmp51 (was jede Arbeit bringt), 52 cmp52 (hard7, 100 s), 53 cmp53 (`quaff`, -1.1 % nach 30 s), 54 cmp54 (hard7, 600 s), 55 cmp55 (418/419/420: p84a -1.0 %, p84b +1.6 %), 56 cmp56 (pairs.json: Summoning 99 allein und mit einem zweiten Skill, Herblore 99 mit einem zweiten, 840 s, 4 Startzahlen), 57 cmp57 (kk1.json: die 28 Ziele und ein Skill auf 99). Holen: `python3 mxtake.py /tmp/lg33 56 /tmp/hp12/hp` (h<Fall>_<Startzahl>).
- spread.py <ordner> <ab dist> [%]: wie weit 100 s Suche hinter dem besten bekannten Plan liegen: 124 Fälle, im Mittel 2.0 %, 16 über 5 %, fast alle mit Herblore oder Summoning 99 (hard7.json: 7 bis 20 %).
- Gespeicherte Pläne: durch p83q (Denkfehler 38) fragt nach einem Slot-Kauf ein anderer Block zuerst, einige Pläne spielen ohne Reparatur nicht mehr ("bank"). refit34.js passt sie an (Dauer -0.1 bis +0.9 %) -> pl74/np74.
- Speicher messen: cmem.js (echtes Chromium, MATES=2 für zwei Suchen), snapat.py + snapsum2.js, gctest3.py; Zahlen in doc_0534.md. Für den Mod: `each` in setup.mjs kann auf 1.0e9 auch für lange Pläne.
- Herblore 99 + Summoning 99 von Hand geprüft (x_steps_of.js, x_leave.js, x_swl.js): liegen gebliebene Herbs, Octopus/Salamander zu Leprechaun beim Merchant (keine XP, weil sie dort nichts tun) und Devil ohne Firemaking bringen nichts. Im `grind` bringt dort fast nur `tabs` etwas.
- Ausliefern: `PLANS=/tmp/m17/np74 bash rel34.sh js84j pmc178.py firsts74.json "<weitere patches>"` (zuerst DRY=1), Text in doc_0534.md.

# Stand 31.12.2026, 11:15 CET (älter): 0.5.33 = js83s + pmc168 (release-0.5.33, 94ab11f923, beim Mod-Thread), die nächste Version 0.5.34 im Bau
- Kette ab js83s: p83p (js83t, dist_400: Plots ab Farming 65/75/85 im Zeitplan `risen`) -> p83q (js83u, dist_401: Denkfehler 38, doppeltes Equipment belegt keinen Platz) -> p83r (js83v, dist_402: ein Merchant-Step "bis N Herbs" erntet, was währenddessen reif wird, `ripe`) -> p83s (js83x, dist_407: `till`/`stolen`, Brauen am Schluss gleich nach dem ersten Entwurf) -> p83t (js83y: `trial`, Gear mit einem Achtel der Schläge wählen) -> p83u (js83z: `hint`, `brief`) -> p83w (js84b) -> p83x (js84c, dist_415 = Kandidat).
  Nicht verwenden: js83w, js84a (p83v: Gear der letzten Runde von Impending Darkness für alle Runden, 6.1 statt 2.3 h).
- Vorlage ab pmc168: pmc169 (Regel B: Ziele, die in der Mischung fehlen, zuerst mit eigenem Plan) -> pmc171 (`beside`, `shared` für mehrere Threads, `join` zwischen den Versuchen) -> pmc173 (Fehler: GoalSearch.repair machte aus der Preisliste `fresh` ein blosses true, darum 35 statt 7 Preislisten für Alle Skills 99) -> pmc175 (der Plan aus einer Mischung mit über 450 Genes wird sofort als `rough` gezeigt, erst danach slimmer, upfront, groom). pmc167 (Regel A), pmc170, pmc172, pmc174 nicht verwenden.
- Listen: 44 fin87 (355 Zufallsspiele js83s, sauber), 45 gap88 (keine Lücke), 46 cmp45 (Regel A, verworfen), 47 cmp46 (Regel B, -4.5 %), 48 cmp47 (js83u gegen js83s, 46 Fälle, -0.3 %, kein Schaden), 49 cmp49 (js83x+pmc171 gegen js83u+pmc168: 176 Läufe, nach 30 s -11.6 %, Ende -5.5 %, 45 besser, 14 schlechter), 50 cmp50 (js84c+pmc175 gegen js83x+pmc171, breit). Auswerten: cmp4x.py, finsum.py.
- Erster Plan (few 3 = 5x Impending Darkness + 5x Stronghold): 89 -> 33 s; Alle Skills 99 (allfarm 3): 40 -> 14 s (rough) und 28 s. Messen: logic_cnt5.js (CNTM=<Methoden> zählt Aufrufe und Zeit bis zum Ende jeder Reparatur, CNTW=1 Preislisten, CNTR=1 das Event, CNTF=<n> einzelne Kämpfe, CNT=1 `brawl` nach Monster), callees.js <cpuprofile> <Methode> [von bis] (was eine Methode aufruft), proftop.js.
- mates.js: der Worker mit Helfern wie im Mod (MATES=3).

# Stand 31.12.2026, 9:50 CET (zuerst lesen, darunter ältere Notizen)
- Ausgeliefert: 0.5.31 (Kern js69i = release-0.5.31, 42c18119db), 0.5.32 vom Mod-Thread mit demselben Kern (d34ee9ea92). Vorschau des neuen Kerns: release-0.5.33-pre (9bbe011053 = js79b). Der endgültige Kern setzt auf dem neuesten Stand von origin/claude/project-thread-vate4l auf (vorher `git fetch` in /home/user/gpn).
- Kette: js69i -> p70a/b/c -> p71a-e -> p72a, p72b -> p73a-c -> p74a, b, c, d (BOLD=1 SIDE=0), f, h, l (js74p) -> p75a + pmc140 -> p75b, c, d + p76a (js76a) -> p77a (js77a) -> p78t (js78t) -> p78a-e (js78l) -> p78f, p78g (js78n) -> p79a, p79b (js79b, dist_308) -> p79e (js79l, dist_319, pmc142) -> p82a (js82a, dist_332) -> p83e (js83e, dist_355; ganzer Patch auf js82a) -> p83f (js83f, dist_357, pmc148) -> p83g (js83g, dist_358) -> p83h (js83h, dist_359 bis 361) -> p83i (js83i, dist_362: Denkfehler 33, Seeds zählen erst ab dem Moment, in dem sie da sind) -> p83j (js83j, dist_363 mit, dist_364 ohne `mixes`: `sow` und `herbmix` rechnen mit der Zeit, bis Seeds da sind) -> p83k (js83k, dist_365, dist_367: `reap` pflanzt Plot für Plot mit den Seeds in der Hand, gegen reaptest.js geprüft) -> p83l (js83m, dist_369: Denkfehler 34, Herbs, die ohnehin bereitliegen, kosten fast nichts, `hurried`/`air_`) -> p83n (js83r, dist_376 bis 378: Denkfehler 35, `seeded`: Steps, deren Seeds alles Spätere tragen, enden mit den Seeds) -> p83o (js83s, dist_379: Denkfehler 36, Herbs sind unverkäuflich, solange das Ziel Herblore braucht).
  Nicht verwenden: p79c/p79d (Bob nach Summoning 90 als Zug, schlechter), js79c-k, js80a-i, js81a-c, js83a-d, pmc147 (zuerst der gespeicherte Plan: bringt nichts), dist_310-318, 320-331, 333, 336-354, 356, 366, 368, 370, 372 bis 375, js83n, js83o, js83p, js83q (Zwischenstände von p83n), js83l (Name `tight` doppelt vergeben).
- p83e = Denkfehler 28 (`sow` wurde wegen der ersten Bank Slots verworfen) und 29 (`honest`), kleine Ziele zuerst mit dem ursprünglichen Schluss. p83f, p83g = Denkfehler 30 bis 32 (Plots in laufenden Plänen), siehe doc_0533.md.
- Vorlage jetzt pmc166 (= pmc151 + `named`/`suit`/`mixture` neu, gebaut mit `python3 mk166.py 0.3 pmc166.py`): ein Ziel "alle Skills" zählt vor allen anderen; ohne Plan für das Level beginnt die Suche beim nächsttieferen und nächsthöheren, das Training wird auf das gewünschte Level angepasst; was ein fertiger Plan nicht hat, kommt mit eigenen fertigen Plänen daneben (`whole`, ab 0.3 seiner Dauer), lange Einzelziele (über 250 Steps) zuletzt. Was der Worker für eine Zielliste nimmt, zeigt t_mix.js. Gleich gute Pläne stehen nach Nähe geordnet (`far`), höchstens vier. `farm: 1` = zuerst für Spieler mit Plots; andere nehmen solche Pläne, wenn es keine anderen gibt und kein Herblore-Ziel darin steht. pmc153 bis pmc165 sind Zwischenstände (dist_380 bis dist_394). `mixes` haben jetzt `secs` (mkmix2.py, pickmix3.py). pmc151 (= pmc150 + der fertige Plan für mehrere Ziele auch, wenn der laufende Plan nicht mehr passt). pmc152 (Plan für ein anderes Level desselben Skills als Start) nicht verwendet: Herblore 95 303 -> 260 h, 90 201 -> 195 h, aber 85 121 -> 139 h; dafür eigene Pläne (hb.q). pmc150 (= pmc148 + pmc149: ein einzelnes Ziel mit Plots darf einen fertigen Plan haben + pmc150: wer Plots hat, beginnt nur mit Plänen, die mit Plots gerechnet sind).
- Denkfehler 33 steckt in ALLEN Plänen mit Plots aus mx2, mx5, mx6, mx6b und mx7b (dort geerntet, bevor die Seeds da waren). Neu gerechnet mit mx8 (mkmx8.py, Cloud-Befehl 33, js83j), danach eine zweite Runde ab den besten: mx9 (Befehl 34, js83k) und dieselbe Liste mit js83m (mx9m, Befehl 35), Liste mkmx9.py, holen und je Fall den besten zeigen mit `python3 best.py /tmp/lg33 <Befehl> <Ordner>`, vergleichen mit cmpmx.py.
- Fertige Pläne für mehrere Ziele: pickmix.py `<ziel.json> <ordner..>` macht daraus `mixes` (r4 = lab/firsts70v.json, r5 = endgültig, in lab/firsts73m.json). Pläne für `mixes` nie nach js/plans.
- PRÜFPROGRAMM, WICHTIG (31.12. 8:25 CET, mkfarmed.py): `farmed` in logic.js, logic_pb.js, logic_runs.js, logic_tail.js, logic_mix.js gab nach einem Schnitt die Plots falsch weiter (gerader Anteil je Zeile, die Herbs vom Start samt Seeds und Mastery fehlten). Jetzt jede Ernte einzeln (`pl_`, in `reap` eingehängt). Alle "länger nach einem Step" mit Plots aus fin83 bis fin85m sind darum zu schlecht.
- Zuerst so suchen, wenn ein Plan nach einem Step länger wird: SAVEALL=<prefix> in logic.js, unflat.py, playx12.js (alle Schnitte ohne Zufall, FIXP=60 TOP=80), playx22.js (was ist im Zustand verschieden, K= J=), playx21.js (Bestand eines Items über den Plan), playx20.js (Plots vor und nach dem Schnitt), playx25.js (was jede Reparatur einsetzt), playx24.js (Essen beim Thieving).
- Listen seit 8:30 CET: hop86.q (37, js83m gegen js83r, 68 Fälle weitergespielt, auswerten mit hopsum.py), cmp86.q (38, js83r gegen js83s), fin86.q (39, Zufallsspiele), mx10.q (40, Startpläne mit js83s), near.q (41, dist_385: Alle Skills 99 mit und ohne Masteries, 90, 80 zusammen mit den 28 Zielen, dazu 95, 85, 75; Fälle in ev/near2.json), hb.q (42, Herblore 85/90/95, Alle Skills 50/60 mit Plots, mehr Startzahlen für die 28 Ziele), dark2.q (43, dist_390: Impending Darkness 1x und 5x mit Plots, allein und mit den 28 Zielen; 28 Ziele mit Herblore 99, Alle Skills 70, 80, 90; Fälle in ev/dark3.json).
- fin86 (352 Zufallsspiele, 689 neue Pläne, js83s): kein Absturz, kein Plan fehlt ausser für zwei unmögliche Ziele. 9 Mal länger nach einem Step (5 nach anderem Tun, 4 durch Pech). Offen: 5x Impending Darkness mit anderem zusammen zeigt den ersten Plan erst nach 54 bis 100 s, 5x Into the Mist nach 31 s.
- `mixes`: r7 = r6 mit `seeded` (seedmix.sh), lab/firsts73r.json. r8 = endgültig (mixs/r8.json, gewählt mit pickmix3.py aus mx10 (js83s), near, hb, dark2; Liste in mixs/r8.json.txt, mit `secs`), lab/firsts73s.json: auch Herblore 85/90/95, Alle Skills 50/60/75/85/95, die 28 Ziele mit Herblore 99 und Alle Skills 70/80/90/99, Impending Darkness 1x und 5x, allein und mit den 28 Zielen. Endgültiger Bau: dist_393 (js83s, pmc166, pl73, firsts73s). Letzte Probe in der Cloud: fin87.q (44).
- restamp.js schreibt die wirklich gespielten Sekunden in gespeicherte Pläne (13 Pläne, höchstens 0.035 %).
- Hinweis aus einem Rechen-Teil: startet eine Umgebung neu, während far.js /tmp/lab.lock hält, bleibt die Sperre 400 s liegen und die anderen geben fast auf. Idee: PID in die Sperre schreiben oder länger warten; nur ändern, wenn keine Liste läuft.
- Neue Werkzeuge: reaptest.js (Ernten gegen eine Simulation Seed für Seed), x_slack.js (Luft der Plots), x_potsum.js (Stunden mit Potion in einer Zeile), x_tonics2.js (`tonics` allein), playx10.js (Tempo), best.py, cmpmx.py, xp4.js (wie xp3.js, RES=1 = Essensreserve des Workers bei Plänen über 300 Steps; ohne das zeigen lange Pläne rund 1.5 % zu viel), drymod.sh (Mod-Worker zur Probe bauen), pickmix.py (die besten Pläne mehrerer Ordner als `mixes`), playx5.js bis playx9.js (laufenden Rest eines Plans mit dem Plan vergleichen), run1.sh (ein Lauf von logic.js im Hintergrund), rowsof.js.
- logic.js zählte bis 6:45 CET eigenen Bestand nach einem Hop als neu beschafft (`gath`, `st.hold` war schon flach): Längen nach Hops von fin83/fin84 sind darum teils zu gross.
- Vorlage: pmc148 (mk143.py, mk144.py, dann von Hand): mehrere fertige Pläne (`mixes`), auch für ein einzelnes Ziel "alle Skills", `farm: 1` nur mit SEMI Auto Farming; der erste Plan wird schon nach der ersten Reparatur gezeigt.
- `mixes`: mixs/three.json (kkos 28 Ziele), mixs/all.json (Alle Skills 70 bis 99 mit Plots, je zwei), mixs/m99.json (mit Masteries). Die mit Plots enthalten noch Denkfehler 30 bis 32: neu gerechnet mit mx6 (mkmx6.py, Cloud-Befehl 29), abholen mit `python3 mxtake.py /tmp/lg33 29 /tmp/mx6c`, dann mkmix.py.
- Bauen: `A268=a268k PLANS=pl70 FIRSTS=/tmp/m17/lab/firsts70r.json bash mkk2.sh <von js> <patch.py> <neues js> <neues dist> pmc148.py`; nur die Vorlage neu: `PATCH=/tmp/m17/pmc148.py bash mkdistk.sh /tmp/m17/<js> /tmp/m17/<dist>` mit denselben Variablen. Nie zwei Builds zugleich.
- Cloud: Tag lg33, 18 Umgebungen, 72 Teile. Befehle: 23 rn17_1, 25 lg48, 26 fin83, 27 lg49 (fertig), 28 rn17_2 (Potion-Zug auf gespeicherte Pläne), 29 mx6, 30 fin84 (Zufallsspiele mit js83g).
- Danach: rn17 mit take4.py nach pl73/np73 (Kopie von pl72/np72), `bash fpipe2.sh <js> pl73 73`, `mixes` dazu, Prüfungen (Replay der geänderten Pläne, det.sh, fin84), rel33.sh.
- Werkzeuge neu: mkdbg.py (Worker erzählt von `sow`), presow.js + x_sow2.js (der Zug allein), potshare2.js (Potions ehrlich gezählt), gst.py (was gild10 brachte), pl2.js (grosse Pläne ohne Steps ausgeben), fstg.py (erster und letzter Plan je Fall), EACH in logic.js, logic_pb.js + playb.js, playx1.js, playx4.js, undumpb.js (Fälle mit Plots untersuchen).
- Was drin ist, was geprüft ist und nicht lohnt: doc_0533.md.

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
