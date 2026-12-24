
# Neue Suche

## Kern für Mod 0.5.13 (9d698599a, 24.12.2026 14:21 CET)

- `P.tidy(plan, sek)`: räumt Mini-Schritte weg (kleine und unnütze Blöcke, gleiche Aktion zweimal kurz hintereinander, zu früh Hergestelltes). Gibt nur einen Plan zurück, dessen `score` nicht schlechter ist. In `race` eingebaut (`P.noTidy = true` schaltet es ab).
- `P.gather(plan, sek)`: Teil davon, fasst die gleiche Aktion mit etwas dazwischen zu einem Schritt zusammen.
- `P.stead(..)`: Ist die Munition eines Kampfes aufgebraucht, geht er mit einer anderen Sorte weiter, die da ist und höchstens doppelt so lange braucht. Keine Schätzwerte mehr in `perform`.
- Kampf-Schätzungen (`sources`) rechnen nur noch Kämpfe aus, die in der Nähe des besten liegen (`NEAR` 0.5).
- `js/lab/` ist eine Fassung zum Ausprobieren mit eigenem Vergleich (`bench.js`). Nicht in den Mod übernehmen.
## Neue Suche für kurze und mittlere Ziele (24.12.2026 nachmittags)

Für alle Ziele, deren gespeicherte Pläne höchstens 300 Blöcke haben (nicht all99, all99m, dungeon). Lange Pläne laufen weiter wie bisher (adopt und Endlosschleife mit front/sift/tooled/lazy).

- `P.launch(sek, versuche, seeds, say)`: gibt den besten Anfang zurück oder null (`P.why`). `seeds` = Liste von Block-Listen (nach `C.from`): gespeicherte Pläne zum Ziel (Level, Item, GP, Upgrade), bei mehreren Zielen zusätzlich die Pläne der einzelnen Ziele. `say(plan)` wird gerufen, sobald ein Plan da ist oder ein besserer; der erste kommt nach etwa 1 s. Empfohlen: `P.launch(6, 400, seeds, say)`.
- `P.strive(plan, sek)`: sucht weiter und gibt den besten Plan zurück. Beliebig oft hintereinander aufrufen (3 bis 4 s je Aufruf); der Zustand der Suche liegt in `P.lines`.
- `P.offer(seeds)`: gibt der Suche weitere fertige Pläne zum Ausprobieren, zum Beispiel nach einem Schritt im laufenden Spiel, wo `launch` nicht läuft.
- Neue Namen in search.js: `launch, strive, offer, resume, brush, relay, stages, rivals, held, branch, mainly, graft, cross, sooner, roads, lines, mix, sway, dear_`. In planner.js: `fallow, same_, paidup`.
- `fresh = false` beim Reparieren eines gespeicherten Plans genügt (0.3 bis 1.5 s) und gibt denselben Plan wie mit neuen Preisen.
- "No plan found": acht Ursachen behoben (Zufallstest mit 1'020 Zielmischungen). Übrig bleiben Ziele, die es im Spiel nicht gibt: Potions I bis III nur, solange ihre Mastery unter 20/50/90 liegt (`P.brew(P.start_, i) >= 0` = nicht mehr herstellbar, sonst höchstens rund 205 Stück für I). Dafür sollte der Mod den Grund anzeigen.

## Lange Ziele und laufende Pläne (24.12.2026 abends, für Mod 0.5.14)

- `P.refit(genes, sek, say)`: macht einen gespeicherten langen Plan für den Spielstand passend. Der erste Versuch läuft mit den Preisen vom Anfang (`P.firstly()`), dann wird der Anfang (Ruten, frühe Plätze) für sich gesucht (`P.outset`), danach folgen weitere Versuche mit nahen Preisen und anderen Beute-Grenzen. `say` hört vom ersten Plan, bevor die Platzkäufe darin verkleinert werden (`P.hail`); bei "+ Masteries 99" mit Overflow (3'100 Schritte) kommt die erste Antwort so nach rund 45 bis 70 s statt 120 s.
- `P.grind(plan, sek, mehr)`: sucht in kleinen Stücken weiter und gibt nie einen Plan zurück, der länger ist als der beste (Plandauer + `P.regain`).
- Ein LAUFENDER Plan (`genes`, `was`) bekommt im Worker nur eine Reparatur mit `temp` 16 und wird sofort gemeldet. Ist er mehr als 0.05 % + 10 min länger als erwartet, folgt danach eine zweite mit nahen Preisen.
- `P.each`: so viele Sekunden Plan darf ein früherer Bankplatz höchstens kosten (900).
- `P.excess(plan, sek)`: kürzt, was der Plan herstellt oder verdient und nie braucht (`P.idle` findet es). Erst alles zusammen, dann einzeln, das Grösste zuerst, den Rest in Gruppen. Läuft in `grind`, `strive` und im Worker gleich nach der ersten Antwort eines laufenden Plans; `js/excess.js` macht es für gespeicherte Pläne. Wirkung: "Alle Skills + Masteries 99" mitten im Spiel 5'816 -> 5'737 h, Terran God Platebody 312 -> 281 h. `P.spilt(plan)` sagt, wie viele Sekunden das sind: Ab 0.2 % der Plandauer streichen `strive` und `grind` es sofort, noch vor allen anderen Arbeiten.
- `P.knit(plan, sek)`: macht aus gleichen Aktionen hintereinander einen Schritt, wo der Plan dadurch nicht länger wird (zuerst die ersten 150 Blöcke, dann der Rest). Im Mod fasst `show` ausserdem Schritte mit gleicher Aktion und gleicher Ausrüstung für die Anzeige zusammen (`alike`); `g0` und `g1` umfassen dann mehrere Einträge aus `genes`.
- Materialmengen für Pool-Schritte (`["pool", Skill, 0]`): gezählt wird nur, was der Pool wirklich bezahlen kann (`P.payable`), nicht alles, was an Mastery noch offen ist. Vorher holte ein Plan 100'000 Magic Logs für 7'000 gebrauchte (71 h).
- Mehrere Erze abwechselnd (`core.shares`): Der gemessene Anteil je Kombination liegt in `T.reg.turns`, also für alle Suchen desselben Workers, nicht mehr nur für eine.
- Fehlen Marks für ein Tablet-Paar (`P.spurn`): Lohnt sich das Suchen nicht, bekommt der Block das Paar nicht. Verglichen wird mit der Zeit, der XP und dem Wert aller Gegenstände, die das Paar bringt (bei Mole + Pig vor allem Kohle).

## Was ein Plan stillschweigend voraussetzt (`lucky`, `secure`)

Manche Ausrüstung kommt nebenbei und nur knapp: die War Axe mit 1.07 Stück im Mittel aus Kämpfen, die nach einer festen Zeit enden, oder Defence 60 für die Dragon-Rüstung mit 0.9 % Reserve. Verlangt wird sie von keinem Schritt, getragen aber über 100 Stunden. Fehlte in einem laufenden Spiel ein Prozent, kam sie nie, und der Rest des Plans wurde ohne jede Meldung 15 bis 30 h länger.

- Schritte nach Zeit (`["sec", ..]`, rund ein Drittel der Stunden langer Pläne) begannen bei jeder Neuplanung mitten im Schritt von vorn. `fixed` in der Worker-Vorlage gibt solchen Schritten der nächsten 48 h ein festes Ziel: die XP, Mastery, Stückzahl oder GP, die am Ende des Schritts da sind. Die Plandauer bleibt gleich.
- `P.lucky(plan)`: findet solche Stücke und Levels. Bedingungen: mindestens eine Stunde getragen, nur knapp da (unter 3 Stück, unter 110 % der XP), und ein Stück kostet höchstens 5 % der Zeit, in der es getragen wird (Levels: 5 % der XP höchstens 1 %).
- `P.secure(plan)`: setzt hinter den Block, der das Stück bringt, denselben Block mit dem Ziel "bis es da ist" (`["do", .., ["have", "melvorF:War_Axe", 1], ..]`). Er dauert 0 s, solange das Stück da ist, und erscheint nicht in `blocks`.
- `clean` und `strip` setzen diese Blöcke selbst. `js/secure.js <Kopie der Pläne>` trägt sie in gespeicherte Pläne ein; die Dauer bleibt gleich.
- Kauf-Schritte melden in `needs`, was dafür in der Bank liegen muss, ohne verbraucht zu werden (Clue Chasers Insignia).

## Prüfstand für laufende Pläne (js/lab/tools)

- `roll.sh`: spielt einen Plan einige Stunden, plant im echten Worker neu, spielt weiter. Mit `mid16.js` und `LUCK=<Zahl>` fallen Drops und Marks zufällig statt im Mittel. Mit `mid17.js` und `PART=1` wird mitten in einem Schritt neu geplant, wie es das Spiel alle 10 min tut.
- `idle1.js`: was ein Plan herstellt und nie braucht, Block für Block mit der Zeit dafür. `cmp2.js`: derselbe Plan mit zwei Fassungen des Kerns. `diffat.js` und `diffit.js`: welche Bestände an einem Block bzw. entlang des Plans abweichen.
- Springt das Ende: `exact.js` (Rest gegen ganzen Plan, Block für Block), `agg.py` (Zeit je Aktion in zwei Plänen), `itm3.js` und `xps.js` (Stückzahl und XP entlang eines Plans), `kindsm.js` (welche Sorten am vollsten Punkt einen Platz brauchen).
