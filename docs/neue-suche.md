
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

- Schritte nach Zeit (`["sec", ..]`, rund ein Drittel der Stunden langer Pläne) begannen bei jeder Neuplanung mitten im Schritt von vorn. Jetzt steht hinter jedem Schritt der nächsten 48 h, wie viel XP der Skill vorher und nachher hat und wie lange er dauert (`noted`, Stelle 8 im Array). Kommt der Rest des Plans zurück, kürzt der Worker den laufenden Schritt und die alte Restdauer damit selbst (`going`). In der Anzeige haben diese Schritte ein festes Ziel (`fixed`): XP, Mastery, Stückzahl oder GP am Ende des Schritts. Feste Ziele auch in `genes` waren der erste Versuch: Bei einem Schritt, der seinen Vorrat genau aufbraucht, fehlte dann ein Millionstel Stück, und die Reparatur kostete bis zu 68 min (8 von 28 Abschnitten von "Alle Skills 99", Werkzeug `fixed2.js`).
- `P.lucky(plan)`: findet solche Stücke und Levels. Bedingungen: mindestens eine Stunde getragen, nur knapp da (unter 3 Stück, unter 110 % der XP), und ein Stück kostet höchstens 5 % der Zeit, in der es getragen wird (Levels: 5 % der XP höchstens 1 %).
- `P.secure(plan)`: setzt hinter den Block, der das Stück bringt, denselben Block mit dem Ziel "bis es da ist" (`["do", .., ["have", "melvorF:War_Axe", 1], ..]`). Er dauert 0 s, solange das Stück da ist, und erscheint nicht in `blocks`.
- `clean` und `strip` setzen diese Blöcke selbst. `js/secure.js <Kopie der Pläne>` trägt sie in gespeicherte Pläne ein; die Dauer bleibt gleich.
- Kauf-Schritte melden in `needs`, was dafür in der Bank liegen muss, ohne verbraucht zu werden (Clue Chasers Insignia).

## Kleinkram verkaufen und neu sammeln statt Plätze kaufen (`shed`, Gen `anew`)

- Anlass: Ab dem 118. gekauften Platz kostet jeder 5 Mio GP (0.96 h), und jeder Kauf nimmt 10 Plätze Polster dazu. Eine einzige zusätzliche Sorte in der Bank kostet darum spät im Spiel bis zu 11 Plätze, 5 bis 12 h. Darum sprang das Ende von "Alle Skills 99" bei Neuplanungen. Plätze machen 83 h der 1'618 h von "Alle Skills 99" aus und 247 h der 6'328 h mit Masteries.
- Regel (Entscheid kko 23.12. 23:58 CET): Verkauft werden darf, was in höchstens 30 min wieder gesammelt ist und nur daliegt, bis ein viel späterer Block es braucht. Ausgenommen sind Stardust, Golden Stardust, Raw Poison Fish, Ausrüstung mit Bonus, seltene Funde und alter Bestand (`P.firms()`, `P.prize`, `P.small`).
- Gen `["anew", item]`: steht direkt vor dem Block, der das Item wieder sammelt oder braucht. Dort ist der Bestand 0, und seit der letzten Verwendung braucht die Sorte keinen Platz. Vor diesem Gen sammelt keine Reparatur für später vor. Pläne ohne dieses Gen laufen unverändert. Pläne MIT dem Gen kann nur ein Kern ab dieser Fassung lesen, darum stehen in runs/plans keine.
- `P.carried(plan)`: Sorten, die nur daliegen, mit der Zeit für das Neusammeln. `P.offload`: die Fenster (von Block bis Block), in denen sich genug davon zusammenlegen lässt, um einen ganzen Kauf zu sparen. `P.unship`: verkauft die Sorten eines Fensters, repariert, zählt nach, welche Sorten jetzt noch zu viel sind (bis 6 Runden, mit Reserve, denn EINE Sorte zu viel kostet den ganzen Kauf), und passt dann Platzkäufe und Geldblöcke an. Übernommen wird nur, was am Ende kürzer ist.
- `P.minted`/`P.rebuy`: Das Geld für späte Plätze entsteht oft Hunderte Stunden vorher in EINEM Block. `rebuy` rechnet den Kontostand vor jedem Block nach und kürzt oder verschiebt die Geldblöcke, wo immer sie stehen: erst die letzten, dann die langsamsten, dann noch einmal, falls ein Nebenprodukt des gekürzten Blocks jetzt teuer gesammelt werden müsste.
- Gemessen, "Alle Skills 99", 16 Tage gespielt mit Zufall, jeden Tag neu geplant: Ende nach 1'628 h statt 1'650 h (Start 1'615 h, der Rest ist Pech mit seltenen Funden wie dem Ancient Ring of Skills). Ab Stunde 879 jede Stunde neu geplant: 714.5 h statt 734 bis 747 h.
- Für "+ Masteries 99" bringt es noch nichts: Die Schätzung verspricht 17 bis 24 h, aber das frühere Kürzen der Geldblöcke verschiebt Käufe und Nebenprodukte (z. B. 1'613 Snape Grass zu je 54 s), und das frisst den Gewinn.
- Im Mod: `blocks[].anew` nennt die Items, die ab diesem Schritt neu gesammelt werden. Liegt eines noch da, ist der Sammelschritt sofort fertig.

## Kleine Schritte am Anfang, die erst viel später gebraucht werden (`litter`, `defer`, 25.12.2026 nachts)

- Anlass (kko 23.12. 21:08 CET: "macht zu viele kleinere Sachen, die die Bank am Anfang schnell füllen"): Die gespeicherten Pläne sind für einen neuen Charakter gerechnet. Der fängt am ersten Tag Shrimps, Sardinen und Heringe, weil sie dort XP bringen. Für einen laufenden Spielstand mit Fishing 73 bleiben davon nur die Stückzahlen übrig: 6 min Raw Shrimp, die der Plan erst nach 196 h braucht, 6 min Raw Sardine für Stunde 896.
- `P.litter(plan)` zählt solche Schritte: in den ersten 48 h, kürzer als 30 min, sammeln nur ein Item, das erst über 2 h später gebraucht wird. Im Mod (`T.step` gesetzt) kostet jeder in `score` so viel wie zehn Aktionswechsel (5 min).
- `P.defer(plan, sek)` verschiebt sie alle auf einmal vor ihre erste Verwendung (vom letzten zum ersten, damit Erz mit seinem Barren mitwandert); sammelt dort schon ein Schritt dasselbe, fallen sie weg. Eine Reparatur, 2 bis 10 s; klappt es nicht oder kostet es Zeit, in Hälften. Läuft am Ende von `refit` und als erste Arbeit in `grind`.
- Gemessen mit dem nachgebauten Spielstand: "Alle Skills 99" 12 Schritte weniger am ersten Tag (+20 min auf 1'615 h), "+ Masteries 99" 9 Schritte weniger (+17 min auf 6'359 h).

## Was beim Schneiden eines laufenden Plans verloren geht (`ord`, `t0`, 25.12.2026 nachts)

- Der Mod schickt beim Neuplanen nur `genes` ab dem laufenden Schritt und den Spielstand. Alles, was der Plan vorher gesetzt hat und nicht im Spielstand steht, ist weg.
- Pool-Reihenfolge: Welche Mastery der Pool zuerst bezahlt, setzt das Gen `ord`. Es stand oft weit vor dem Schnitt. Der Rest bezahlte darum andere Masteries, und "+ Masteries 99" sprang an einer Stelle um 31 h. Jetzt trägt jeder 'do'-Eintrag der nächsten 48 h und danach der erste jedes Skills an Stelle 9 die gültige Reihenfolge `[Skill, [Mastery, bis], ..]` (`sorted` in der Worker-Vorlage), und beim Empfang wird daraus wieder `ord` (`ranked`).
- Zeitschritte: `perform` rechnet mit Schritten von `max(900 s, 2 % der Planzeit)`. Der Rest begann bei 0 mit feineren Schritten, am Ende fehlten irgendwo einige Stück, und die Reparatur verschob Käufe. Jetzt gilt `P.t0` = Zeit seit Planbeginn, der Worker meldet sie als `begun`, und sie steht als fünfter Wert an Stelle 8.
- Prüfung: `node js/lab/tools/cuts.js <js> <Plan .json> <Zustand .json> <Ziel> <Punkte>` schneidet einen Plan an vielen Stellen und vergleicht, ob der Rest gleich läuft. "Alle Skills 99": 15 von 16 auf die Sekunde gleich (vorher 2 von 16). Bei "+ Masteries 99" scheitern Schnitte nur noch an überflüssigen Platzkäufen, die die Reparatur dann weglässt. Nach jeder neuen Gen-Art laufen lassen.
- Gemessen, "+ Masteries 99" mit Overflow, alle 40 h neu geplant, mit Zufall: nach 280 h Ende bei 5'962 h (Start 6'004 h), vorher 6'004 bis 6'009 h.
- Zehnmal feinere Zeitschritte ändern "Alle Skills 99" um +0.6 h und "+ Masteries 99" um -4.2 h (0.07 %). Die groben Schritte sind also genau genug.
- Offen: Ganze Pläne halten für einfache Rüstung ohne Bonus (Leather, Green Wizard, Adamant) für immer Plätze frei, bis zu 17 Sorten. Der Rest eines laufenden Plans tut das nicht mehr. Eine andere Regel in `room` bringt "Alle Skills 99" nichts (1'616.4 statt 1'615.9 h) und braucht bei "+ Masteries 99" eine neue lange Suche (die blosse Reparatur endet bei 6'638 statt 6'328 h).

## Prüfstand für laufende Pläne (js/lab/tools)

- `roll.sh`: spielt einen Plan einige Stunden, plant im echten Worker neu, spielt weiter. Mit `mid16.js` und `LUCK=<Zahl>` fallen Drops und Marks zufällig statt im Mittel. Mit `mid17.js` und `PART=1` wird mitten in einem Schritt neu geplant, wie es das Spiel alle 10 min tut. Was ein Schritt ausdrücklich gesucht hat, ist danach sicher da, nur Nebenbei-Funde würfelt das Programm.
- `idle1.js`: was ein Plan herstellt und nie braucht, Block für Block mit der Zeit dafür. `cmp2.js`: derselbe Plan mit zwei Fassungen des Kerns. `diffat.js` und `diffit.js`: welche Bestände an einem Block bzw. entlang des Plans abweichen.
- Springt das Ende: `exact.js` (Rest gegen ganzen Plan, Block für Block), `agg.py` (Zeit je Aktion in zwei Plänen), `itm3.js` und `xps.js` (Stückzahl und XP entlang eines Plans), `kindsm.js` (welche Sorten am vollsten Punkt einen Platz brauchen).
