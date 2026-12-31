
# Neue Suche

## Kern für Mod 0.5.14 (8df3fc863, 25.12.2026 3:48 CET)

- Enthält alles, was unten für 0.5.14 beschrieben ist: neue Suche für kurze (`launch`, `strive`) und lange Ziele (`refit`, `grind`), laufende Pläne (`fit`), `shed`, `belate`/`stale`/`abler`, die Korrektur an der Schrittgrenze (`sellTo`) und 2'185 Pläne nach zwei Runden in der Cloud (236'811 -> 221'674 h).
- Geprüft: 318 Hauptpläne spielen gleich und halten die Verkaufsregel, 410 zufällige Ziele ohne Fehler, 14 Starts im echten Worker, Dauertests (16 Tage mit Zufall, 8 Neuplanungen alle 10 min: Ende bleibt bei 1'597.5 h).
- Für den Mod: `worker_launch.py` auf worker.js anwenden (passt zur Fassung 934204dd3), js/firsts.json nach mod/firsts.json kopieren.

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
- Neuer Anfang trotz Pech (`outs.near`, 25.12. 3:35 CET): Wie lang der Rest nach einer Änderung wird, ist bei Plänen mit 2'000 Schritten um 10 bis 25 h Glückssache, und für `outset` reicht die Zeit dort nur für EINE Reparatur. In der Hälfte der Läufe von "+ Masteries 99" fiel der neue Anfang darum durch, und der Plan begann mit der Iron Fishing Rod, 11 min Raw Herring und 13 h Raw Blowfish statt mit 3 min Raw Shark und drei Ruten. Jetzt gehen alle weiteren Versuche von `refit` auch dann mit dem neuen Anfang weiter. Kommt keiner davon bis auf `cap` an den ersten Plan heran, bleibt der erste. Gemeldet wird ein solcher Plan erst, wenn er diese Grenze einhält.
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
- `P.litter(plan)` zählt solche Schritte: in den ersten 48 h, kürzer als 30 min, sammeln nur ein Item, das erst über 2 h später gebraucht wird. Ausrüstung zählt nicht, ein Bonus soll so früh wie möglich da sein. Im Mod (`T.step` gesetzt) kostet jeder in `score` so viel wie zehn Aktionswechsel (`P.mess`: 5 min, bei sehr langen Plänen 0.005 % der Dauer, denn um so viel schwankt der Rest nach jeder Änderung).
- `P.defer(plan, sek)` verschiebt sie alle auf einmal vor ihre erste Verwendung (vom letzten zum ersten, damit Erz mit seinem Barren mitwandert); sammelt dort schon ein Schritt dasselbe, fallen sie weg. Eine Reparatur, 2 bis 20 s; klappt es nicht oder kostet es Zeit, in Hälften. Läuft am Ende von `refit`, als erste Arbeit in `grind` und nach jedem neuen Anfang (`outset`).
- Das allein reichte nicht (25.12. 3:06 CET, in einem von drei Läufen standen Sardine, Herring und Shrimp noch in den ersten 9 h): Der Rest eines Plans über 1'600 h kommt nach JEDER Änderung um 45 bis 100 min anders heraus, ein Gewinn von wenigen Minuten setzt sich nachträglich nicht durch. Darum wird jetzt schon die Liste bereinigt, aus der alle weiteren Versuche entstehen, dann trifft das Rauschen alle gleich:
  - `P.belated(plan, schritte)` = die Schritte an den Ort ihrer ersten Verwendung, `P.belate(liste, plan)` = dasselbe in der Liste, aus der der Plan entstand (nach dem ersten Versuch von `refit`). `outset` sucht die ersten Stunden ohne sie, sie stehen dann im Rest.
  - `P.stale(liste, stand)`: Geldschritte für etwas, das im Spiel (oder nach dem neuen Anfang) schon da ist, fallen weg oder werden um den Preis kürzer. Vorher: 9 min Raw Blowfish für 5'005 GP, obwohl die Black Fishing Rod seit Stunde 0.05 gekauft war. Gilt auch für laufende Pläne (`fit` in der Worker-Vorlage) und für Starts kurzer Ziele (`offer`).
  - `P.bettered(plan)`: Geldschritte der ersten 48 h, die ein früherer desselben Skills in GP und XP schlägt, nehmen dessen Methode (Raw Shark statt Raw Blowfish, 200K statt 31K GP/h).
  - `P.abler(schritt, stand)` (nur im laufenden Spiel, `P.under`): Ein Geldschritt unter 1 h, der nur sammelt, nimmt die Aktion desselben Skills, die im Spielstand offen ist und über 1.2-mal so viel GP und mehr XP bringt. Nötig, weil `bettered` nichts findet, solange kein besserer Schritt davor steht: Der gespeicherte Plan verdient die ersten Ruten mit Raw Blowfish, mit Fishing 73 ist aber Raw Shark offen (1.5 statt 9 min). `stale` wendet es auf jede Liste an, ausser bei laufenden Plänen (`stale(liste, stand, false)`), dort bleibt die Methode, die im Spiel angezeigt wird.
  - `strive` und `grind` rufen `defer` auf, sobald ein neuer bester Plan mehr solche Schritte hat als der letzte (`crumbs`). Kurze Ziele: halb so viele kleine Schritte, Dauer gleich (30 Paare, 0.6 gegen 0.8 % über dem besten Ende ohne einen Ausreisser).
- Gemessen mit dem nachgebauten Spielstand: "Alle Skills 99" 12 Schritte weniger am ersten Tag (+20 min auf 1'615 h, nach 2 min Suche im Worker 1'608 h statt 1'615 h), "+ Masteries 99" 9 Schritte weniger (56 min kürzer, 6'355 h).
- Mit allen Regeln zusammen (25.12. 3:20 CET, nachgebauter Spielstand mit Fishing 73): Die ersten 7 h von "Alle Skills 99" sind 9 Schritte und 6 Käufe (vorher 17 kurze Schritte in 16 h), die von "+ Masteries 99" 8 Schritte. Erster Plan für "+ Masteries 99" 6'355 statt 6'388 h, nach 3 min 6'352 h. Übrig bleibt manchmal ein einzelner kleiner Schritt, dessen Verschieben im Rauschen untergeht.

## Was beim Schneiden eines laufenden Plans verloren geht (`ord`, `t0`, 25.12.2026 nachts)

- Der Mod schickt beim Neuplanen nur `genes` ab dem laufenden Schritt und den Spielstand. Alles, was der Plan vorher gesetzt hat und nicht im Spielstand steht, ist weg.
- Pool-Reihenfolge: Welche Mastery der Pool zuerst bezahlt, setzt das Gen `ord`. Es stand oft weit vor dem Schnitt. Der Rest bezahlte darum andere Masteries, und "+ Masteries 99" sprang an einer Stelle um 31 h. Jetzt trägt jeder 'do'-Eintrag der nächsten 48 h und danach der erste jedes Skills an Stelle 9 die gültige Reihenfolge `[Skill, [Mastery, bis], ..]` (`sorted` in der Worker-Vorlage), und beim Empfang wird daraus wieder `ord` (`ranked`).
- Zeitschritte: `perform` rechnet mit Schritten von `max(900 s, 2 % der Planzeit)`. Der Rest begann bei 0 mit feineren Schritten, am Ende fehlten irgendwo einige Stück, und die Reparatur verschob Käufe. Jetzt gilt `P.t0` = Zeit seit Planbeginn, der Worker meldet sie als `begun`, und sie steht als fünfter Wert an Stelle 8.
- Prüfung: `node js/lab/tools/cuts.js <js> <Plan .json> <Zustand .json> <Ziel> <Punkte>` schneidet einen Plan an vielen Stellen und vergleicht, ob der Rest gleich läuft. "Alle Skills 99": 15 von 16 auf die Sekunde gleich (vorher 2 von 16). Bei "+ Masteries 99" scheitern Schnitte nur noch an überflüssigen Platzkäufen, die die Reparatur dann weglässt. Nach jeder neuen Gen-Art laufen lassen.
- Gemessen, "+ Masteries 99" mit Overflow, alle 40 h neu geplant, mit Zufall: nach 280 h Ende bei 5'962 h (Start 6'004 h), vorher 6'004 bis 6'009 h.
- Zehnmal feinere Zeitschritte ändern "Alle Skills 99" um +0.6 h und "+ Masteries 99" um -4.2 h (0.07 %). Die groben Schritte sind also genau genug.
- Offen: Ganze Pläne halten für einfache Rüstung ohne Bonus (Leather, Green Wizard, Adamant) für immer Plätze frei, bis zu 17 Sorten. Der Rest eines laufenden Plans tut das nicht mehr. Eine andere Regel in `room` bringt "Alle Skills 99" nichts (1'616.4 statt 1'615.9 h) und braucht bei "+ Masteries 99" eine neue lange Suche (die blosse Reparatur endet bei 6'638 statt 6'328 h).

## Neuplanung genau an der Schrittgrenze (`sellTo`, edges.js, 25.12.2026 3:35 CET)

- Der Mod plant nach JEDEM Schritt neu, der Spielstand liegt also fast immer genau an einer Schrittgrenze. Im Dauertest N17 (alle 10 min) sprang das Ende beim vierten Mal um 8 h, und die ersten Schritte wechselten.
- Ursache: Ein Geldziel war 249'607.99995 statt 249'608 GP. Nach dem Platzkauf blieben -0.00005 GP, der nächste Kauf (ein Sternbild ohne GP-Preis) meldete "zu wenig GP", und kein Geldschritt konnte das beheben, weil Verkäufliches unter 1 GP nicht verkauft wird. Die Reparatur gab auf, der Worker nahm einen neuen Plan aus der Sammlung.
- Jetzt gilt in `sellTo` (planner.js): Ein Tausendstel GP zu wenig ist genug, und für einen Kauf wird auch Ware unter 1 GP verkauft. Gespeicherte Pläne spielen gleich.
- Prüfung: `node js/lab/tools/edges.js <js> <Plan .json> <Zustand .json> <Ziel> <Teil/Teile> [erste] [weitere]` schneidet den Plan dort, wo ein Schritt endet (die ersten 60, dann 40 über den Rest verteilt), und repariert den Rest einmal wie `fit`. `WHOLE=1` rundet Stückzahlen und GP auf ganze Zahlen, `BACK=1` lässt den eben beendeten Schritt vorn stehen. `staleat.js` zeigt einen einzelnen Fall.

## Reparatur langer Pläne nach einer Änderung (`close`, 25.12.2026 morgens, für Mod 0.5.15)

- Befund: Eine winzige Änderung (10 min mehr, zwei Nachbarn vertauscht, ein kurzer Block weg) machte "Alle Skills 99" im Mittel 13.1 h länger, 11 von 48 Proben gingen nicht auf. Jetzt sind es 0.4 h und 1 von 96, bei "+ Masteries 99" 0.4 h statt 2.3 h und 0 von 48.
- Der Modus gilt, wenn ein Plan aus einem alten entstand (`pl.from`, hier Plan B) und keine eigenen Preise mitbekommt. Er kennt aus Plan B, was jedes Ding dort wirklich gekostet hat (`costof`), was die späteren Blöcke noch brauchen (`heldby`) und wie es hier gleich zu machen wäre (`atonce`). `fairly` nimmt das Günstigste davon statt der Schätzung vom Start.
- Fehlt wenig, läuft der Block ohne Trank, Tablet oder Gebet weiter (`e: 1`), wenn das weniger kostet als der Nachschub samt dem, was sonst nebenbei anfiele (`sideloss`, `forgone`, `eased`). Verlorene Erfahrung zählt voll, auch über die späteren Blöcke hinaus.
- `unfought`: Ein Kampf ist keine Quelle für etwas, das eine Aktion als eigenes Produkt herstellt, ausser Plan B hat dafür gekämpft. `recipe(st, i, n, free)`: Slayer Coins, auf die spätere Blöcke zählen, sind für Knochen-Pakete nicht gratis.
- `undressed`: Trug Plan B in einem Kampf Ausrüstung ab einem Level, das hier knapp verpasst ist, kommt dieses Level zuerst. Ohne das kämpfte ein Plan 100 h ohne Dragon-Rüstung, weil Defence 59 statt 60 war (+32 h).
- `makeroom`, `crowds`, `berth`: Neue Beutesorten zählen mit dem Bankplatz, den sie für den Rest des Plans kosten.

## Der laufende Plan auf Kredit (`loan`)

- `P.loan(genes)` spielt die Liste eines laufenden Spiels und leiht an Ort und Stelle, was fehlt (Blöcke `{k: 'loan', t, i, n, own}`, nur innerhalb einer Reparatur). Das Ergebnis ist Plan B für die eigentliche Reparatur, die danach wie oben arbeitet, ohne `fresh` und ohne `tags`.
- `B.T` minus geplante Restdauer ist echtes Pech (ein seltener Fund fängt neu an). Was die Reparatur darüber hinaus kostet, lässt sich mit `js/lab/tools/loanrep.js` Block für Block ansehen.
- Worker: `lent` in `fit` (Vorlage js/lab/tools/worker_launch.py), der alte Weg nur, wenn das scheitert. 13 Spielstände von "Alle Skills 99": 12 gleich gut oder besser, 2- bis 6-mal schneller.

## Was ohnehin gemacht wird, bringt auch Geld (`vend`, `doles`)

- `vends(p)`: (h) ein Trainingsblock, dessen Ware niemand braucht, arbeitet eine Zeit lang für Geld; (m) ein Geldblock weicht einer Aktion, deren Erfahrung später gebraucht wird; (g) Handschuhe mit Ladungen für lange Blöcke. `vend` probiert sie der Reihe nach, `grind` hat das als eigene Arbeitsart. "Alle Skills 99": 1'604 h auf 1'591 h.
- `doles(p)`: ohne mehr Platz im Mastery-Pool kosten die letzten Level (ab etwa 80 bis 94) mehr, als über 95 % in den Pool passt, also hilft der Pool dort nur der laufenden Aktion. Eine teure Aktion geht dann Level für Level, dazwischen füllt eine schnelle Aktion des Skills den Pool (`['fill', skill, xp]`, währenddessen nichts ausgeben). "+ Masteries 99" ohne Overflow-Mod: 6'328 h auf 6'256 h, fast alles davon Snape Grass für die Farming Potion.
- Kräuter, die ein Hindernis kostet, kommen aus Farming (`T.boosts[].herbs`), sie brauchen weder Zeit noch Bankplatz.

## Preise am Ort des Mangels (25.12.2026 vormittags, für Mod 0.5.15)

Die Reparatur rechnete überall mit den Preisen vom Spielbeginn. Dort kostet ein GP 0.0738 s, spät im Spiel 0.0007 s. Fehlte spät etwas Crafting-XP, nahm sie deshalb 6.3 h `Leather_Chaps` (kaum Material) statt 1 h `Red_Dhide_Body` (teures Leder), und wegen 0.03 GP zu wenig strich sie ganze Zeitblöcke. Im Modus `close` (Plan aus einem alten Plan B entstanden) gilt jetzt:

- `gpnow(pl)`: Sekunden je GP an dieser Stelle = beste Geldrate, die Plan B bis dahin hatte. `cg_` ist dieser Preis, solange `repair` einen Mangel behebt.
- `lately(pl, st, i, n, g)`: Preis eines Items an dieser Stelle: Laden (`bargain`), der letzte Block von B, der es bis dahin (+ 1 h) machte, samt Material, sonst der schnellste Block, bei dem es nebenbei anfiel. NIE ein Preis aus einem späteren Teil des Plans: das kostete in einem Fall 18 h (Saphire).
- `justly(pl, st, l, y, per, u, own)`: alle Quellen mit eigener Zeit + fehlendem Material neu bewertet (`trainer`, `gp`, `item`). Ein Geldblock zählt nur, was für ihn gemacht wurde (`own`). Abgebrochene Schätzungen zählen die 9-fache eigene Zeit, sonst sehen halb gerechnete Wege billig aus.
- `keen`: Wahl der Quelle im Modus `close` mit höherer Temperatur (greedier), siehe Messung.

Gemessen mit 48 kleinen Änderungen je Startwert (`nb2.sh`): "Alle Skills 99" kostet eine Änderung im Mittel 0.32 h statt 0.39 h, mit `keen = 12` 0.28 h (144 Proben); "+ Masteries 99" 0.59 h statt 0.71 h, und keine Probe scheitert mehr.

## Grosse Käufe in Teilen (`thrifty`)

- `p`: Ein grosser Materialkauf (über 1M GP) mit dem Block, der mehr als die Hälfte davon verbraucht, wird in 2, 3, 4, 6 oder 8 Teile zerlegt. Jeder Teil bezahlt den nächsten mit seiner Ware, dafür werden die Geldblöcke davor gekürzt. "Alle Skills 99": die 133'016 Red Dragonhide (73.2M GP) in 4 Teilen, 1'587.9 h auf 1'582.7 h.
- `l`: Ein Kauf samt Verbraucher wartet, bis das Geld ohnehin da ist.
- Gekürzt werden höchstens 3 Geldblöcke, und zwar die mit den höchsten NETTO-Kosten (Zeit minus Nachholen der Erfahrung, die sie brachten). Blöcke, deren eigene Mastery noch ein Ziel ist, bringen nichts.
- Damit `makeup` bei geteilten Blöcken richtig rechnet, kennt Plan B auch die neuen Teile (`p.at`).

## Krone aus zwei Teilen

`sync` baut die Crown of Rhaelyx von selbst zusammen. Dabei blieb der Merker "zum Verkauf gemacht" (`free`) der Teile stehen, und bis zu 0.2 eines später gefundenen Jewel wurden verkauft. Seit js28i höchstens so viel, wie noch da ist (Fund von `stock_check.js`).

## Was noch nicht offen ist, hatte keinen Preis (`quest`, 25.12.2026 vormittags, für Mod 0.5.15)

Ein Kampf, dessen Gebiet, Slayer-Level oder Dungeon-Clears fehlen, liefert keine Quelle (`fightsOf`), also hiess der Preis seiner Beute "nie". Darum probierte kein Suchzug (`invest`, `arm`, `tardy`) je die Enhancements der Strongholds, Handschuhe der Gott-Dungeons und ähnliche Stücke. Betroffen war fast jeder lange Plan: Undead Enhancement 3 (Augmented) gibt +4 % XP auf alle Skills und kostet rund 21 h Kampf, der ohnehin trainiert, Dragon Enhancement 2 (Augmented) +4 % Mastery-XP für rund 32 h.

- `quest(p, secs)` (search.js, Arbeit in `grind`, setzt fort, wo es aufhörte): (1) `bouts` gibt Kämpfen mit fester Zeit ihr XP-Ziel zurück, sonst werden sie durch bessere Ausrüstung nie kürzer. (2) `lacking` rechnet für die 320 längsten Blöcke, was jedes fehlende Stück und jedes fehlende Upgrade sparen würde. (3) An 13 Stellen des Plans suchen `route`/`uproute`/`askings` den schnellsten Weg auch durch verschlossene Orte; Kampf-XP wird gutgeschrieben, soweit später noch trainiert werden muss (`credits`). (4) Die besten Angebote werden eingesetzt (`errands`), repariert, aufgeräumt (`excess`) und behalten, wenn der Plan kürzer ist.
- Was im Lager liegt, ist nur frei, soweit es bis zum Schluss niemand braucht (`W.low`). Slayer Coins sind in "Alle Skills 99" ganz für Gebetsknochen verplant: Die Necromancer Boots (250'000 Coins) kosten darum 25 h und sparen 1 h.
- Superior-Stücke fallen nur mit 1 % je Clear. Undead Superior lohnt sich in keinem der langen Pläne.

## Was die Reparatur bei grossen Umbauten falsch machte (25.12.2026, p29a bis p29q)

Gefunden mit `late.js` (Liste von Schritten einsetzen, reparieren, zeigen wo die Zeit verloren geht) und `why2.js` (jeder Reparaturschritt).

- `bygone`: Ein Rezept gibt das gesuchte Ding nicht mehr her (Mastery 99 macht aus Kochen perfekte Gerichte): Das Ziel des Blocks wird durch einen anderen Weg ersetzt statt der ganze Plan verworfen.
- Der Geldteil eines Zeitblocks, der früher endet, weil sein Material ausgeht, wurde immer wieder verlängert.
- `makeup` hob bei einem Geldblock mit Tablets den kleinen Betrag für die Tablets auf den Bedarf aller späteren Blöcke, was den nächsten Geldblock verlangte, und so fort.
- `forfeit`: `tap` verkaufte Nebenprodukte (440 Magic Logs), deren Nachholen länger dauert als die gewonnene Zeit.
- `recast` gilt auch für Blöcke mit fester Zeit und für Mastery-XP.
- `there`: Eine Quelle, die weit vor dem Mangel liegt, wird nur vergrössert, wenn sie deutlich schneller ist. Sonst liegt die Ware Hunderte Stunden in der Bank, nimmt einen Platz mehr und löst 20 bis 60 weitere Schritte aus.
- Fehlen wenige Slayer Coins, wird ein grosser Paketkauf kleiner statt ganz gestrichen.
- Gehen einem Kampf die Gebetsknochen aus, verlangte die Reparatur die Sorte, die er zufällig selbst aufgesammelt hatte (116'000 gewöhnliche Knochen). Jetzt fragt er nach Gebetspunkten, und `marrow` nimmt die Sorte, die sie an dieser Stelle am schnellsten bringt.
- `inways`: Auch fehlende Mastery wird mit den Preisen am Ort des Mangels bewertet, nicht mit denen vom Spielbeginn.
- `scraps`: Fehlt etwas in grosser Menge, werden zuerst die Zutaten aufgebraucht, die für andere Rezepte desselben Dings herumliegen, erst der Rest kommt aus einem einzigen Rezept.
- Der Pool zahlt nur GANZE Mastery-Level. Endet das Ziel eines Blocks mitten in einem Level, rechnete `helped` mit Hilfe, die es nie gibt, und der Block verlangte endlos 0.000001 Stück mehr.
- `recast` zählt beim anderen Weg mit, was er NICHT mitbringt: Mastery, Pool und Skill-XP. Ein Bronze-Bar-Block von 65 h (Smithing-Mastery) wurde sonst durch einen Zauber von 35 h ersetzt, und 33 h Pool-Füllen kamen später dazu.

- `forgone` verglich beim Wechsel auf eine andere AKTION deren Haupt-XP mit der des alten Skills (Fischen statt Holzfällen "verlor" keine Holzfäller-XP). Bei einem laufenden Plan machte das einen Umweg von 15 h nach einem einzigen Schritt (p29r).

### Verkaufsregel: Charge Stones of Rhaelyx (p30e)

`demand()` in core.js zählt, wie viel von jedem Item das Spiel noch gebrauchen kann. Die Charge Stones standen dort mit 1 (wie ein Ausrüstungsstück), dabei verbraucht die Crown of Rhaelyx sie (25 % Preservation, ein Stein hält 1'000 Aktionen). Alles über dem ersten wurde verkauft. Jetzt ohne Grenze. Gefunden von stock_check.js, weil ein Verkauf in die Zeit fiel, in der die Krone gerade Steine verbrauchte. Gespeicherte Pläne passt `mendall.js` an: Es spielt die Liste zuerst auf Kredit (`loan`), dieser Plan ist die Vorlage für die Reparatur ("Alle Skills 99" 1'546.5 -> 1'546.4 h statt 1'633 h mit der alten Reparatur).

### Essen langer neuer Kämpfe (`dine`, `larder`, Gen-Feld `fed`)

Ein eingesetzter Kampf von 100 Stunden ass der Reihe nach auf, was am meisten heilte: Haie für die Wolf-Tablets, Snape Grass für Tränke. Beides wurde danach teuer nachgeholt (bis 70 h).

- `dine` teilt den Kampf in bis zu fünf Schritte. Jeder isst eine Sorte, die am Ende des Plans ohnehin übrig bleibt, und nur so viel davon.
- Reicht das nicht, sucht `larder` die billigste Sorte je Lebenspunkt. Kocht oder fischt der alte Plan später mehr davon, als er je braucht, wird genau dieser Schritt vorgezogen (`sooner_`), und nur ein Fünftel der Zeit zählt als Preis, weil der spätere Schritt kürzer wird.
- Eine Sorte, die niemand mehr herstellen kann (Mastery 99 gibt nur noch perfekte Gerichte), scheidet aus.
- Beispiel "+ Masteries 99" ohne Overflow-Mod, 200 Clears von Volcanic Cave und Infernal Stronghold ab Stunde 2'300: Umweg vorher 54 h, danach 3 h. Nach 150 s `excess` ist der Plan 17 h kürzer als ohne die Dragon Enhancements.

### Mehrere Zeitpunkte und genug Aufräumen (`quest`)

- Derselbe Umbau kann an zwei ähnlichen Stellen um 15 h verschieden ausgehen. Grosse Angebote werden darum an bis zu fünf Zeitpunkten probiert, kleine an zwei.
- Die erste Reparatur sagt wenig: 28 h länger und nach `excess` 17 h kürzer kam mehrmals vor. `quest` räumt deshalb weiter auf, solange jeder Abschnitt mindestens 12 % der Lücke schliesst.

## Herausnehmen und neu aufbauen (`remade`, 25.12.2026 mittags)

Alle bisherigen Züge ändern einen Schritt und reparieren den Rest. Ein langer Plan, bei dem keine einzelne Änderung mehr hilft, wird trotzdem noch kürzer, wenn mehrere zusammengehörige Schritte gleichzeitig verschwinden: alle Quellen eines Items in einem Abschnitt, alle Schritte einer Aktion, alle kleinen Schritte, oder ein ganzer Geldschritt.

- Der Rest wird zuerst auf Kredit gespielt (`loan`): Alles, was fehlt, ist geliehen. Dieser Plan ist die Vorlage (`pl.from`), die Reparatur weiss damit, worauf jeder spätere Schritt zählt und was die Dinge an dieser Stelle kosten.
- `loan(genes, most, old, from)` übernimmt die Stände von `old` bis zum ersten geänderten Schritt und spielt nur den Rest.
- "Alle Skills 99", an dem die anderen Züge in 400 s noch 0.5 h fanden: 1'546.4 -> 1'543.8 h in 240 s. Am häufigsten half das Herausnehmen eines Geldschritts. "+ Masteries 99" 6'171.6 -> 6'170.9 h, mit Overflow-Mod 5'884.7 -> 5'882.7 h (je 240 s).
- Arten: alle Schritte für ein Item, alle Schritte einer Aktion, alle kleinen, ein Geldschritt (doppelt so oft), Training eines Skills innert 10 h. Zeit in `grind`: 12 s im Mod, sonst je nach Länge des Plans bis 60 s.
- Dasselbe Verfahren passt gespeicherte Pläne nach einer Regeländerung an (`mendall.js`): summ99m wurde dabei 7 h kürzer.

### Schritte mit fester Dauer, denen das Material fehlt (`starved`)

Ein Schritt mit fester Dauer hört still auf, wenn sein Material aufgebraucht ist. Verkauft die Reparatur dieses Material vorher (Raw Whale für einen Kauf bei Stunde 1'071), fehlte später die ganze Erfahrung, und nichts meldete es. `starved` vergleicht mit dem alten Plan und verlangt den Rest, wenn er billiger ist als das spätere Nachtrainieren.

### Pool-Reihenfolge und Materialbedarf (`helped`, p30g)

`ord` stellt eine Mastery bis zu einem Zielwert an die Spitze der Pool-Reihenfolge. War dieser Wert erreicht, hielt `helped` die Mastery weiterhin für die nächste und meinte, der Pool zahle gleich alles. Ein Schritt, dem das Material ausging, verlangte darum immer wieder ein Millionstel Stück. Jetzt gilt ein erreichter Eintrag nicht mehr, und der Pool zählt nur bis zum Zielwert des Eintrags. `loan` verdoppelt ausserdem die Menge, wenn derselbe Schritt dasselbe noch einmal verlangt.

### Alles aus einem Zeitraum (`remade`, Sorte `span`)

Zusätzlich nimmt `remade` alles heraus, was in einem zufälligen Zeitraum von 1, 3, 8 oder 20 Stunden beginnt (höchstens 24 Schritte, ohne Agility und ohne Schritte, die das Ziel selbst verlangt). Das ist die ergiebigste Sorte: 46 Versuche brachten bei "Alle Skills 99" 3 Treffer mit zusammen 3.6 h. In 240 s wurden aus 1'540.2 h so 1'538.1 h. Schlechtere Pläne zeitweise zu behalten (Abkühlung mit 0.3 h oder 1 h) brachte nichts.

### Aufräumen fing jedes Mal vorne an (p30h)

`sift`, `lazy` und `gather` probieren einen Schritt nach dem anderen. Bei langen Plänen reicht ein Arbeitsstück der Suche nur für rund zehn Versuche, und der nächste Aufruf begann wieder vorne. Jetzt merken sie sich, was schon vergeblich probiert wurde (`sifts`, `lazes`, `twins_`), bis einmal alles durch ist. `sift` sieht ausserdem auch Schritte mit fester Dauer an, die für Geld arbeiten oder trainieren.

### Laufendes Spiel: was der Spielstand schon hinter sich hat (p30i)

- `outrun`: Ein gespeicherter Plan beginnt mit einem neuen Charakter. Seine Schritte mit fester Dauer (Geld oder Training) werden zuerst von dort aus gespielt. Was dabei an Training herauskommt und im laufenden Spiel schon da ist, fällt weg, der angebrochene Schritt wird kürzer. Vorher begann der Plan bei Fishing 74 mit 7 min Raw Shrimp für 809 GP.
- `leftover`: dasselbe für Geldschritte, deren Training schon erreicht ist.
- `regain` (Zeit, um Verkauftes wieder zu sammeln) zählte Kräuter mit, die aus dem Farming kommen und nie knapp sind: 1'434 bis 1'629 h bei "+ Masteries 99", jetzt 40 h. Die Dauersuche vergleicht Pläne mit dieser Zahl.

### Bankplätze zählen in Plan und Rest gleich (p30j, p30k)

- `outdone` sagt, bis wann ein einfaches Ausrüstungsstück einen Platz braucht: bis ein besseres da ist, das man tragen kann. Die Stelle wurde durch Halbieren gesucht. Das stimmt nur, wenn das bessere Stück bleibt. Ein Dragon Dagger wird aber für ein Upgrade verbraucht und später noch einmal gemacht, und der ganze Plan und sein Rest fanden verschiedene Stellen. Jetzt gilt das erste Mal (je Stück einmal bestimmt, `dawn_`).
- Ein Kauf muss den Bedarf plus 10 decken. Geprüft wird am ersten Schritt, der ohne ihn keinen Platz hätte, zuerst mit der vollen Zählung, dann mit einem halben Platz Nachsicht. Mit Nachsicht war manchmal ein anderer Schritt der erste, der einen Platz mehr braucht, und derselbe Kauf galt plötzlich als zu klein. Ein Rest, der weniger Plätze braucht als der ganze Plan, kaufte darum 11 Plätze mehr (90 min). Jetzt gilt: Was der vollen Zählung genügt, genügt auch der nachsichtigen.
- Geprüft mit `cuts.js`: 94 von 94 Schnitten durch zwei Pläne spielen sich genau gleich weiter, `edges.js`: 41 von 41 Schrittgrenzen ohne Verlust.

### Die ersten zwei Tage aufräumen (`specks`, `clearing`, p31a bis p31f)

Der gespeicherte Plan "+ Masteries 99" begann im laufenden Spiel mit 15 kleinen Sammelschritten (Shrimps, Kupfer, Zinn, Bronze, 359 Wurfmesser, Kühe für 84 Fleisch). Jeder hängt am nächsten, darum fand das Verschieben einzelner Schritte (`defer`) nichts.

- `specks(p)`: die kleinen Sammelschritte (unter 30 min, keine Ausrüstung) der ersten 48 h eines Plans.
- `outrun` spielt den gespeicherten Plan ohnehin zuerst mit einem neuen Charakter. Ein kleiner Sammelschritt fällt jetzt vor der ersten Reparatur weg, wenn alles, was sein Material innert zwei Stunden braucht, im Spielstand schon erreicht ist (Training fertig, Ausbau vorhanden) oder selbst wegfällt. Gerechnet wird vom letzten Schritt zum ersten, so fallen ganze Ketten weg (Erz, Barren, Wurfmesser). Braucht ein anderer Schritt noch einen Teil davon, bleibt nur dieser Teil (6 statt 103 Shrimps, p31d). Was später noch nötig ist, holt die Reparatur dort, wo es gebraucht wird. Gemessen mit dem nachgebauten Spielstand, "+ Masteries 99", erster Plan: 6'174 h (+19 h Neusammeln) statt 6'190 h (+14 h). "Alle Skills 60, 70, 80, 90, 99" mit je einem oder zwei Startwerten: gleich gut im Rahmen des Rauschens (-0.3 % bis +0.9 %).
- Erster Versuch von `refit` (p31c): Ist der gespeicherte Plan über 1'000 h lang, beginnt der erste Versuch gleich mit der 45-Minuten-Grenze für Beute. Sie war bei "Alle Skills 99" jedes Mal die beste, die anderen Grenzen folgen danach wie bisher. Das gilt auch, wenn der gespeicherte Plan mit einer höheren Grenze gemacht wurde (p31e): "+ Masteries 99" ohne Overflow-Mod begann sonst mit 90 Minuten und blieb dort, 6'163 h und 42 h Neusammeln statt 6'171 h und 18.5 h.
- Im Mod verlangt ein Dungeon mehr Essen, als der gespeicherte Plan dabei hat. Darum ging "+ Masteries 99" ohne Overflow-Mod im Worker bei Stunde 2'300 nicht auf, und `outrun` liess dann den ganzen Plan, wie er war (Copper, Tin, Wurfmesser und 136 Shrimps in der ersten Stunde, 90-Minuten-Grenze). Jetzt nimmt es alles bis zu dieser Stelle (p31f). Erster Plan im echten Worker: 6'167 h und 18.7 h Neusammeln statt 6'168.5 h und 40 h. Gefunden, weil der Prüflauf mit dem fertigen Worker andere erste Schritte zeigte als der Test von `refit` allein: Immer beide ansehen.
- `clearing(p)`: dasselbe für einen fertigen Plan. Alle kleinen Sammelschritte gehen auf einmal heraus, der Rest wird auf Kredit gespielt und repariert. Ein weggefallener Schritt darf höchstens 0.0025 % der Plandauer kosten. Nur im laufenden Spiel (`T.step`), einmal am Anfang der langen Suche.

## Der Pool wartet auf eine bestimmte Mastery (`awaits`, 25.12.2026 nachmittags, für Mod 0.5.16)

Gilt nur ohne Overflow-Mod. Dort zahlt der Pool nur, was über 95 % liegt, also höchstens 5 % des Pools auf einmal. Die letzten Level einer Mastery (je nach Skill ab 80 bis 94) kosten mehr und werden erst möglich, wenn die eigene Aktion einen Teil davon selbst trainiert hat.

- **Befund** (`dtrace.js`): Bei "+ Masteries 99" stand die Magic Damage Potion an erster Stelle der Reihenfolge (`ord`). Ihr nächstes Level war zu teuer, also ging der gefüllte Pool an die nächste bezahlbare Mastery (Famished Potion und andere). Die Kette aus Füllen und Trainieren wurde dadurch 5.7 h länger statt 36.7 h kürzer.
- **Neu:** Ein Eintrag der Reihenfolge kann den Merker `h` tragen: Gen `{k:'ord', m, x, h:1}`, aussen `['ord', id, x, 1]`, im Zustand `[m, x, 1]`. Solange dieser Eintrag offen ist, bekommt keine andere Mastery etwas. Einzige Ausnahme: Der Pool ist ganz voll und es läuft eine andere Aktion, dann bekommt die nächste in der Reihe ein Level, damit nichts überläuft. Kern: `awaits(st, s)` in planner.js, benutzt in `spendPool`, bei der Schrittlänge in `simulate` und in `helped`.
- **`doles`** (search.js) setzt diesen Eintrag vor jede Kette. Material zählt nur noch, soweit es für die Mastery gesammelt oder gekauft wurde (übrige Tablets aus dem Summoning-Training kosten nichts), und alle Pool-XP der Kette werden gezählt (p32c).
- **`vend`** (p32a): Die Namen der Suchzüge enthalten den Platz im Plan nicht mehr. Vorher wurden nach jedem Gewinn dieselben erfolglosen Züge unter neuem Namen noch einmal versucht. Jeder zweite Versuch wird zufällig gezogen, gewichtet mit der erhofften Zeit. Vorher begann jeder Prozess mit denselben paar Zügen, die immer scheitern.
- **Ergebnis:** "+ Masteries 99" ohne Overflow-Mod 6'163.6 h -> 6'116.5 h (Magic Damage Potion -36.7 h, Famished Potion -7.2 h, der Rest Handschuhe und Kleinigkeiten). Mit Overflow-Mod ändert sich nichts, dort ist jedes Level sofort bezahlbar.
- **Prüfung:** `pool_check.js` vergleicht jetzt auch wartende Einträge: 306'062 Vergleiche mit dem Spielcode, 0 Abweichungen.
- **Mod:** Der Worker gibt den Merker als vierten Wert mit (`b.ord = [id, x, need, 1]`, Vorlage pmc35). Solange dieser Eintrag offen ist, darf der Mod den Pool an nichts anderes ausgeben.

### Der erste Plan eines langen Ziels wird sofort aufgeräumt (p32e)

`refit` passt den gespeicherten Plan zuerst grob an (Preise vom Spielbeginn). Dabei sammelt die Reparatur vieles doppelt: Bei "+ Masteries 99" ohne Overflow-Mod waren im ersten Versuch 149 h umsonst (Merchant 36 h, Court Jester 18 h und andere), im gespeicherten Plan 61 h. Aufgeräumt wurde bisher erst ganz am Ende, die Versuche wurden also mitsamt ihrem Ballast verglichen.

Jetzt läuft `excess` nach jedem Versuch, der höchstens 1 % länger ist als der bisher beste (ein Achtel der Zeit, die der Versuch brauchte, 1 bis 8 s). "+ Masteries 99" ohne Overflow-Mod: zweite Meldung nach 76 s 6'153 h statt 6'190 h. "Alle Skills 99": 1'525.5 -> 1'523.0 h. Mit Overflow-Mod: 5'951.6 -> 5'938.8 h.

Hinweis zum Teststand `st_k10.json` (nachgebaut aus einem Bild, Fishing 73): Er kennt keine Mastery-XP und keinen Pool. Laufende Pläne sind darin darum rund 50 h länger als der gespeicherte Plan eines neuen Charakters (Fishing +15 h, Cooking +13 h, siehe `hd3.js`). Das ist kein Fehler der Suche.

### Lineares Programm als Suchzug: ohne Nutzen

`js/trade.js` löst den Rest eines langen Plans als lineares Programm (flow.js) und baut die grössten Unterschiede als Tausch in den Plan ein. "+ Masteries 99" ohne Overflow ab Stunde 2'040: 3'288 h im Plan, 3'017 h im Programm. Von 24 Tauschvorschlägen wurden 10 mit der neuen Reparatur probiert, alle waren länger (0.6 bis 23 h) oder gingen nicht auf. Das Programm kennt keine Bankplätze, keine Reihenfolge und keine ganzen Mastery-Level. Es taugt nur als Hinweis, wo etwas zu holen ist: Der grösste Posten war Snape Grass (107 h Merchant), und genau dort setzt der wartende Pool an.

## Knapper Vorrat für viele Schritte zugleich (`ration`, `unspent`, 25.12.2026 abends, für Mod 0.5.16)

**Befund.** In langen Plänen liefen viele Kämpfe ohne oder mit schwachen Gebeten, obwohl bis zum Schluss Knochen für Millionen Gebetspunkte liegen blieben ("+ Masteries 99" mit Overflow-Mod: 505 h Kämpfe, 3.7 Mio Punkte übrig, allein SeethingHornedElite 60 h ohne Gebet). Einzelne Änderungen der Suche finden das kaum: Ein Kampf braucht Punkte, die ein anderer erst hergeben muss, und jeder der 3'000 Schritte kommt nur selten an die Reihe.

**`ration(p, secs)`** verteilt Gebetspunkte und Kampftränke auf alle längeren Kämpfe zugleich:

1. Je Kampf die sinnvollen Gebete (keines, einzelne, Paare) mit Dauer und Punktverbrauch, nur die untere Hülle davon.
2. Punkte gehen dorthin, wo ein Punkt am meisten Sekunden spart, solange zu jedem späteren Zeitpunkt genug da ist. Dann die Tränke, dann Tablets, die niemand mehr braucht.
3. Ein Kampf darf unterwegs wechseln (er wird geteilt), nur nicht bei Kämpfen, die weniger als 10 Stück holen.
4. Alles auf einmal einsetzen, reparieren, sonst zuerst die eine, dann die andere Hälfte (`tryout`).

**Was dabei falsch lief, bis es stimmte:**

- *Knochen, die ein Rezept braucht.* Ein Kampf vergräbt die Sorte mit den meisten Punkten zuerst. So verschwanden Big Bones, Holy Dust und Ash, die 100 h später für Tränke und Urnen gebraucht wurden, und das Nachsammeln kostete 41 h statt der gesparten 9.5 h. Neu trägt der Block, was er liegen lässt: Feld `b = [[item, Stück], ..]`, im Planformat an Stelle 7 (wo beim Kochen die Beilagen stehen, dort dürfen beide Arten gemischt vorkommen). In `play` steht es in `lent`, Kampf und Verbrauch sehen nur, was darüber liegt.
- *Leichte Blöcke (e) ohne Knochen.* Geht der Vorrat aus, läuft ein leichter Kampf ohne Gebet weiter. Die Hochrechnung Rate mal Zeit überschätzt darum den Verbrauch. Jetzt zählt, was laut Lagerbestand wirklich verbraucht wurde.
- *Prayer-Level.* Prayer-XP kommen nur aus verbrauchten Punkten. Gibt ein früher Kampf Punkte ab, fehlt später das Level für Chivalry oder Piety. Solche Kämpfe bleiben, wie sie sind.
- *Feste Mengen.* Ein späterer Schritt "bis 5'000 Stück" füllt auf, was vorher entnommen wurde, und macht den Gewinn zunichte. `drained` senkt diese Mengen um das Entnommene.
- *Kleinere Bankplatz-Käufe.* Jede Reparatur versucht danach, Platzkäufe zu verkleinern (`slims`), das kostet 10 s. In `tryout` ist das aus, die Arbeit `banks` macht es später.

**`unspent(p, secs)`** macht dasselbe für Training: Tränke, Tablets und Verbrauchssachen, die bis zum Schluss niemand braucht, gehen an die Schritte, denen sie am meisten bringen. Die Schätzung zieht ab, was nebenbei verloren geht: Mastery- und Skill-XP, Runen und Erze für später, GP. Ohne diesen Abzug sah es nach 20 h aus, echt sind es 3 bis 10 h: Wer schneller fertig ist, hat weniger Mastery-XP gesammelt. Eine Sorte, die bisher nie gebraucht wurde oder neu dazukommt, kostet einen Bankplatz (eine Stunde Abzug).

**Ergebnis** (gespeicherte Pläne, je 30 bis 60 s Suche): "+ Masteries 99" mit Overflow-Mod 5'882.7 auf 5'856.9 h, ohne Overflow-Mod 6'116.5 auf 6'099.1 h, "Alle Skills 99" 1'535.6 auf 1'530.9 h. Beide Suchzüge sind Arbeiten in `grind` (je 12 s, gleich nach `excess`). Werkzeuge: `ratt.js` (ein Suchzug auf einem Plan, `UN=1` für `unspent`), `ratw2.js` (jede vorgeschlagene Änderung einzeln, Hoffnung gegen Wirklichkeit), `prleft.js` (freie Punkte je Knochensorte entlang des Plans).

### Tablets vor das lange Training ziehen: ohne Nutzen

In "+ Masteries 99" werden Hunderttausende Tablets für die Summoning-Masteries hergestellt, viele erst nach dem Training, dem sie geholfen hätten. Wären alle Reste vom Anfang an da, sähe `unspent` 64 h (mit Overflow-Mod) bis 91 h (ohne) Gewinn. Versuch (rat3.js): vor dem Verbraucher so viele Tablets herstellen, wie gebraucht werden, der spätere Trainingsschritt wird entsprechend kürzer. Es scheitert am Material: 25 Crow-Tablets brauchen 50 Kombinationsrunen, 25 Ent-Tablets 13 bis 50 Logs. Früh müssten die extra gesammelt werden. Mit den Kosten dafür bleiben 0.03 bis 0.5 h, einzelne Versuche ohne diese Kosten wurden 0.6 bis 70 h länger.

Zweiter Versuch (`advance`, rat5.js): nur ganze Trainingsschritte nach vorn schieben, deren Material schon da liegt. Das kostet nichts, die Hochrechnung zeigte 9 h (mit Overflow-Mod) und 17 h (ohne). Übrig blieben 0.6 h mit Overflow-Mod, ohne ging keiner der drei Versuche auf: Die Schritte brauchen dieselben Vorräte, und wer nach vorn rückt, verschiebt Geld, Pool und spätere Mengen. Nicht eingebaut.

## Bankplätze: Kaufen, was schon gekauft war, und einfache Ausrüstung (p34a, p34b)

- **Käufe des laufenden Plans gelten (`P.sure`, p34a).** Der Rest eines Plans zählt manchmal ein bis zwei Sorten weniger als der ganze Plan: ein einfacher Schild, der vor dem Schnitt getragen wurde, oder alter Bestand, der fast aufgebraucht ist. Dann braucht ein anderer Block als Erster einen Platz, und der vorhandene Kauf ist gemessen am Polster von 10 zu klein. Die Reparatur kaufte 6 Plätze mehr, 3.5 h für nichts. Der Worker meldet jetzt die Platzkäufe des laufenden Plans als gültig, solange sie reichen. cuts.js: vorher 1 von 48 Schnitten anders, danach 0 von 80.
- **Einfache Ausrüstung ohne Bonus (`plainly`, p34b).** Was einmal getragen wurde, behielt bisher seinen Platz, bis etwas Besseres da war, sonst bis zum Schluss: 20 Teile bei all99, 39 bei "+ Masteries 99". Nach den Regeln vom 23.12. (23:58) und 24.12. (9:50) darf gehen, was schnell wieder da ist, und das Mod verkauft solche Teile bei vollem Lager schon (`loot()` in auto.mjs). Jetzt zählt der Plan nach der letzten Verwendung keinen Platz mehr dafür. Teile mit Bonus, Ziele und seltene Funde bleiben wie bisher. Alle 2'185 gespeicherten Pläne: 34 brauchten danach eine Reparatur (zusammen 0.3 h länger, höchstens 1.4 h), 66 wurden sofort kürzer (zusammen 44 h, Slayer Platebody Master 11 h).
- **Gesperrte Items (pmc37).** Was in der Bank gesperrt ist, verkauft das Mod nie. Der Worker gibt diesen Sorten jetzt fest einen Platz, bisher konnten sie als "schnell wieder da" durchgehen.

### MODEL 19: nur noch Pläne, die mit diesen Regeln aufgehen (25.12.2026, 22 Uhr CET)

Seit p34b hat ein Plan weniger Bankplätze, und einzelne ältere Pläne gehen mit den neuen Regeln nicht mehr auf, sehen aber um Hundertstel einer Stunde kürzer aus (item_Infernal_Cape 101.30 statt 101.38 h, item_Fighter_Amulet, range80, dazu dung_Hall_of_Wizards). `sync.js` nimmt immer den kürzeren und brachte sie nach jedem Ausliefern zurück. Darum haben Pläne jetzt die Modellnummer 19 (19.1 mit Masteries): Jeder Plan des Ordners wurde mit diesem Kern abgespielt, erst dann bekam er die Nummer (`bump.py`), und die höhere Nummer gewinnt beim Abgleich immer. Ein Plan, der sich nicht flicken liess, behält seine alte, zu kurze Zeit: `takein.sh` übernimmt solche nicht mehr.

## Masteries von Hand statt nur den Pool füllen (`byhand`, p35a, p35b, 25.12.2026 abends, für Mod 0.5.16)

Das lineare Programm (`flow.js weave`, ab Stunde 1'803 von "+ Masteries 99" mit Overflow-Mod) fand im Rest des Plans noch 121 von 3'178 h. Am meisten davon steckte ganz am Schluss: Der letzte Schritt vieler Skills füllt nur noch den Mastery-Pool (`['pool', s, 0]`), seine eigene Mastery ist längst fertig. Eine Aktion mit offener Mastery bringt dagegen die eigene und den Pool-Anteil, also 2.4- bis 3-mal so viel je Stunde. Material dafür liegt am Ende oft übrig.

- **Obergrenze für den Pool (p35a).** Damit eine Mastery bis zum Schluss offen bleibt, darf der Pool sie nicht vorher ganz zahlen. Neuer Eintrag der Reihenfolge: `{k:'ord', m, x, z:1}`, aussen `['ord', id, x, 2]`, im Zustand `[m, x, 2]`. Der Pool zahlt diese Mastery an ihrem Platz nur bis x (immer eine Levelgrenze), den Rest erst, wenn im Skill nichts anderes mehr offen ist. Spätere Reihenfolgen lassen solche Einträge stehen. Das Mod braucht nichts Neues: Der Worker schreibt in `b.ord` die vollständige Reihenfolge des Skills. `pool_check.js` prüft auch diese Einträge: 1'278 Zustände, zusammen 295'864 Vergleiche mit dem Spielcode, 0 Abweichungen.
- **`byhand(p, secs)`** (search.js, Arbeit in `grind`): sucht je Skill den letzten Füllschritt, dazu die Masteries, für die bis zum Ende Material übrig bleibt (kleinster Bestand ab dort), und trainiert die ergiebigsten von Hand. Der Pool zahlt sie vorher nur bis zu dem Level, ab dem die Handarbeit reicht. Tränke behalten das Level, das ihre Stufen verlangen.
- **Ergebnis:** "+ Masteries 99" mit Overflow-Mod 5'855.7 -> 5'816.3 h, ohne 6'090.7 -> 6'079.9 h, in 40 bzw. 15 s. Hoffnung und Wirklichkeit liegen nahe beieinander (Herblore 15.6 und 14.2 h, Fletching 9.5 und 9.2 h). Bei einzelnen Mastery-Zielen ("Alle Herblore-Masteries") ist nichts zu holen, dort bleibt kein Material übrig.
- **Fallen:** (1) Was der Pool wo zahlt, nur aus dem echten Abspielen nehmen (`paidby`), sonst zählt eigenes Training als Zahlung. (2) Füllschritte, die für genau diese Mastery da waren, fallen weg, sonst füllen sie den Pool für alle anderen. (3) Eigene Schritte `mxp m` nach der Obergrenze müssen gleich viel tun wie vorher (Ziel um das Fehlende senken). (4) Die Handarbeit bekommt eine feste Zeit, kein festes Ziel, weil der Pool x dann noch nicht erreicht haben muss.
- **Ohne Nutzen, nicht nochmals versuchen:** Masteries, die der Plan eigens trainiert oder aus dem Pool zahlt, obwohl spätere Schritte derselben Aktion sie nebenbei auf 99 bringen (Cyclops, Knight, Iron Bar; 46 h mit und 67 h ohne Overflow-Mod). Diese Schritte bringen das Geld, das dann gebraucht wird, und eine hohe Mastery macht die späteren Schritte schneller. Weglassen oder durch eine andere Aktion ersetzen macht den Plan 0.3 bis 35 h länger (`twct.js`, 20 Versuche).
- **Namen prüfen:** Eine Methode `brims` in search.js verdeckte still die gleichnamige in core.js. Aufgefallen ist es nur durch `over.py` und `names.py` (js/lab/tools), beide gehören vor jedes Ausliefern.

## Mehrere Ziele zusammen: die Reihenfolge der Teile (`arrange`, p35d bis p35f, 25.12.2026 abends, für Mod 0.5.16)

Für mehrere Ziele zusammen gibt es selten einen gespeicherten Plan. Bisher begann die Suche mit den Plänen der einzelnen Ziele, einer nach dem anderen, so wie sie eingetragen sind. Die Reihenfolge entscheidet aber viel: Strength vor Attack und Defence macht jeden späteren Kampf schneller, Cooking zuerst fischt sich einen Teil von Fishing gleich selbst, und Hitpoints kommen im Kampf nebenbei.

- **`arrange(parts, secs)`** (search.js) spielt eine Reihenfolge auf Kredit (`loan`): Alles Fehlende wird geliehen und zu Preisen verrechnet. Das trifft die Zeit nach der echten Reparatur auf 2 % genau (24 Reihenfolgen von vier Kampfzielen verglichen) und kostet einen Bruchteil davon. Ablauf: jeder Teil allein, daraus eine Schätzung der besten Reihenfolge (was ein Teil für die Ziele der anderen schon tut), dann Teile verschieben, solange Zeit ist, zuletzt prüfen, ob ein Teil ganz wegfallen kann.
- **Ergebnis mit neuem Charakter, eingetragene gegen beste Reihenfolge:** Attack, Strength, Defence, Hitpoints 90: 276 -> 251 h. Fishing, Cooking 99: 201 -> 182 h. Mining, Smithing 99: 204 -> 174 h. Woodcutting, Firemaking, Fletching 99: 413 -> 388 h. Magic, Prayer, Ranged 80: 245 -> 225 h. Agility 90, Herblore 99: 218 -> 210 h. Kein Unterschied bei Crafting und Runecrafting 99 und bei Astrology 99 mit Summoning 90.
- **Auf Kredit ohne Tagespreise (p35e):** In einer laufenden Partie kostete das erste Abspielen 12.4 s, weil für jedes fehlende Material der günstigste Weg von heute gesucht wurde. Auf Kredit genügt der feste Preis (`unit`): 0.65 s, die Stunden bleiben gleich.
- **Knochen für Gebete (p35f, Vorlage pmc40):** Ein Drittel der ganzen Rechenzeit bei Kampf-Zielen ging in eine einzige Frage: Welcher Kampf gibt mit dem Bone Necklace am günstigsten Prayer Points? Der Worker überschreibt `fightsOf` und liess dabei die gesuchte Art (`kind`) weg. Darum fand die Suche nie eine Quelle, und weil sie erst nach einigen Treffern aufhört, rechnete sie jedes Mal alle 784 Kämpfe durch. Mit der Art braucht sie 0.02 statt 15.7 s. Dieselbe Lücke traf im Mod Kills mit einer bestimmten Waffe, die Hälfte des Signet Rings und Slayer Coins aus Aufgaben (Monster ausserhalb der Slayer-Gebiete). `roughly` ordnet die Knochensorten ausserdem nach einer schnellen Schätzung und hört auf, sobald eine Sorte sicher teurer ist.
- **Lehre:** Wer eine Methode im Worker überschreibt, muss alle Argumente weitergeben. Ein CPU-Profil des echten Workers (`ev/qprof.sh`, `prof4.py`) zeigte es sofort, die Testprogramme mit dem Kern allein nie.
- **`restyle` (p35c, p37a, p37f):** Ein langer Kampf nimmt den Stil eines Kampfskills, der erst später trainiert wird. Bis p35 glich immer der nächste spätere Kampf dieses Skills aus, oft mit einem langsamen Gegner (20 h Giant Crab wurden mit 40 h Turkul Giant ausgeglichen), und der Versuch fiel durch. Jetzt drei Möglichkeiten: gar kein eigener Ausgleich (der letzte Kampf des Skills wird länger, was vorher ein Level braucht, meldet sich selbst), derselbe Kampf später, oder wie bisher. Dazu werden Kämpfe mit fester Dauer zuerst zu Kämpfen bis zur erreichten XP (`bouts`), sonst werden sie nicht kürzer, wenn ein anderer ihre XP übernimmt. Gemessen an fünf fertigen Plänen für Attack, Strength, Defence, Hitpoints 90 (218 bis 236 h): 3.0 bis 8.3 h kürzer, vorher 0.4 bis 1.4 h. Gespeicherte Pläne: all99 1'502.4 -> 1'490.6 h in 20 s, all99m 6'077.7 -> 6'071.4 h, item_Slayer_Platebody_Master 975.0 -> 972.1 h, pray99 263.5 -> 262.0 h. Darum läuft der Zug auch bei Zielen mit einem einzigen Kampfskill, sobald der Plan in zwei Stilen kämpft.
- **`zeal` (p37c, p37e):** Lange Kämpfe mit anderen Gebeten, Tränken oder Tablets, nach Hoffnung geordnet: ersparte Zeit weniger rund 0.05 s je Gebetspunkt (spät im Plan kommen die Punkte aus den Slayer Coins der Kämpfe). Zufällige Wechsel fanden das in 100 s oft nicht (53 h Giant Crab ganz ohne Gebet). Fünf fertige Pläne: 1.8 bis 3.7 h kürzer in 3 bis 8 s. Läuft bei jedem neuen besten Plan kurz mit, höchstens ein Zehntel der Zeit.
- **`rival` (p37i, p37j): ein anderer Gegner für lange Kämpfe.** Die Suche wählte Gegner mit den Preisen vom Start, und dort ist Essen teuer. So blieb sie bei Giant Crab (trifft kaum, 100 Tausend XP je Stunde), auch wenn später Essen für tausend Stunden in der Bank liegt und Furious Horned Elite 180 bis 280 Tausend bringt. Jetzt wird jeder lange Kampf mit allen Gegnern desselben Stils verglichen; Essen und Slayer Coins, die bis zum Schluss niemand braucht, kosten nichts, sonst eine Slayer Coin 0.08 s und ein Gebetspunkt 0.05 s. `dine` gibt dem neuen Kampf das übrige Essen. An drei fertigen Nahkampf-Plänen des echten Workers (224 bis 235 h): 3.0, 9.3 und 13.8 h kürzer in je 8 s; all99m_over 4.6 h, all99m 3.5 h, all99 0.8 h.
  In "+ Masteries 99" bleibt Giant Crab trotzdem meistens richtig: Der Plan braucht 9.4 Millionen Slayer Coins (3.1 Millionen für Cyclops-Tablets, 2 Millionen für Resupply-Packungen, der Rest für Necromancer-Ausrüstung und Agility), und die gibt vor allem Giant Crab.
- **Welche Gegner kommen überhaupt in Frage (p37m)?** Die erste Fassung von `rival` rechnete für jeden neuen Plan 40 lange Kämpfe gegen je 133 Gegner Schlag für Schlag durch: 4.2 s Rechenzeit, bevor der erste Versuch begann. In `strive` bekam der Zug nur 1 bis 2 s und kam darum NIE zu einem Versuch. Jetzt ordnet eine grobe Schätzung die Gegner je Stil und Level-Bereich (`near_`, bleibt für alle Pläne), genau gerechnet werden nur die besten 12, und der Preis fehlenden Essens wird erst für die besten 12 Vorschläge nachgeschlagen. LEHRE: Bei jedem Zug mit Vorauswahl messen, wann der ERSTE Versuch beginnt (`rvt2.js`), nicht nur, was er nach 8 s findet.
- **`fray` (p37n): die vier Kampf-Züge der Reihe nach (`rival`, `restyle`, `zeal`, `ration`), bis vier hintereinander nichts mehr finden.** Jeder öffnet etwas für die anderen. An vier fertigen Plänen des echten Workers (Attack, Strength, Defence, Hitpoints 90; 215.6 bis 236.8 h) in je 30 bis 50 s auf 201.4 bis 211.2 h; der beste Wert eines Workers davor war 214.5 h. Läuft in `strive` nach dem ersten `forgo`, danach bei neuen besten Plänen mit begrenztem Anteil der Zeit (`thrives`, p37o: Arbeiten, die bei jedem neuen besten Plan laufen, bekommen wenig Zeit, solange sie weniger bringen als die anderen).
- **`restyle` probiert zuerst, was sich lohnt (p37p):** Defence zu Strength fand in 0.6 s 4.8 h, Strength zu Defence in 1.7 s nichts. Wer härter trifft, trainiert danach alles schneller; Defence spart nur Essen.
- **Kampf-Schätzungen (p38a, p38b):** In Nahkampf-Zielen gingen 60 bis 80 % der Rechenzeit in SCHÄTZUNGEN von Kämpfen, davon mehr als die Hälfte in `rank` (welche Gegner einer Slayer-Stufe lohnen, für jedes Gebet und jedes Ausrüstungsstück neu). Für Schätzungen (`this.blur`) gilt jetzt die Reihenfolge ohne Gebete bei ungefähr diesen Leveln, die Level werden gerundet (Angriff und Stärke auf 5, Defence und Hitpoints auf 8), und die Ausrüstung wird nicht für jedes Gebet neu gesucht. Wie ein Plan SPIELT (`blur` 0), ist davon unberührt. In 16 s 133 statt 59 Reparaturen. Echter Worker nach 100 s CPU, vier Startwerte: 214.4, 214.1, 214.6, 214.7 h (vor `rival`, Kern 37v: 234.0, 235.6, 231.5 h); die Läufe liegen jetzt auch viel näher beisammen. Werkzeug: `rvk.js` (welcher Teil des Schlüssels macht Kämpfe neu, und wer fragt danach).
- **`ration` auch in kurzen Zielen (p37h):** Das Verteilen von Gebetspunkten und Tränken auf alle Kämpfe zugleich lief nur bei langen Plänen (`grind`). An drei fertigen Worker-Plänen brachte es je rund 5 h in einer Sekunde. Jetzt auch in `strive`, bei jedem neuen besten Plan.
- **Was bleibt liegen? (`left.js`, js/lab/tools):** spielt den letzten Plan eines Worker-Laufs und lässt jede Art von Arbeit einmal frisch darauf los. Was dort noch Stunden findet, kommt im Worker zu selten dran. So wurden `ration` und `rival` gefunden.
- **Phasen tauschen (`permute`, js/lab/tools/prm3.js): ohne Nutzen.** Ein ganzer langer Schritt samt Vorbereitung vor einen früheren gestellt, geordnet nach dem, was die Level versprechen. Vor `restyle` und `zeal` 0 bis 2 h, danach nichts mehr. Ein Versuch dauert bis 1 s, weil vorne Slayer-Level und Ausrüstung fehlen.
- **Wie der Unterschied gefunden wurde:** Ein Lauf ergab 218 h, die anderen 232 bis 236 h. `rts.js` zeigt je langem Schritt Skill, Level und XP je Stunde: Der gute Plan trainierte Strength vor allem anderen (64 bis 92 Tausend XP je Stunde statt 51 bis 55 Tausend mit Attack bei Strength 70) und betete in jedem langen Kampf.
- **Wo der Kredit in die Irre führt:** Teile, die sich Material teilen. Woodcutting, Firemaking, Fletching 99: Auf Kredit sieht Firemaking zuerst am besten aus (348 h), nach fünf Sekunden Suche bleiben 346 h. Woodcutting zuerst sieht mit 372 h schlechter aus, wird aber zu 328 h, weil die Baumstämme für die anderen beiden dann schon da sind und ganze Schritte wegfallen. Was ein Anfang wert ist, zeigt sich erst, wenn das Überflüssige weg ist.
- **`foremost(runs)` (p35h):** "Hersteller zuerst". Gezählt werden die Sekunden, die ein Teil allein gespielt an den Skills der anderen Teile arbeitet; die Reihenfolge, bei der am meisten davon schon erledigt ist, kommt mit in den Vergleich.
- **`derby(lists, secs, say)` (p35h):** Mehrere Anfänge treten gegeneinander an: die besten Reihenfolgen und die Liste ohne je einen Teil (die Reparatur ergänzt ihn mit dem, was dieser Charakter hat). Jeder wird spielbar gemacht und kurz gesucht (`strive`), die bessere Hälfte bekommt noch einmal so viel Zeit, bis einer übrig ist. Die anderen bleiben als Seitenlinien erhalten.
- **Truhen als Ziel (p36a):** Was für Kämpfe ausgerechnet ist, gilt für den ganzen Prozess. Eine Truhe wird sonst sofort geöffnet, ausser sie ist selbst das Ziel. Lief im gleichen Prozess vorher ein Ziel mit dieser Truhe, sah das nächste Ziel deren Einträge (Hall of Wizards mit einem Schritt "bis die Magic Chest da ist", der allein nie endet). Die Truhen der Ziele gehören jetzt zum Schlüssel. `sync.js` nimmt von zwei Plänen den kürzeren, ohne ihn zu spielen. Damit der falsche Plan nicht zurückkommt, nennt `least` in `js/flags.json` je Ziel die Sekunden, unter denen ein Plan als falsch gilt (Hall of Wizards 14'300 s).

## Preise schätzen kostet weniger (p36b, p36c, 25.12.2026 abends, für Mod 0.5.16)

- **Befund:** Bei Zielen mit mehreren Skills gingen 30 bis 40 % der Rechenzeit in `estimate()`, das für einen Spielstand die Preise aller Items ausrechnet (100 bis 280 ms je Aufruf). Jede Reparatur fragt mehrmals danach.
- **p36b:** Die bis zu 14 Runden über alle Rezepte laufen jetzt auf kurzen Zahlenlisten, Rezepte ohne geänderten Preis werden übersprungen, und die Runden enden, sobald sich nichts mehr ändert. 72 Spielstände verglichen: jeder Preis gleich. Die Hälfte des Signet-Rings wird nur noch ausgerechnet, wo die Quelle überhaupt in Frage kommt.
- **p36c, `quote(st, far, near)`:** Preise eines Stands gelten auch für fast gleiche Stände (Gesamt-XP höchstens 8 % verschieden, kein Skill mehr als dreimal so weit). Die letzten 12 Preislisten bleiben liegen. Was über Kämpfe herausgefunden wurde (`live_`), gehört jetzt zur Preisliste und geht nicht mehr bei jedem Wechsel verloren.
- **Ergebnis:** Woodcutting mit Firemaking und Fletching 9.2 -> 12.5 Reparaturen je Sekunde, vier Kampfskills 4.3 -> 4.8.

## Gleiche Rechenzeit statt gleiche Uhrzeit (`kkoc.js`, `seedsc.sh`)

Ein Suchlauf von 60 s ist auf einem ausgelasteten Rechner viel weniger wert als auf einem freien, und Vergleiche zweier Fassungen waren darum oft nur ein Vergleich der Auslastung. `kkoc.js` ersetzt im Worker `Date.now()` und `performance.now()` durch die verbrauchte CPU-Zeit. Danach hängt ein Ergebnis nur noch von der Startzahl ab. Ein einzelner Lauf sagt trotzdem wenig: Dasselbe Ziel endet je nach Startzahl um mehrere Prozent verschieden.

## Was ein Teil für die anderen öffnet (`fitout`, p36e)

- **Befund:** Mining und Smithing 99 endete nach 90 s mal bei 151 h, mal bei 168 h und blieb dort. Der gute Plan bringt Mining zuerst auf 99, kauft das Mining Skillcape und holt danach die Kohle doppelt so schnell. Der schlechte sammelt die Kohle vorher und trainiert Mining ganz am Schluss. Dazwischen liegt kein einzelner Schritt, der hilft. Kein gespeicherter Plan für ein einzelnes Ziel kennt das Skillcape, weil es dort nichts mehr nützt.
- **`fitout(genes)`:** Die Liste mehrerer Teile wird auf Kredit gespielt. Was dann an einer Stelle offen steht (Level erreicht) und späteren Schritten mehr Zeit spart, als es kostet, wird dort gekauft. Mining zuerst: 164 h nach 11 s statt 188 h nach 30 s.
- **Ohne Nutzen (nicht nochmals): `mingle`.** Ein kleines lineares Programm, das alle Schritte eines Sammel-Skills zugleich neu mischt (welche zwei Erze zusammen, wie lange), damit Material und XP am schnellsten zusammenkommen. Versprochen 19 bis 26 h, nach der Reparatur länger als vorher: Die Ausbeute einer Aktion hängt davon ab, wie lange sie vorher schon trainiert wurde (Mastery), und das sieht ein lineares Programm nicht.

## Der erste Entwurf: Preise vom Zeitpunkt statt vom Start (p36g bis p36n, 25.12.2026 abends, für Mod 0.5.16)

- **Befund:** Fehlt in einer Liste von Plänen ein Teil (Smithing 99 ohne Vorlage, Summoning von 75 auf 90), baut ihn die Reparatur selbst. Diese ersten Entwürfe waren oft doppelt so lang wie nötig, und die Suche danach holte das in einer Minute nicht auf. Ob ein Anfang im Vergleich (`derby`) gewinnt, hing damit an Zufällen des ersten Entwurfs statt an der Reihenfolge.
- **Vorgehen (`jump.js`):** Direkt nach der ersten Reparatur alle einzelnen Änderungen probieren und die grössten Gewinne anzeigen. Ein Gewinn von vielen Stunden mit einer einzigen Änderung ist immer ein falscher Preis, kein Pech der Suche. `trnl.js` und `trc.js` zeigen dann, was die Preise von jeder Quelle halten.
- **Tablets (p36g, `tabs` in `earners`):** Welche Aktion Tablets am besten verbraucht, stand einmal am Start fest (Shark ab Fishing 73, obwohl der Schritt mit Fishing 90 beginnt). Jetzt wird es am jeweiligen Stand ausgerechnet, je Skill die drei besten Aktionen. Summoning 75 bis 90: 95 statt 152 h.
- **Weniger Zufall bei langen Schritten (p36h):** `trainer` wählt lange Trainingsschritte mit `pickLong`.
- **Skills, die ihr Material selbst herstellen (p36j, p36k, `homemade`, `skilled`):** Smithing, Fletching und Runecrafting. Für jeden Abschnitt gelten die Preise der Level, bei denen er beginnt, mit allen Masteries auf mindestens 60. Bei Mastery 1 sieht ein Gold Bar für Smithing 90 bis 99 besser aus als ein Mithril Platebody (0.167 gegen 0.210 s je XP), bei Mastery 60 ist es umgekehrt (0.117).
- **Was ein langer Schritt wirklich braucht (p36l, `really`):** Bestellt wurden 657'000 Iron Bars, 288'000 genügten, weil das Schmelzen selbst Smithing-XP gibt und Boni Material sparen. Bei Bestellungen ab 20 min wird der Schritt jetzt mit unbegrenztem Material gespielt und gezählt, was er verbraucht.
- **Agility (p36m):** Wie weit der Parcours ausgebaut wird, entschied je Platz ein Zufall von 30 %. Jetzt entscheidet die Zeit: Kosten des Hindernisses gegen den Weg zum Ziel mit und ohne es. Agility 90 ohne Vorlage: 230 statt 562 h.
- **Frische Preise (p36n, `fitted`):** Jeder Anfang wird zweimal spielbar gemacht, einmal mit den Preisen vom Start und einmal mit denen des Zeitpunkts, an dem etwas fehlt. Der kürzere zählt. Das zweite Mal kostet 0.2 bis 1.5 s, hilft fast überall und schadet nur bei Crafting mit Runecrafting (darum beide).
- **Grosse Mengen (p36o, `scaled`, `bulk`):** Im Preis eines einzelnen Stücks ist der Weg zu einem noch gesperrten Material auf eine kleine Menge verteilt. 34'000 Mole-Tablets wurden darum aus 58'000 Copper Ore gemacht (45 h), weil Mithril bei Mining 10 teuer aussah. Bei Schritten über 1 h zählt der Weg (Mining 50: 3 h) jetzt einmal für die ganze Menge, zwei Stufen tief. Crafting mit Runecrafting, ein Teil fehlt: 393 -> 273 h.
- **Was am Schluss liegt, zuerst (p36s, `fromstock`):** Fehlt am Ende des Plans noch ein Skill, braucht niemand mehr, was in der Bank liegt. Der neue Teil verbraucht zuerst das (Yew und Redwood Logs von Woodcutting 99 für Fletching und Firemaking), je Level-Abschnitt das Beste. Woodcutting mit Firemaking und Fletching, ein Teil fehlt: 426 bis 505 -> 398 bis 423 h, Pläne ein Level tiefer 431 -> 386 h.
- **Nur einmal reparieren, was vollständig ist (p36p, `entire`):** Bringt eine Liste jedes Ziel schon selbst zu Ende, fehlen ihr nur Kleinigkeiten, und frische Preise ändern nichts. Dann genügt der erste Durchgang (spart 0.2 bis 1.5 s je Anfang).
- **Ergebnis, erste Reparatur allein** (sechs Ziele mit zwei oder drei Skills, je alle Anfänge, Mittel aus drei Startzahlen, geometrisches Mittel über 43 Fälle): 342 -> 297 h mit den Preisen vom Start, 271 h mit frischen Preisen. Einzelne Fälle: Smithing 99 fehlt 560 -> 262 h, Agility 90 fehlt 562 -> 201 h, Fishing und Cooking 99 ohne jede Vorlage 496 -> 268 h, Woodcutting mit Firemaking und Fletching ohne Vorlage 888 -> 636 h.
- **Noch falsch:** Mole-Tablets aus Tin Ore statt aus Mithril (70'000 Stück, die Menge zählt nicht mit), keine Pickaxe vor langem Mining, und ohne Vorlage weiter Iron Platebodies bis Smithing 99.
- **Lehre:** Ein erster Entwurf, der 30 % zu lang ist, ist ein Preisfehler, und den zu beheben bringt mehr als jede Auswahl unter Anfängen. Preise gehören zum Zeitpunkt des Bedarfs (Level, Masteries), nicht zum Start.

### Sechs Anfänge, und die gespeicherten Pläne ein Level tiefer (Vorlage pmc48)

- Der Worker lässt für mehrere Ziele bis zu sechs Anfänge gegeneinander antreten: beste Reihenfolge auf Kredit, dieselbe mit den gespeicherten Plänen ein Level tiefer (Astrology 95 statt 99: das letzte Stück ergänzt die Reparatur mit dem, was die anderen Teile schon gebracht haben), umgekehrte Reihenfolge, die Liste ohne je einen Teil, Hersteller zuerst. Der zweite Arbeiter beginnt mit den übrigen.
- Welcher Anfang gewinnt, ist von Ziel zu Ziel verschieden (je rund 20 s allein gemessen): Mining mit Smithing Reihenfolge auf Kredit, Crafting mit Runecrafting ohne Crafting, Astrology mit Summoning und Agility mit Herblore ein Level tiefer, Magic mit Prayer und Ranged die Reihenfolge Magic, Prayer, Ranged. "Hersteller zuerst" gewann nie allein.
- **Im Vergleich keine eigenen Starts (p36n):** `strive` begann in jedem Anfang noch bis zu vier Pläne von Grund auf. In den wenigen Sekunden, die ein Anfang bekommt, ging damit das meiste verloren. Eigene Starts kommen jetzt erst beim Sieger.
- **Zuerst aufräumen (p36q):** Die erste Reparatur bestellt Material für Schritte, die sie später ändert (43'000 Yew Logs zu viel, 21 h). `excess` läuft darum sofort nach jeder ersten Reparatur (höchstens 0.6 s).
- **`leavings` (p36r):** Was bis zum Ende niemand braucht, ersetzt das Material eines anderen Rezepts desselben Skills. Für jeden längeren Trainingsschritt zählt seine Zeit samt der Zeit, die sein Material gekostet hat, gegen alle Rezepte, deren Material frei herumliegt. Das Sammeln davor wird entsprechend kleiner. Woodcutting, Firemaking, Fletching 99: 375 -> 314 h in 4 s statt 350 h.
- **`outfitting` (p36r):** Werkzeuge und Boni für die längsten Schritte sofort nach dem Zusammensetzen. Ein Teil, den die Reparatur ergänzt, kennt sie nicht (Dragon Axe vor 60 h Redwood: 15 h).
- Beides fand die Suche vorher auch, aber nur mit Glück nach 5 bis 15 s. Gemessen mit `jump.js`: Fast alle Gewinne über 5 h in den ersten 20 s waren einer dieser drei Fälle. `fm.js` vergleicht Abläufe für die ersten Sekunden (Mittel über alle Anfänge eines Ziels).
- **Wo die beiden laufen (p36t):** Im Vergleich der Anfänge bekommt der erste Moment 15 % `leavings`, 20 % `outfitting`, 25 % `forgo` und 40 % `strive`. Danach stehen beide zuvorderst in der Arbeitsliste von `strive`. In `grind` nicht: An den gespeicherten Plänen All Skills 60 bis 99 fand `leavings` nichts.
- **Skillcape zuerst (p36u, `capes`):** Ein Cape oder Werkzeug, dessen Level erst spät im Plan erreicht wird, sah kein Suchzug: `tardy`, `invest`, `hoist` und `quest` prüfen am Block, ob das Level schon da ist. Für jeden langen Schritt, der etwas anderes zum Zweck hat als diesen Skill, zählt jetzt, was das Teil sparen würde. Lohnt es sich, zieht der Zug das Training dieses Skills davor (mit und ohne die Geldschritte desselben Skills, deren XP danach nichts mehr wert wäre). Mining mit Smithing: Mining 99 vor 160'000 Coal, 168.4 -> 164.5 h.
- **Handschuhe für lange Schritte (p36w, p36x):** `vends` bot Packungen nur Blöcken an, die gar keine Handschuhe hatten. Ein Block mit 31 Packungen für 6 seiner 59 h bekam nie mehr. Jetzt zählt die Zeit ohne Ladungen. Dazu legte die Reparatur für jede Packung einer Reihe einen eigenen Geldschritt an, 144 Packungen brauchten mehr Reparaturen als erlaubt. Jetzt deckt ein Geldschritt die ganze Reihe. Mining mit Smithing: 168.4 -> 154.1 h in 3 s, das war der Unterschied zwischen guten und schlechten Läufen.
- **Wie man so eine Lücke findet:** zwei Pläne desselben Ziels nebeneinander (`cmpcap.js`, `sumw.py`: Stunden je Aktion und Käufe je Sorte). Was der gute hat und der schlechte nicht, zeigt den fehlenden Suchzug.
- **Im ersten Moment `strive` statt `brush` (p36v):** in `derby`, gemessen mit `fm2.js` an sieben Zielen mit je sechs Anfängen: im Mittel 0.7 % kürzer (2.5 % kürzer bis 1.3 % länger) in weniger Zeit. Ganze Läufe über 100 s, je drei Zufallszahlen: Agility/Herblore 183.9 statt 187.2 h, Crafting/Runecrafting 227.6 statt 232.4 h.
- **Ein halber Zug mindestens (p37d):** Dauerte die erste Reparatur einer Liste länger als ihr Zug, bekam sie gar keinen ersten Moment und verlor gegen aufgeräumte Listen.
- **Der erste Plan erscheint früher (p36y, Vorlage pmc49):** Alle Listen wurden zusammengesetzt (`fitout`, je rund 1 s), bevor die erste spielbar gemacht wurde, und gezeigt wurde sie erst nach dem zweiten Durchgang mit frischen Preisen. Jetzt entsteht jede Liste, wenn sie dran ist, und die erste wird gezeigt, sobald sie aufgeht. Rechenzeit bis zum ersten Plan: drei Ziele 7 statt 15 s, vier Kampf-Ziele 11 statt 22 s.
- **Der erste Moment kennt auch Handschuhe und Kämpfe (p39b):** je Anfang 10 % `leavings`, 10 % `outfitting`, 15 % `vend`, 20 % `fray`, 20 % `forgo`, der Rest `strive`. Gleich viel Rechenzeit, sechs Anfänge je Ziel (`fm3.js`): Nahkampf -3.1 %, Mining/Smithing -2.7 %, Slayer 80 + 5M GP -2.2 %, Magic/Prayer/Ranged -1.5 %, Crafting/Runecrafting +1.2 %. Vorher bekam `vend` höchstens 6 % der Zeit, bis es etwas fand (`thrives`), und Mining/Smithing lag darum 68 s lang 10 % zu hoch. Bei einzelnen Zielen gibt es keinen solchen Vergleich; dort bekommt `vend` jetzt in jedem Fall 4 s, bevor sein Anteil vom Erfolg abhängt (p39j): Smithing 80 nach 25 s 46.4 statt 51.7 h.
- **Aussichtslose Anfänge fallen sofort weg (p39c, p39e):** Jede weitere Liste wird zuerst roh spielbar gemacht (rund 0.5 s, ohne `fitout`); was dann 35 % hinter dem besten Anfang liegt, ist weg. Vorher kostete jede solche Liste 8 bis 9 s (`fitout` 1 bis 5 s, zwei Durchgänge 4 bis 5 s). Wer fertig spielbar noch 15 % zurückliegt, bekommt keinen Zug, bleibt aber als Seitenlinie. Der zweite Durchgang mit frischen Preisen läuft nur noch für Listen, die 10 bis 40 % zurückliegen: Bei den anderen brachte er 0 bis 2 % oder nichts (`fitd.js`: 45 Listen).
- **Übrige Vorlagen erst, wenn sonst nichts mehr geht (p39a):** Nach dem Vergleich der Anfänge machte `strive` weitere gespeicherte Pläne spielbar, sechs davon kosteten 21 von 27 s und brachten nichts. Jetzt erst nach sieben Arbeiten ohne Gewinn und für höchstens 6 % der Zeit. Eigene Linien (`line`) bekommen nach dem Vergleich halb so viel Zeit und `omit` höchstens 5 %, solange es nichts findet (p39g, p39h): In den Protokollen des Abends (12 Läufe zu 100 s) brachten die drei zusammen in 176 s nichts.
- **Kampf-Ziele zuerst an die Kämpfe (p39d):** Kämpft ein Plan mehr als 40 % seiner Zeit, läuft `fray` vor dem langen ersten Durchgang von `forgo`. Parallele Suchen beginnen die Runde mit verschiedenen Zügen (p39f), sonst finden alle dasselbe.
- **Parallele Suchen teilen sich die Anfänge (Vorlage pmc54):** Das Mod startet bis zu drei Suchen, und alle drei verglichen dieselben sechs Anfänge. Mit `mates` (Zahl der Suchen, vom Mod im Auftrag mitgeschickt) nimmt jede den aussichtsreichsten und dazu ihren Teil der übrigen. Ohne `mates` bleibt alles wie vorher. Messung mit `trio.sh`/`trio.py` (drei Suchen nebeneinander, der beste Plan zu jeder Zeit).
- **Erste Suchzüge direkt nach dem Aufräumen (p36f):** Bei Plänen über 100 Schritten laufen die Züge, die fast immer etwas bringen, einmal gleich nach `forgo`.

- **Kämpfe und anderes im Wechsel (p39k):** In Plänen unter 100 h zerlegte `fray` den Plan zuerst in viele Stücke, danach fanden die anderen Arbeiten weniger. Jetzt wechseln sich die Kämpfe mit den übrigen Arbeiten ab, je 2 s. Sieben Kampf-Ziele mit drei Startwerten: im Mittel 1.2 % kürzer.
- **Anfänge, denen nur Handschuhe fehlen (p39l):** Ein Anfang, der 15 bis 60 % hinter dem besten liegt, bekommt eine Sekunde `vend`, bevor er wegfällt. Bei Crafting und Runecrafting fielen Anfänge mit 255 bis 273 h so auf 230 bis 246 h.

## Material in Runden einkaufen (`parcel`, `parcels`, p39p, p39q, 26.12.2026, für Mod 0.5.16)

- **Befund:** Ein langer Schritt bezahlte sein ganzes Material auf einmal. Für Crafting 63 bis 87 kaufte der Plan 74'000 Green Dragonhide für 14.4M GP und brauchte dafür vorher 15 h Herblore Potions. Die Bodies daraus sind aber überzählige Ausrüstung und dürfen verkauft werden, sie bringen mehr, als das Leder kostet (721'000 gegen 583'000 GP je Stunde).
- **`parcel` (planner.js, in der Reparatur):** Fehlen GP für Material und bringt die Ware mindestens 40 % des Preises zurück, kauft der Plan nur, wofür das Geld reicht (mindestens so viel, dass höchstens etwa acht Runden daraus werden, und nie weniger als 20 min Arbeit), stellt her, verkauft und kauft weiter. Ein Kauf für mehrere Schritte wird geteilt, einer, der erst später gebraucht wird, rückt vor den Schritt, der ihn braucht. Das Geld für einen Kauf kommt nie aus einer Aktion, die denselben Kauf voraussetzt.
- **`parcels` (search.js, Zug `r` in `vends`):** In fertigen Plänen werden alle Geldschritte zugleich so weit kürzer, wie das Guthaben und das noch gebundene Material es erlauben (Reserve 8 oder 25 % des höchsten Standes, der teuerste Geldschritt zuerst), und die Guthaben-Ziele aller späteren Geldschritte sinken um denselben Betrag. Bereits geteilte Schritte werden vorher wieder zusammengelegt. Einzeln ging es nicht: Teilt man nur einen Einkauf, braucht der nächste dasselbe Geld wieder. Alle Geldschritte ganz zu streichen war falsch (269 statt 217 h), die kleinen frühen bezahlen Werkzeuge.
- **Ein paar Prozent GP fehlen (p39t):** Im Spiel liegt das Guthaben nie genau beim Erwarteten. Fehlt vor einem Einkauf wenig (bis etwa 40 %), kauft der Plan, was geht, macht weiter und kauft den Rest danach, statt für ein bis zwei Minuten etwas anderes für Geld zu tun. Geprüft mit `gpless.js` an einem Plan mit 35 Runden: bei 2 % und bei 10 % weniger GP vor jedem Einkauf bleibt der Plan gleich lang.
- **Ergebnis:** Crafting und Runecrafting 99 in 0.3 s von 231.2 auf 216.6 h, nach 75 s Suche 206.7 h (bester Wert davor 222.5 h). Gespeicherte Pläne mit je einem Zug: Crafting 90 45.9 auf 41.9 h, Crafting 80 27.6 auf 23.6 h, Crafting 70 14.8 auf 13.1 h.

## Training verdient nebenbei Geld, auch mit Tablets und für das GP-Ziel (p39u, p39v, 26.12.2026, für Mod 0.5.16)

- **Befund:** "Multi Tree + 1M GP + Summoning 60" dauerte 23 bis 28 h. Der Plan fischte Raw Shark mit Tablets für Summoning-XP, behielt die Fische und fischte danach noch einmal so lange für Geld. `toils` erlaubte den Zug `h` (ein Trainingsschritt arbeitet eine Zeit lang für Geld) nur ohne Tablets und Tränke, und die letzten Schritte ("goal", dort wird das GP-Ziel verdient) zählten nicht als Geldschritte.
- **Jetzt:** Auch Schritte mit Tablets oder Tränken dürfen verkaufen, was sie neu herstellen (der Verbrauch bleibt gleich, alter Bestand wird nicht angerührt). Ausgenommen sind Schritte mit Feld `b`, die Vorräte für später liegen lassen müssen. In `vends` zählen die Schlussschritte bei einem GP-Ziel mit.
- **Ergebnis (drei Startwerte, 40 s):** 22.5, 17.7 und 17.4 h statt 22.9, 27.7 und 23.0 h.
- **`renounce` war zu teuer:** 10 bis 12 der ersten 40 s. Jetzt höchstens 1.5 s und 6 % der Zeit, und ein Plan ohne den Skill, der nach der Reparatur mehr als 20 % (nach `excess` 12 %) zurückliegt, wird nicht mehr poliert.

## Einen Nebenskill ganz aufgeben (`renounce`, `abandon`, `sidework`, p39m, p39r)

- **Befund:** Die schwächeren Pläne für "Slayer 80 + 5M GP" und für Crafting/Runecrafting trainierten Herblore nur für Geld, weil die gespeicherten Pläne (neuer Charakter) das so machen. In einer laufenden Partie gibt es Besseres. Einzelne Züge sehen das nicht: Das Training lohnt sich wegen der Geldschritte, die Geldschritte wegen des Trainings.
- **Der Zug:** alle Schritte des Skills fallen weg, sein Geld ist gesperrt (`barred`, auch in den Preisen), Käufe, die nur das verlorene Geld bezahlt hat, fallen einmal mit weg. Danach kurz polieren. Was bis 6 % hinter dem Plan liegt, läuft als eigene Linie weiter. In `strive` nach dem ersten Durchgang von `forgo`, im Vergleich der Anfänge als weiterer Anfang.
- **Handschuhe kosten GP, nicht Zeit (p39n):** Für Geldmethoden rechnete die Schätzung den Preis der Handschuhe zum besten Stundenlohn um. Mithril mit Mining Gloves sah bei Mining 45 nach 157'000 GP je Stunde aus, nach Abzug der Handschuhe bleiben minus 6'000. Die Reparatur kaufte darum Packung um Packung. Jetzt zählt der Preis direkt gegen den Verdienst, und ein Geldschritt läuft ohne Handschuhe weiter, wenn eine Packung mehr kostet, als sie bringt.
- **Gekauftes Material kostet keine Zeit je Stück (p39s):** Ein Kauf dauert eine Sekunde, egal wie viele Stück. Für Material, das selbst gekauftes Material braucht (Green Dragonhide = 100 GP und ein Leather), zählte die Schätzung zwei Sekunden je Stück, dadurch sahen Lederwaren als Geldmethode um fast die Hälfte schlechter aus.

## Kleinschritte am Anfang, die nicht weggingen (p40a bis p40k, Vorlage pmc56, 26.12.2026, für Mod 0.5.16)

- **Befund:** "Alle Skills + Masteries 99" zeigte in der nachgebauten Partie nach zwei Stunden 5 Raw Shrimp, 4 Shrimps, 3 Raw Beef und 2 Beef, zusammen 66 s. `clearing` nimmt solche Schritte alle auf einmal heraus und lässt die Reparatur zurückholen, was wirklich fehlt. Im Kern allein klappte das, im Worker brach die Reparatur jedes Mal ab.
- **Ursache:** Ein Kampf, der nur eigens Gesammeltes verbrauchen darf (Merker h, alles, was für einen Geldschritt gesammelt wird), brauchte 1 HP Essen. `larder` legte dafür Essen an, aber ohne den Merker h. Es ging in den Bestand, den dieser Kampf nicht sieht. Also fehlte wieder ein Stück, und so weiter, bis die Zahl der Reparaturen aufgebraucht war. Jetzt trägt der neue Schritt den Merker auch (p40b), und isst ein anderer Schritt dazwischen von derselben Sorte, kommt das Essen direkt vor den Kampf (p40a).
- **Essen für fast nichts (p40c):** Unter 300 HP zählt der Preis hier und jetzt. Ein Seahorse, von dem der Plan später Tausende hat, sah gratis aus und brauchte zuerst eine Message In A Bottle (6 h Fischen).
- **Geldschritte, die selbst Kleinschritte nach sich ziehen (p40c):** Beim Aufräumen wird ein Geldschritt der ersten zwei Tage, der isst oder etwas verbraucht (MAN bestehlen, 12 min), durch den besten ersetzt, der nichts braucht (Raw Shark), wenn das kaum länger dauert.
- **Zeitpunkt (p40d):** Das Aufräumen war die zweite Arbeit der Dauersuche. Bei langen Zielen dauern die ersten Versuche (`refit`) aber bis 100 s, es kam also erst nach Minuten dran. Jetzt läuft es am Ende von `refit`.
- **Auch winzige Trainings- und Geldschritte (p40e, `folded`):** Trainingsschritte unter 2 min in den ersten 48 h (Headless Bolts 5 s bis Smithing 24, Iron Battleaxe 26 s bis Smithing 25, je ein neuer Bankplatz) übernimmt der Schritt desselben Skills davor (er geht so viel weiter), sonst der gleich danach, wenn seine Anforderungen schon erfüllt sind. Geldschritte unter 4 min (3 s fischen für eine Iron Pickaxe) übernimmt der Geldschritt davor, wenn er je Stunde mindestens 70 % so viel bringt; alle Geldziele dazwischen steigen um denselben Betrag. Zeitschritte von wenigen Sekunden fallen weg. Zuerst das (eine Reparatur), dann die Sammelschritte (`specks`, eine zweite), jedes für sich angenommen oder nicht. "Alle Skills 99": 12 Schritte weniger, Plan 50 s länger. "+ Masteries 99" mit Overflow: 5'894.91 -> 5'894.50 h.
- **Wieder und auch in kurzen Zielen (p40f):** `grind` räumt nochmals auf, wenn neue Kleinschritte dazugekommen sind (`outset` stellt den Anfang eines anderen Plans davor, Zähler `S.tiny`). `strive` legt winzige Schritte zusammen, sobald der Plan eine Weile nicht besser wurde (nur `folded`, höchstens 2 bis 10 % der Zeit).
- **Kleine Geldschritte ohne Vorgänger (p40h, `odd`):** "Alle Skills 60" begann mit 51 s Raw Shrimp, 14 s Shrimp, 19 s MAN für 1'001 GP. Ein Geldschritt unter 4 min, der isst oder etwas verbraucht und keinen Geldschritt vor sich hat, wird durch die beste Quelle ersetzt, die nichts braucht (6 s Raw Shark).
- **Zwei Anfänge hintereinander (p40i):** `outset` stellt den Anfang eines anderen Plans vor den ganzen Plan. Fertiges Training dauert danach 0 s, die Geldschritte des alten Anfangs und Training, das nebenbei verdient (Ende 'sec' mit eigenem Merker), spielten aber nochmals. Solche Schritte gehen jetzt bis 4 min in einen früheren Geldschritt, vorher nur bis 1 min. "+ Masteries 99" mit Overflow: 60 statt 82 Schritte in den ersten 48 h.
- **Futter für einen Geldschritt, den es nicht mehr gibt (p40k):** "Alle Skills 60" begann trotz allem mit 54 s Raw Shrimp und 14 s Shrimp: fünf Shrimps für einen Diebstahl, der das erste Geld bringen sollte. Das Geld kam inzwischen aus Raw Fanfish, der Diebstahl war weg, die Shrimps blieben. Jetzt fällt weg, was für einen Geldschritt gemacht wurde (h: 1), wenn bis zum nächsten verdienenden Schritt keiner davon etwas verbraucht. Ketten werden vom Ende her verfolgt. "Alle Skills 60": 130.9 h statt 133.8 h, der Plan beginnt mit Astrology.
- **Ohne Nutzen (p40j):** `sift` über die ersten 3 bzw. 12 Stunden als eigene Arbeit in `strive`. Braucht 3 bis 7 s je Plan, bis es etwas findet, im echten Worker kein Unterschied.
- **Nutzlose Käufe (p40g, in `idle` und `folded`):** Ein Teil des Agility-Kurses, den ein anderer am gleichen Platz innert 15 min ersetzt (Rope Climb, 17 s später Cargo Net: je 10'000 GP für nichts, in "Alle Skills 99" zweimal). Das passiert, wenn der Plan einer neuen Spielfigur auf eine laufende Partie übertragen wird: Was dazwischen trainiert wurde, ist schon erledigt, der Kauf bleibt stehen. Dazu Handschuh-Packungen und Material aus dem Laden, die am Ende übrig sind. `excess` nimmt alle zusammen heraus, bevor es einzelne Sammelschritte versucht. Zählt nur, wenn danach noch ein Geldschritt kommt: Am Ende langer Pläne liegen Hunderte Mio. GP herum, dort kostet Verschwendung keine Zeit.
- **Anzeige (pmc55, pmc56):** Ein Schritt, der weniger sammelt, als eine einzelne Aktion verbraucht, wird für das Spiel auf eine ganze Aktion verlängert. Gemeint war der nächste Verbraucher, genommen wurde irgendein späterer: 4 Shrimps bei Stunde 2 wurden zu 50, weil ein Tablet bei Stunde 802 fünfzig Stück braucht. Jetzt zählt nur der nächste, und nur, wenn die Sorte bis dahin nicht noch einmal hergestellt wird.
- **Lehre:** Scheitert ein Suchzug im Worker und klappt im Kern allein, die Folge der Reparaturen ausgeben (`rnc3.js`: jeder Aufruf von `fix` und `larder` mit dem, was fehlt, und dem, was eingesetzt wurde). Eine Zahl, die in jeder Zeile um 1 wächst, ist die Ursache.

## Sehr grosse GP-Ziele (js/grounds.json, 26.12.2026, für Mod 0.5.16)

- **Befund:** Red Party Hat (2'147'483'647 GP) stand bei 1'014 h, gebaut auf Herblore Potion IV (2.3M GP/h). `bases.js` bewertet Geld mit dem Preis am Start, darum kam nie ein Anfang infrage, dessen Geldquelle erst nach 250 h Training gut wird.
- **Lösung:** zuerst Thieving 99 samt Masteries (Troll, Fisherman, Assistant Cook, Marauder, Golbin), Jester's Hat, Handschuhe, Skillcape und Ring of Wealth, etwa 262 h, bis dahin 294M GP nebenbei. Danach Court Jester mit 8.34M GP/h. Ergebnis 484.65 h, ein zweiter Lauf mit anderem Zufall 493.5 h. Raten mit `skill_check.js` gegen den Spielcode verglichen: 15 Stände, 0 Abweichungen.
- **Grenze:** Bis etwa 500M GP bleibt Herblore besser (100M in 101 h, 300M in 192 h).
- **Im Worker:** `ground()` nimmt für ein GP-Ziel die Anfänge der nächstliegenden Menge aus js/grounds.json. Für 1'000M und 2'147M stehen dort jetzt die ersten 1'246 Blöcke des Party-Hat-Plans. Nachgebaute Partie, 60 s: 1'000M GP 345.4 h statt 559.3 h, 2'147M GP 491.8 h statt 847.1 h, 500M GP 284.9 h.
- **Methode (`gpx.js`):** einen starken fertigen Plan vor das Ziel stellen und `strive` 60 s laufen lassen. Lohnt sich bei jedem Einzelziel, dessen Plan auf der falschen Sache aufbaut. `mshare.js` zeigt, wie viel Zeit ein Plan für Geld braucht, `rate.js` die GP je Stunde eines Blocks und die besten Quellen an dieser Stelle. 39 weitere Pläne mit über 30 % Geldzeit angesehen: dort hilft der Umweg nicht.

## Alter Bestand in Geldschritten (p41a, 26.12.2026, für Mod 0.5.16)

- **Befund (`stock_check.js`):** Zwei gespeicherte Pläne machten mit Item Alchemy III Geld aus Fundstücken, die nicht für Geld gesammelt waren (66 Antique Vases in "+ Masteries 99", ein Amulet of Fishing in "Summoning + Masteries 99"). Die Vasen braucht im Spiel noch eine Township-Aufgabe (5'000 Stück).
- **Ursache:** Ein Geldschritt sieht den zurückgehaltenen Bestand nicht (`hide`), das galt aber nur für Sachen mit unbegrenztem Nutzen. Was das Spiel nur in begrenzter Zahl braucht (`enough`), war in `free` vermerkt, und der Verbrauch ging zuerst an den alten Bestand.
- **Jetzt:** Zutaten eines Geldschritts mit begrenztem Nutzen kommen nur aus dem, was für Geld gesammelt wurde, oder aus dem, was das Spiel nie mehr brauchen kann (`limited`). Betroffen waren genau diese zwei Pläne (+0.35 h und +0.09 h), alle anderen laufen auf die Sekunde gleich ab.

## Lange Kampf-Pläne: Essen (26.12.2026)

- In den längsten Item-Plänen (Ultima Godsword 787 h, Relentless Fury Gloves 1'373 h) kostet Essen 40 bis 60 % der Zeit. Es kommt aus Trout vom Raging Horned Elite, 1'000 HP (in Einheiten zu 10) in 270 bis 390 s. Andere Quellen sind nicht billiger: Whale mit Fishing 99 und Cooking 95 347 s, Lobster aus Basic Resupply (Slayer Coins vom Giant Crab) 640 bis 700 s.
- Fernkampf 99 halbiert Zeit und Essen im Water God Dungeon (27 statt 53 min je Durchgang), das Training dafür kostet aber etwa 130 h. `rearm.js` (anderer Kampfstil samt Training und Ausrüstung) fand darum keinen kürzeren Plan. Die Schätzung des Trainings war sechsmal zu tief, weil sie mit der besten Ausrüstung für Level 99 rechnete.
- `wearall.js` zeigt je Plan, welche Ausrüstung über alle Kämpfe mehr spart, als sie kostet. Meist fehlen nur Skillcapes und die Silver Diamond Necklace, zusammen 1 bis 3 %.

## Prüfstand für laufende Pläne (js/lab/tools)

- `roll.sh`: spielt einen Plan einige Stunden, plant im echten Worker neu, spielt weiter. Mit `mid16.js` und `LUCK=<Zahl>` fallen Drops und Marks zufällig statt im Mittel. Mit `mid17.js` und `PART=1` wird mitten in einem Schritt neu geplant, wie es das Spiel alle 10 min tut. Was ein Schritt ausdrücklich gesucht hat, ist danach sicher da, nur Nebenbei-Funde würfelt das Programm.
- `idle1.js`: was ein Plan herstellt und nie braucht, Block für Block mit der Zeit dafür. `cmp2.js`: derselbe Plan mit zwei Fassungen des Kerns. `diffat.js` und `diffit.js`: welche Bestände an einem Block bzw. entlang des Plans abweichen.
- Springt das Ende: `exact.js` (Rest gegen ganzen Plan, Block für Block), `agg.py` (Zeit je Aktion in zwei Plänen), `itm3.js` und `xps.js` (Stückzahl und XP entlang eines Plans), `kindsm.js` (welche Sorten am vollsten Punkt einen Platz brauchen).

## Ausrüstung für alle Kämpfe zusammen (`armour`, p42a, 26.12.2026, für die Version nach 0.5.16)

Ein Umhang oder ein Oberteil lohnt sich selten für einen einzelnen Kampf, oft aber für alle langen Kämpfe eines Plans zusammen. `armour` rechnet für jedes Stück aus, wie viele Sekunden es in allen langen Kämpfen spart (Kampfzeit plus Essen zum Preis dieses Moments), sucht den besten Zeitpunkt zum Beschaffen und passt den Plan an. Stichprobe über 16 fertige Pläne mit langen Kämpfen, je 12 s: zusammen 6'154.5 auf 6'111.8 h (0.7 %), zum Beispiel Ultima Godsword 787.1 auf 779.0 h (Attack und Defence Skillcape), Famished Potion 99 415.4 auf 411.3 h. Schwäche: Der Preis eines Stücks, das ein Gegner fallen lässt, ist die ganze Kampfzeit, obwohl dieser Kampf nebenbei trainiert. Das übernimmt `campaign`.

## Alle langen Kämpfe zusammen neu verteilen (`campaign`, p43a bis p43d, 26.12.2026, für die Version nach 0.5.16)

Befund: Sechs Läufe des echten Workers für dasselbe Ziel (Attack, Strength, Defence und Hitpoints 90, 100 s) endeten zwischen 196.9 und 212.0 h. Der Unterschied lag nicht in einem einzelnen Gegner, sondern darin, dass Kämpfe einander versorgen: Raging Horned Elite (Slayer 70) lässt etwa 1'000 Trout je Stunde fallen und eine War Axe, mit der Strength 27 % schneller geht. Holy Archer gibt mehr Erfahrung als der übliche Gegner, frisst aber viel. Giant Crab gibt die Slayer Coins, mit denen die letzten Kämpfe Essen und Knochen kaufen. Jeder einzelne Tausch (`rival`) sieht darum nach Verlust aus, erst mehrere zusammen gewinnen.

`campaign` nimmt die höchstens zwölf längsten Kämpfe (über 20 min und über 1 % des Plans), teilt sehr lange in zwei bis vier Stücke und sucht vorwärts die beste Folge von Gegnern (Strahlsuche mit höchstens 200 Zwischenständen). Mitgerechnet werden, jeweils im Vergleich zum jetzigen Plan:

- Essen: was der Gegner frisst, was er fallen lässt, was am Schluss ohnehin übrig bliebe. Fehlendes kostet seinen Preis zu diesem Zeitpunkt.
- Slayer Coins und Knochen für die Gebete (gleich behandelt).
- Ausrüstung, die ein Gegner fallen lässt und die spätere Kämpfe schneller macht, höchstens vier Stücke je Kampf.
- Material und Ausrüstung, die der jetzige Gegner fallen lässt und die der Plan später braucht (p43d). Ohne diesen Posten wollte die Suche den Fire God Dungeon ersetzen, dessen Truhen das Material für das Ultima Godsword liefern.

Die besten fünf Listen werden wirklich gebaut und repariert. Der letzte Kampf eines Plans hat ein offenes Ende (sein Ziel liegt weit über dem Ziel des Spielers), sein Ziel wird vor dem Teilen gekürzt.

Ergebnis: fertige Pläne für Nahkampf 90 in 3 bis 5 s von 211.1 auf 204.5 h, 212.0 auf 206.0 h, 210.9 auf 203.7 h, 208.4 auf 201.9 h, 196.9 auf 195.8 h, einer unverändert. Im echten Worker mit gleicher Rechenzeit (Startzahlen 5, 6, 7): 191.9, 201.7 und 196.9 h statt 198.5, 196.9 und 208.4 h. `armour` ohne `campaign` war dort schlechter (211.1, 212.0, 210.9 h), `campaign` ohne `armour` lag dazwischen (198.9 und 206.4 h für die ersten zwei), zusammen sind sie am besten. Beide laufen in `fray`, `strive` und `grind`.

Werkzeuge (js/lab/tools): cmpg.js (ein Zug auf einen fertigen Worker-Plan, mit Hoffnung und Ergebnis jedes Versuchs; FULL, FOOD und LIST zeigen, was die Vorhersage vergessen hat), campl.js (dasselbe für Pläne der Bibliothek), fighth.py (Stunden je Gegner in mehreren Plänen), foe.js, foodw.js, inblk.js.

### Nachträge zu `campaign` (p43e bis p43g)

- Lässt der jetzige Gegner ein Ausrüstungsstück als Erster fallen und tragen es spätere Kämpfe, fehlt es diesen, sobald andere Gegner an seine Stelle treten (p43e).
- 400 statt 200 Zwischenstände (p43g). 1'200 brachten nichts mehr.
- Vergleich an 110 Zufallszielen (js/lab/bench.js mit `rand110`, je 40 s, gleiche Startzahl, alter Kern js/lab/cores/41a): im Schnitt +0.14 %, 36 Ziele besser, 36 schlechter. Zwischen 10 und 40 h -0.45 %, über 40 h +0.96 % (Streuung ±1.4 %). Einzelne Ausreisser um 15 bis 35 % sind Zufall: Mit anderen Startzahlen liegen beide Kerne gleich.

## Schätzpreise für Diebe mit der Ausrüstung, die sie tragen würden (p42b)

`estimate` rechnete Thieving ohne Ausrüstung. Geld galt dadurch als 1.4- bis 5-mal zu teuer, und die Suche mied alles, was GP kostet. Jetzt gilt die beste vorhandene Ausrüstung für Geld. 16 Zufallsziele: im Schnitt 0.84 % kürzer.

## Jeden Plan als Anfang für alle anderen (js/bases.js)

`find` spielt jeden der 2'185 Pläne und schätzt von seinem Ende und von Punkten unterwegs aus, wie lange jedes andere Ziel noch dauert (Geld zum billigsten echten Geldweg des Moments). `try` stellt die besten Anfänge vor das Ziel und verbessert 30 s. Ergebnis des ersten vollständigen Laufs: 33 von 257 Plänen kürzer, am meisten Prayer Skillcape 251.5 auf 226.5 h (hinter Prayer 99), Slayer Upgrade Kit (Strong) 116.7 auf 101.4 h, Mastery Rune Crossbow Head 50 82.6 auf 68.1 h.

## Training, das sein eigenes Material bezahlt (p45a, 26.12.2026)

Das Zufallsziel "20 Mio. GP + Fishing 40" blieb in jedem dritten Lauf bei 41 bis 44 h stehen statt bei 38 h. Der Plan fischte 4.7 h Raw Shark für 809'000 GP und braute danach 11 h Fletching Potion. Deren Bowstrings (2 Stück zu 24 GP je Trank) werden während der Arbeit mit GP bezahlt. Die Tränke sind 1.76 Mio. GP wert, sie bezahlen ihr Material also doppelt. Zwei Stellen kannten den Fall nicht:

1. `toils` (darf ein Trainingsschritt nebenbei für Geld arbeiten?) schloss jede Aktion mit Zutaten aus. Jetzt sind Zutaten erlaubt, die alle während der Arbeit mit GP gekauft werden (`this.mat`). Das verstösst nicht gegen die Verkaufsregel, denn verkauft wird nur, was der Schritt selbst neu herstellt.
2. Die Züge 'h' von `vends` suchten nur Geldschritte NACH dem Training, die es ersetzen kann. Jetzt kürzen sie auch die Geldschritte davor um den Betrag, den das Training für sein Material braucht (`before`), ohne einen Kauf dazwischen zu gefährden.

Ergebnis: 12 Startzahlen, je 8 s, 38.2 bis 39.4 h (vorher 38.8 bis 44.0 h). Von 198 gespeicherten Plänen mit solchen Schritten wurden 63 kürzer, am meisten Mastery Alchemists Bag 50 (45.6 auf 38.2 h), Mastery Salamander 50 (64.8 auf 61.5 h), Fishermans Potion IV (86.2 auf 82.4 h). Geprüft: Alle spielen gleich, keiner greift alten Bestand an.

Gefunden durch einen Ausreisser: Zielpaare mit dem grössten Unterschied zwischen zwei Kernen ansehen, auch wenn der Unterschied Zufall ist. Der schlechte Lauf zeigt, welcher Zug fehlt.

## Der letzte Schritt eines gespeicherten Plans (p46a, Vorlage pmc57, 26.12.2026)

Ein Plan ist zu Ende, sobald sein Ziel erreicht ist. Der letzte Schritt darf darum mehr verlangen, ohne dass es etwas kostet, und die Suche verändert diese Zahl zufällig: "Agility 80" endete mit "Agility bis Level 90", "Slayer 10" mit dem 11'000-Fachen der nötigen Erfahrung. 240 der 2'185 Pläne waren so, 134 davon verlangten mehr als das 1.3-Fache.

Steht ein solcher Plan vor den Schritten eines anderen Ziels, läuft er wirklich so weit. "Agility 80 + Mastery Magic Assistance Potion 60 + Octopus" begann mit 145 h, obwohl die Teile zusammen 80 h brauchen. Nach 60 s Suche waren es noch 82.7 bis 86.7 h.

- `shut(p)` in planner.js: die Schritte eines gespielten Plans, der letzte endet dort, wo er wirklich endete. secure.js wendet es auf die Pläne für den Mod an, nest.js (`stand`, für js/bases.js) auf jeden ganzen Plan, der vor ein anderes Ziel gestellt wird.
- `capped` in der Worker-Vorlage: Ein Plan für ein höheres Level als verlangt endet beim verlangten Level, wenn mehrere Ziele zusammen geplant werden. Dasselbe in js/lab/bench.js (`cap`).

Ergebnis im echten Worker (60 s CPU, Startzahlen 5 und 6): Agility 80 + Mastery 60 + Octopus 78.1 und 78.2 h (vorher 86.7 und 82.7 h), Ranged 80 + 200 Body Rune + Teak Cooking Fire 56.4 h (vorher 65.2 und 59.3 h), Agility 90 + Mining 80 131.7 und 130.9 h (vorher 132.6 und 132.6 h).

Prüfverfahren: comb.js (Pläne der Teile einfach hintereinander, im Spielstand der Tests), pairt.js (zufällige Paare gespeicherter Pläne, Zeit gegen die Summe), wcombo.sh und wcombo.py (zufällige Kombinationen und ihre Teile im echten Worker). Das Ganze darf nie länger dauern als die Summe der Teile. Wo doch, geht beim Zusammensetzen etwas kaputt.

## Rechentempo: Node übersetzt immer wieder neu (p44a bis p44g, 26.12.2026)

V8 übersetzt oft gebrauchte Funktionen in schnellen Code. Dieser gilt nur, solange die Objekte immer gleich aufgebaut sind. Begegnet er einem anderen Aufbau, wird er verworfen und neu übersetzt. In 100 s Suche gingen so 60 bis 90 s Rechenzeit in den Übersetzer (auf einem anderen Kern). Beseitigt:

- 50 verschiedene Arten von Gegner-Objekten, 37 von Aktionen, 14 von Ausrüstung: `even` gibt allen Objekten einer Sorte dieselben Felder in derselben Reihenfolge (p44b).
- 89 Felder des Such-Objekts, die erst unterwegs entstanden, und `delete` in `become` (p44c).
- Listen mit ganzen Zahlen, Brüchen und Objekten gelten als drei Arten (p44e, p44f).
- `T.auto` hatte vier Arten von Einträgen. Das allein warf `sync` 17-mal je Sekunde um (p44g).

Die Pläne sind Bit für Bit dieselben (Prüfsumme mit bsame.js). Gleiche Arbeit in einem frischen Prozess: 22.8 statt 25.3 s Rechenzeit. Läuft der Code warm, braucht dieselbe Arbeit 9 s. Weitere Messwerte: Node 24 (liegt unter /opt/node24) braucht kalt 15.8 s und warm gleich viel. In einem echten Chromium 158 dauert dieselbe Arbeit kalt 9.6 s und warm 8.0 s Wanduhr (Node 22 allein auf dem Rechner: 9.9 und 7.0 s). Der Mod im Browser ist also nur in den ersten etwa 10 s langsamer.

Regeln für neuen Code: Objekten alle Felder sofort und immer in derselben Reihenfolge geben, kein `delete`, in heissen Schleifen keine Funktionen wie `every` oder `filter`, keine Zerlegung mit `for (const [a, b] of …)`. Werkzeuge (js/lab/tools): bpass.js (gleiche Arbeit mehrmals mit leeren Speichern), bsame.js (Prüfsumme), chrome1.js (dasselbe in Chromium), tsopt.js (Übersetzungen und Verwerfungen des echten Workers), unopt.py (Zeitanteil ohne schnellen Code).

## Verdienen lange Einzelziele zu viel Geld? (geprüft, nein)

`own_agi_DragonFight` (778 h) stiehlt 87 h beim Merchant und nimmt dabei 115 Mio. GP ein, 42 Mio. davon gehen in Bankplätze, am Schluss bleiben 47 Mio. übrig. Das sah nach einem Kreislauf aus. Nachgerechnet (spentp.js, slotsp.js, cutx.js, job1.js): Ganz ohne Thieving dauert der Plan 1'102 h, mit halb so viel Thieving 790 h, mit einer höheren Grenze für neue Beute gleich lang. Das Thieving bringt auch Ausrüstung des Knight, die 9 h spart. Kein Handlungsbedarf, `renounce` braucht es in `grind` nicht.

## Ausrüstung hinter verschlossenen Türen, auch für Einzelziele (p47a, p47b, 26.12.2026)

`quest` sucht Ausrüstung und Upgrades, an die man heute noch nicht herankommt (fehlendes Slayer-Level, Dungeon-Clears, Laterne, Eintrittsmaterial). Bisher lief es nur in `grind`, also in langen Plänen, und hatte zwei Mängel:

- `route` prüfte jeden Gegner nur ohne Gebete. Den Elder Vampire überlebt man ohne Gebete auch mit Level 99 nicht, der Weg zur Elder Crown hiess darum "keiner". Jetzt zählen auch die zwei besten Gebete, und wenn nichts anderes überlebt, die Kleidung, die Essen spart. Die Variante steht dann auch im neuen Schritt.
- Dieselben Kämpfe und Wege wurden immer wieder nachgerechnet, eine Runde brauchte selbst in einem Plan mit 95 Schritten 29 s. Jetzt merkt sich `route` jeden Kampf eines Moments und jeden Weg, den keine Schleife abgeschnitten hat (`memo.hit` = woran ein Weg abbrach). Dieselbe Runde braucht 3 s und macht mehr Vorschläge.

Damit ist `quest` auch ein Zug von `strive` (Pläne über 20 h). Probe an 60 gespeicherten Einzelzielen über 60 h, je höchstens 12 s: 19 kürzer, zusammen 7'816 -> 7'779 h. Am meisten: Elder Crown 205.2 -> 191.0 h (Adamant Helmet (T)(G): der Kampf gegen den Elder Vampire braucht 80 % weniger Essen), Earth Imbued Wand 212.8 -> 209.1 h, Deadeye Amulet 394.8 -> 389.4 h, Glacia Godsword 339.0 -> 334.7 h. js/one.js macht eine einzelne Art von Zug an allen gespeicherten Plänen (`node js/one.js <teil/teile> <sekunden> quest`).

Geprüft, ohne Fund: Ausrüstung, die nur in Truhen liegt oder hinter solchen Gegnern (chestgear.js). In "Alle Skills 99" spart die Elder Crown höchstens 45 h und kostet dort 68 h, Fighter Ring, Godswords und die Superior-Enhancements kosten ein Vielfaches ihrer Ersparnis.

## Viele Ziele auf einmal (p48a bis p49, Vorlagen pmc58 und pmc59, 26.12.2026)

Bis hierher waren zwei bis fünf Ziele der Normalfall. Mit 22 einzelnen Skill-Zielen lief der Arbeitsspeicher voll, mit 200 Items kam gar kein Plan zustande.

**Viele Skills (pmc58, `covers`).** Der Plan für alle Skills zusammen braucht nur ein Drittel bis die Hälfte der Summe der Einzelpläne (alle auf 99: 1'472 gegen rund 4'100 h). Ab vier Skill-Zielen spielt der Worker darum den Plan "alle Skills" des nächsthöheren Levels auf Kredit (`loan`) und vergleicht ihn mit den besten Reihenfolgen der Einzelpläne. Der kürzere gewinnt, bei kurzen Listen treten beide im Rennen (`derby`) an. Ist der grosse Plan der Anfang, steht zuerst Überflüssiges an (`this.beyond`: excess, forgo, omit). 22-mal Skill 99: nach 97 s 1'468 h statt 2'637 h. 11 Skills auf 70: 196 h aus den Einzelplänen, 235 h aus dem grossen Plan, darum der Vergleich statt einer Faustregel.

**Mehr als 40 Ziele (pmc59, `amass`).** Alle Einzelpläne hintereinander sind für 200 Items 26'000 Schritte und 24'900 h. `amass` spielt sie der Reihe nach auf Kredit, die längsten zuerst, und lässt weg, was schon getan ist (`meets`: ein Ziel, das nebenbei erreicht wurde, braucht seinen Plan nicht mehr). Heraus kommt eine Liste mit 4'600 Schritten und 6'061 h in 15 s.

- Dinge ohne Preis (die Quelle ist am Anfang verschlossen) oder einzelne Stücke aus Kämpfen kennt der Preis nicht. `guiding` merkt sich, welcher Plan sie wie herstellt, `hinted` und `guided` setzen diesen Schritt ein, statt den ersten besten Gegner zu nehmen.
- Tränke tieferer Stufen gibt es nur, solange die Mastery tief ist. Ziele dieser Art kommen zuerst, und fehlt am Schluss doch einer, wird er dort gebraut, wo das Rezept ihn noch gab (`bygone`). Läuft ein Geldschritt in einem Zug durch die ganze Stufe, wird er geteilt. Der Mastery-Pool darf dabei nicht helfen, sonst ist die Stufe schon vorbei (p49h bis p49j).
- Truhen und Schriftrollen, die selbst Ziel sind, blieben bisher alle für immer zu, ihr Inhalt war nie zu bekommen. Jetzt bleibt nur die verlangte Anzahl zu (`boxed`, `unopened`, p49c). Der Mod muss dasselbe tun: Truhen über die Zielmenge hinaus öffnen.
- Zwei Agility-Hindernisse für denselben Platz (oder zwei Pillars) können nie zusammen stehen. Als gemeinsame Ziele zählt dort "einmal gebaut" (`gained`, p49l).

**Was dabei an der Reparatur falsch war** (gilt auch für wenige Ziele):

- Ein bestelltes Resupply-Paket für einen Geldschritt verlor seine Kennzeichnung "bestellt", wurde als zu teuer gestrichen und sofort wieder bestellt, ohne Ende (p49d).
- Ein Kampf um Essen, der gar nicht zu gewinnen ist, galt als einer, der seine Beute aufisst. Er bekam 20, 40, … bis 130'000 Beef Pies (p49e, `lost`).
- Ein einziger nutzloser Schritt ohne Fortschritt brach die ganze Reparatur ab. In zusammengesetzten Listen gibt er jetzt zuerst seine Untergrenzen auf und fällt dann weg (`barren`, p49f).
- Ein Ausrüstungs-Set, das Bankplätze sparen soll, wurde vor dem Schritt bestellt, der sein Geld verdient und selbst einen Platz braucht: immer wieder, 2'000 Schritte lang. Nach zwei Versuchen werden Plätze gekauft (p49k).

**Reihenfolge der Versuche (p49g, p49m).** Bei mehr als 40 Zielen spielt `refit` die Liste zuerst auf Kredit und repariert sie mit den wirklichen Preisen dieses Durchlaufs (200 Items: 50 s, mit den Preisen vom Start über 160 s). Bei weniger Zielen ist die gewohnte erste Reparatur besser (40 Items: 1'590 bis 1'700 h statt 1'886 h), der Kredit kommt dort nur dran, wenn sie scheitert.

**Echter Worker, eine Suche (Rechenzeit in Sekunden):**

| Ziele | Liste | erster Plan | später |
|---|---|---|---|
| 200 Items | 4'609 Schritte | 68 s, 6'259 h | 249 s, 5'730 h (alle Einzelpläne hintereinander: 24'857 h, vorher kein Plan) |
| 300 gemischte | 5'237 Schritte | 95 s, 9'308 h | 352 s, 8'498 h |
| 814 (664 Items, 100 Masteries, 50 Upgrades) | 11'431 Schritte | 231 s, 15'014 h | |

Ein Plan mit 11'000 Schritten braucht im Worker rund 2.6 GB Speicher (je Schritt ein Zustand von 20 kB). Darum bekommen Reparaturen so langer Listen auch mehr Zeit (`P.until`: 0.1 s je Schritt, beim Weiterrechnen eines laufenden Plans 20 ms je Schritt, mindestens 60 s).

## Schneller spielen und reparieren bei sehr langen Plänen (p50a bis p50e, 26.12.2026)

Ein ganzer Plan "Alle Skills + Masteries 99" (3'194 Schritte) braucht 239 statt 365 ms, mit bitgleichem Ergebnis (`playx`, `csame`).

- **Leine (`leash`, p50a).** Eine Reparatur bricht ab, sobald sie mehr als 4 h (oder 0.1 % des Plans) hinter dem Plan liegt, den sie schlagen soll (`pl.ref`). Auf all99m_over fallen so 16 bis 31 % der Versuche früh weg, kein einziger guter. Für Züge, die sich erst spät bezahlt machen (`quest`, `vista`), ist sie aus (`leash = 0`).
- **Zurückgehaltener Bestand in Stücken (p50c).** `st.hold` ist eine Liste von 22 Stücken zu 64 Zahlen, die nie beschrieben werden. Zustände teilen sich, was gleich geblieben ist. Lesen nur mit `heldof(st, i)`. Die Vorlage des Workers liest seit pmc60 genauso.
- **Gleiche Zustände wiederverwenden (p50d, p50e).** `again` und `reordered` übernehmen den Zustand davor, wenn ein Schritt nur die Reihenfolge des Pools ändert, `gearFor` merkt sich die Ausrüstung auch für Mastery- und Pool-Schritte.

## Slayer: Monster mit dem Essen auswählen (`menus`, p51a, p51b, p51d)

`places` wählte die Monster einer Task-Stufe nur nach XP je Kampfzeit. Das Essen fehlte in der Rechnung. Beispiel Slayer 99, Normal-Tasks: 0.68 Einheiten Essen je Sekunde, mit den Monstern der Variante `#food=2` nur 0.23, bei gleicher XP.

- Neue Varianten `#food=n`: n Zehntelsekunden Arbeit je 10 Hitpoints Essen. Der Mod braucht dafür nichts Neues, die Liste der behaltenen Monster steht wie bisher in `b.sets`.
- Der Tausch allein macht den Plan selten kürzer. Was er spart, bezahlt bessere Gebete und schnellere Gegner anderswo. Darum arbeitet `menus` die besten Vorschläge erst nach (`zeal`, `forgo`) und urteilt dann.

## Was ein Weg wirklich kostet (`route`, p51e bis p51g)

Slayer 99 dauerte 410 h, obwohl zwei Teile (Slayer Helmet und Platebody Strong, je +15 % Slayer-XP) den Plan auf 329 h bringen. `quest` kannte beide, rechnete aber die 25 Hard-Tasks für das Upgrade-Kit voll als Kosten (10.4 h je Kit). Diese Tasks geben selbst fast so viel XP wie das übrige Training.

- `route` rechnet jetzt auch für Dinge mit einem gewöhnlichen Preis den Weg über die Kämpfe und zieht ab, was deren XP später erspart. Was schon da ist (15 von 25 Tasks), zählt nicht mehr mit.
- Teile, für die noch Level fehlen (z. B. Defence 60), zählen in `lacking` mit, das Training kommt als Kosten dazu (`fitted_`).
- Tempo: Kämpfe in zeitlicher Reihenfolge, und was in einem früheren Kampf nichts brachte, wird später nicht mehr geprüft. Zuerst fünf Zeitpunkte, dann nur die Nachbarn der besten. Erster Versuch nach 9 statt 21 s.
- Elite-Teile (je +30 %) lohnen sich für Slayer 99 nicht: 30 Elite-Tasks brauchen rund 55 h und sehr viel Essen (bestenfalls 332 h).

**Lehre:** Kosten immer netto rechnen. Ein Kampf oder eine Sammelaktion, die nebenbei trainiert, was das Ziel verlangt, kostet nur, was sie langsamer ist.

## Tablets und Tränke, die noch verschlossen sind (`vista`, p51c)

Die Quellen für Geld und Training zeigen nur Varianten, deren Marks, Summoning- und Herblore-Level schon da sind. Red Party Hat (2'147 Mio. GP) verdiente darum 4 bis 8 Mio. GP/h, obwohl Thieving mit Leprechaun + Monkey 15 bis 35 Mio. bringt (Synergie: gewöhnliche Beute wird zum 15-fachen Preis verkauft, gegen den Spielcode geprüft). 484.7 → 347.8 h.

`vista` zählt über alle langen Schritte ausser Kämpfen zusammen, was eine verschlossene Variante sparen würde, rechnet dagegen, was sie zu öffnen kostet, stellt alle Schritte gemeinsam um, repariert und arbeitet nach. Regeln dabei:

- Ein Geldschritt, der auch trainiert, zählt das ersparte spätere Training mit (`eased`).
- Bei Schritten mit Material bleibt die Aktion, das Material liegt schon da.
- Höhere Stufen eines Tranks brauchen ihre Mastery.
- Es lohnt sich selten (Red Party Hat, Monkey 99), kostet aber wenig Rechenzeit.


## Der letzte Kauf von Bankplätzen (`wider`, p51i)

Jeder Kauf kommt mit einem Polster von +10. Kamen spät im Plan ein paar neue Item-Sorten dazu, kaufte die Reparatur noch einmal mit vollem Polster. In "Alle Skills 99" waren das für neun Sorten 18 Plätze zu je 5 Mio. GP, also 12 h. Das Polster des letzten Kaufs nützt niemandem mehr.

- Folgt bis zum Ende kein weiterer Kauf, vergleicht `placing` zwei Wege: den Kauf davor um die fehlenden Plätze vergrössern oder neu kaufen. Es zählt die Zeit, die das Geld kostet, mit der GP-Rate des nächsten Geldschritts an der jeweiligen Stelle (`wider`).
- Die Regel des Spielers bleibt: Jeder Kauf liegt um mindestens 10 über dem, was in dem Moment gebraucht wird.
- Eine Änderung, die neun Sorten mehr mitbringt, kostet jetzt 9.5 statt 25.2 h.

## Was Ausrüstung in einem Kampf spart (`lacking`, p51j)

`lacking` schätzt mit der schnellen Kurzform des Kampfs. Meistens stimmt sie auf 1 %, in Einzelfällen wählt sie aber die falsche Waffe (Dragon Sword statt War Axe, 13 % weniger XP). Dann schien jedes Teil, das sie zufällig zur richtigen Waffe führte, Stunden zu sparen, und `quest` probierte es vergeblich. Jetzt rechnet `lacking` den Kampf einmal so, wie der Plan ihn spielt. Ist die Kurzform mehr als 1 % schlechter, werden in diesem Kampf alle Teile mit der genauen Rechnung verglichen.

Teile, die ein höheres Level brauchen, wurden mit der heutigen Kleidung beim heutigen Level verglichen. Darum schien jedes von ihnen zu sparen, was schon das höhere Level allein bringt (in "Alle Skills 99" etwa 4 h). Jetzt steht auf beiden Seiten das gleiche Level (p51k).

## Reihenfolge der Suchzüge für Kämpfe (`fray`, p51h)

Sieben Züge kommen in `fray` reihum dran. Ein Zug, der gerade mindestens 0.2 % gewonnen hat und noch nicht fertig ist, darf jetzt weitermachen, bevor der nächste an der Reihe ist. Drei Nahkampf-Skills auf 90 (nachgebaute Partie, 100 s): im Schnitt 199.0 statt 206.4 h.

## Dauertest mit zufälligen Partien (`roam.js`, `gap.js`, `quick.js`, 26.12.2026)

Ein Plan ist im Spiel nie lange derselbe: Nach jedem Schritt wird der Rest neu geplant. `roam.js` spielt das in Tausenden Fällen nach: zufälliger Spielstand (neuer Charakter, nachgebaute Partie oder eine Stelle in einem gespeicherten Plan), ein bis fünf zufällige Ziele, erster Plan im echten Worker, danach weiterspielen (bis zum Ende eines Schritts oder mitten hinein, mit und ohne Zufall, mit Eingriffen des Spielers) und neu planen. Gemeldet werden fehlende Pläne, Abstürze, Pläne, die nicht laufen, und Pläne, die länger werden. `gap.js` vergleicht die schnelle Suche (40 s) mit einer langen (400 s), `quick.js` zwei Fassungen miteinander. Alle drei rechnen mit einer Uhr, die die Rechenzeit misst, und laufen über `js/lab/far.js` auf allen Umgebungen (Branch `lab`).

Der Test muss das Spiel genau nachahmen, sonst findet er Fehler, die es nicht gibt: Verkauftes bringt GP, ein halb gespielter Schritt behält, wofür seine Ausrüstung gewählt wurde, Ziele, die man im Mod nicht wählen kann, gehören nicht hinein.

### Was er gefunden hat

- **Zweites Paar Handschuhe (p52a):** Fehlten für das zweite Paar 2'344 GP, sammelte der Plan 102'000. Jetzt zählt der Fehlbetrag ab dem laufenden Kauf.
- **Reserve beim Essen (pmc63):** Pläne über 300 Schritte entstehen ohne die Reserve von 40 %. Fiel der Rest darunter, wurde er mit Reserve geprüft und bis zu 8 h länger. `spared` merkt sich, wie der gezeigte Plan entstand.
- **Nur ein Weg beim Ausbessern (pmc63, pmc67):** Der Rest eines laufenden Plans wird jetzt auf Kredit, mit gierigen Preisen, mit den Preisen der jeweiligen Zeit und mit denen von heute ausgebessert. Der erste Weg, der nicht länger ist als erwartet, gilt. Jeder Versuch hat eine Zeitgrenze.
- **Frühe Bankplätze (p52b, p52d, p52e, pmc64 bis pmc69):** `fuse` und `loose` strichen den letzten Kauf, wenn er nur für Beute war, die herumliegt. Von mehreren frühen Käufen blieb darum immer nur der erste. Jetzt bleiben sie, `roomy` schaut über den ganzen Plan statt 48 h, macht weiter, wo die Zeit aus war, und ein laufender Plan behält seine Käufe. Damit die Pläne nicht länger werden, kostet ein früher Platz höchstens 5 min Plan (vorher 15) und alle zusammen höchstens 2.5 %. Nahe und ferne Käufe müssen dieselbe Grenze haben, sonst wird der Rest bei jedem Neuplanen etwas länger.
- **Tränke einer tieferen Stufe (p52c, pmc65):** Mit mehr Mastery gibt ein Rezept nur noch die nächste Stufe. `brewable(st, i)` sagt, wie viele es höchstens und wie viele es zu erwarten gibt (auch aus drei Tränken der Stufe davor). Mehr ist unmöglich und wird sofort gemeldet (`never` mit `most`).
- **Mehrere Stück aus einer Kette von Aufwertungen (p52f):** Vier Mithril Platelegs (G) brauchen vier gewöhnliche. `demand` zählte für das ganze Spiel aber nur eines zum Tragen und eines zum Aufwerten, der Rest galt als überzähliges Duplikat und wurde verkauft, sobald GP fehlten. Die Reparatur lief im Kreis. Jetzt zählen die Mengen der Ziele mit, samt allem, woraus sie gemacht werden: 41 Iron Shields (G) 15.0 statt 1'163 h.
- **Ganz neuer Charakter mit grossem Ziel (pmc61):** Nach dem ersten Plan lief die Suche ins Leere, weil jeder Neustart für einen Charakter ohne alles scheiterte.

### Jedes Ziel zuerst für sich (pmc70 bis pmc75)

Bei mehreren Zielen begann die Suche mit den gespeicherten Plänen der einzelnen Ziele. Die sind für einen neuen Charakter gemacht, und wo es für ein Ziel keinen gibt, für etwas anderes, das es unterwegs mitbringt. `alone` plant ein solches Ziel zuerst ein bis zwei Sekunden für sich, vom heutigen Spielstand aus: jedes Ziel ohne eigenen gespeicherten Plan, dazu Pool-Ziele und Ziele mit mehreren Stück (gespeichert ist nur der Plan für EIN Stück; Dungeons ausgenommen, dort verlängert die Reparatur den letzten Kampf). 1'000 Perfect Swing Potions II zusammen mit allen Skills auf 60 und Smithing 80 bekamen vorher gar keinen Plan. Seit pmc74 beginnt die Suche auch mit einem Dungeon unter mehreren Zielen auf dem schnellen Weg (`brisk`).

Gemessen an 300 zufälligen Partien mit je zwei Zufallszahlen (Rechenzeit, gleicher Spielstand, ohne und mit `alone`): Der Plan nach 10 s ist im Schnitt 1.0 % kürzer, nach 20 s 0.4 %, nach 40 s gleich lang, am Ende 0.3 % kürzer; der erste Plan kommt nach 3.0 statt 2.1 s (Mitte), in 90 % der Fälle nach 8.8 statt 7.2 s. Mit längeren Plänen für die einzelnen Ziele (pmc71) wird es am Ende nicht besser, der erste Plan kommt noch später. Der Gewinn liegt also vor allem bei Zielen, für die es vorher keinen oder einen viel zu langen Plan gab. Grosse Unterschiede bei einzelnen Partien sind meist der Zeitpunkt, an dem `strive` beginnt: "1'000 Thieving Gloves + Alchemists Bag 60 + 1 Mio. GP" steht 35 s lang bei 120 h und fällt danach in 25 s auf 66 bis 82 h, mit und ohne `alone`.

Handschuhe mit Ladungen und Skillcapes verkauft der Shop nur einmal (`isItemOwned`, `defaultBuyLimit`), zwei Stück davon kann niemand besitzen. Seit pmc77 meldet `lacks` solche Mengen sofort (`never`, `most` = 1).

### Kämpfe, die nur in der Schätzung gewonnen werden (p52g, p52h)

"5x Into the Mist + 7 Prayer Scrolls" für einen neuen Charakter bekam erst nach 99 s einen Plan. Zwei Ursachen, beide nur bei Gegnern, deren Angriffe die maximalen Lebenspunkte senken (Into the Mist, Event):

- *Schätzung gegen genaue Rechnung.* `fight` mit einer `free`-Funktion rechnet grob (`rough`), beim Spielen Schlag für Schlag. In der Grobrechnung war Magic gegen die Nebel-Gegner gewonnen, beim Spielen verloren. `mend` ('no') wählte aus den Quellen immer wieder dieselben verlorenen Kämpfe, jede Runde kostete über eine Sekunde. Neu: `finiteTrue` = alles Verbrauchsmaterial vorhanden, aber genau gerechnet (Schlüssel 'E' im Speicher der Kämpfe). `futile(st, a, vi, lv, l)` prüft damit jede Wahl in 'no' und in `stronger`; `nearly`, `missing` und `sparing` rechnen genau (`nearly` findet jetzt "ein Level Magic fehlt"); `chances` rechnet bei solchen Gegnern jeden Treffer der Schätzung nach.
- *Mit mehr Ausrüstung verloren.* Mit der Ragnar Godsword in der Bank ging der Kampf verloren, der mit der Glacia Godsword gewonnen war: Die zweite ist in allen Zahlen schlechter, betäubt aber den Gegner, und `gearUp` hatte sie als "in allem schlechter" weggelassen. Neuer letzter Versuch `tank` = 4, nur wenn alle bisherigen verloren sind: alle Waffen mit besonderem Angriff kommen dazu, jede wird im Kampf selbst verglichen, und die Kurzformel `tell` weiss, dass ein langer Kampf gegen solche Gegner wegen der sinkenden Lebenspunkte verloren geht. Kein Kampf, der heute gewonnen wird, ändert sich, gespeicherte Pläne spielen gleich.

Zusammen mit pmc74: 5x Into the Mist + 7 Prayer Scrolls 629 statt 774 h (erster Plan nach 22 statt 99 s), 5x Into the Mist + Thieving 99 + Herblore 99 + Fletching 60 + 1 Mio. GP 809 statt 5'437 h (28 statt 116 s). Die Nebel-Kämpfe selbst gehen mit Slash oder Block bis zu 6-mal schneller als mit der bisher einzigen gewonnenen Art.

### Hilfe, die es erst nach dem Sieg gibt (`walls`, p52i)

Um einen verlorenen Kampf zu gewinnen, darf `chances` auch Ausrüstung vorschlagen, die heute noch niemand hergibt, solange ihr Gegner nicht stärker ist als der verlorene (`deep` <= `tall`). Ocean Song (100 Fragmente vom Kutul) war so ein Vorschlag für Into the Mist. Der Kutul ist schwächer, sein Gebiet öffnet sich aber erst, wenn Into the Mist einmal geschafft ist: Fragment, Dungeon, Waffe, Fragment, der Plan wuchs auf fast 4'000 Schritte und kostete 14 s. `walls(st, a)` liefert zu einem Kampf, was es erst nach dem Sieg gibt: was nur dort fällt, was nur an Orten fällt, die sich damit öffnen, und was daraus gekauft oder aufgewertet wird (Enhancements der eigenen Stufe, die Götter-Rüstungen hinter dem ersten Götter-Dungeon, die Infernal Claw hinter dem Griffin). Solche Stücke schlägt `chances` nicht mehr vor. Ist der Dungeon schon einmal geschafft, gilt die Sperre nicht.

### Dungeon unter mehreren Zielen: schneller oder gründlicher Weg (pmc80)

Zwei Wege führen zum ersten Plan. Der schnelle (`brisk`) lässt mehrere Reihenfolgen der gespeicherten Pläne gegeneinander antreten (`derby`) und geht dann in `strive`. Der gründliche passt den gespeicherten Plan als Ganzes an (`tried`, `refit`). Seit pmc74 ging ein Dungeon unter mehreren Zielen immer den schnellen Weg. 109 zufällige Partien mit je zwei Zufallszahlen (gleicher Spielstand, 40 s Rechenzeit, Werkzeug thresh.py) zeigen, dass die Länge entscheidet:

| Schritte des fertigen Plans | Partien | schnell gegen gründlich am Ende, Mittel | Mitte |
|---|---|---|---|
| bis 50 | 11 | -3.2 % | -2.7 % |
| 50 bis 100 | 18 | -4.3 % | -2.0 % |
| 100 bis 150 | 19 | -0.5 % | -2.6 % |
| 150 bis 200 | 16 | -14.1 % | -6.0 % |
| 200 bis 250 | 10 | -18.0 % | +0.3 % |
| 250 bis 300 | 10 | +11.0 % | +9.2 % |
| 300 bis 400 | 11 | +5.6 % | +6.4 % |
| darüber | 14 | +0.8 % | 0 |

Lange Listen haben Into the Mist (295 Schritte), Stronghold of the Gods (314), Impending Darkness (631) und "alle Skills auf 50" (276). Regel seit pmc80: Mit einem Dungeon unter den Zielen gilt der schnelle Weg nur, solange keine Liste über 250 Schritte hat.

### Reihenfolge von Ausrüstung, Gegnern und Gebeten (p52j, nicht übernommen)

Der Sprung bei der Elder Crown (202 auf 190 h nach 25 s) kommt aus dem Zug `armour` von `fray`, der als letzter der sieben Züge dran ist. Mit `armour` an zweiter Stelle kommt er nach 12 s. 138 Vergleiche in der Cloud (Kampf-Ziele allein und zu zweit, zwei Zufallszahlen, 60 bis 100 s) zeigen keinen Unterschied: Mitte 0.0 % nach 10, 20, 40 s und am Ende, 23-mal über 1 % besser, 22-mal schlechter. Die alte Reihenfolge bleibt.

### Weniger Arbeit je Ausbesserung bei vielen Zielen (p52k)

`mends` und `mendin` bauten bei jedem Mangel zwei Mengen aus allen Blöcken, um zu sehen, was sich geändert hat (3 bis 10 ms bei 12'000 Blöcken). `differ(was, g)` geht vom Anfang und vom Ende her nach innen und vergleicht nur, was dazwischen liegt (unter 1 ms). Ergebnis gleich (csame.js).

### Tränke einer niedrigen Stufe als Ziel (`putby`, p52l)

814 Ziele auf einmal bekamen über 9 Minuten keinen Plan. Nach rund 1'000 Ausbesserungen fehlten nur noch Tränke niedriger Stufe (eine Ranged Assistance Potion II, eine Melee Strength Potion III). Mit hoher Mastery gibt das Rezept nur noch die nächste Stufe, `bygone` braute sie darum rechtzeitig vorher, aber spätere Kämpfe tranken sie aus, und am Ende drehte sich die Reparatur 17'000-mal im Kreis. Neu lassen alle Blöcke nach dem Moment, in dem das Ziel erfüllt war, so viele liegen (`b`, im Mod `leave`), und gehen mit der besseren Stufe weiter. Dazu eine Notbremse in `repair`: derselbe Mangel über 300-mal zur gleichen Zeit heisst, dass dieser Versuch gescheitert ist.

### Gemeinsames Gedächtnis für genau gerechnete Kämpfe (p52m)

Bei 814 Zielen vergingen bis zum ersten Plan 230 bis 255 s (Uhr = CPU-Zeit). Gemessen mit `js/lab/tools/phases.py` (Zeiten von `amass`, `loan`, `refit`, `arrange`, `hail`): Ziele zusammenlegen (`amass`) 57 s, Plan auf Kredit (`loan`) 46 s, Ausbessern mit 662 Eingriffen 148 s. Rund 90 % davon war `bout`, der Kampf Schlag für Schlag (einige ms je Kampf). Jede Suche hatte dafür ein eigenes Gedächtnis (`brawls`) von 5'000 Einträgen, das beim Überlaufen ganz geleert wurde, darum wurden dieselben Kämpfe immer wieder gerechnet. Jetzt teilen sich alle Suchen eines Prozesses eines von 2 x 20'000 Einträgen (`T.reg.brawls`, Klasse `Store`: alte Hälfte fällt weg, statt alles auf einmal). Weil `bout` bei gleichem Schlüssel immer dieselben Zufallszahlen nimmt, bleibt jedes Ergebnis gleich (csame.js: Prüfsumme gleich). Der Kredit-Plan dauert so 14 statt 46 s, der erste Plan kommt nach 173 statt 230 bis 255 s.

### Pech bei einem seltenen Fund (`jilt`, p52n, Vorlage pmc85)

Der Plan rechnet mit Mittelwerten: Hat ein Plan nebenbei schon 93 % eines Chapeau Noir "gesammelt", kostet der Rest nur noch 0.75 h. Im Spiel gibt es das Stück oder es gibt es nicht. Wer Pech hatte, dessen Rest fing beim Neuplanen wieder bei null an: 11.3 h Golbin statt 0.75 h, "Alle Skills 60" 121.3 statt 112.6 h (Fund aus dem Dauertest, Partie g5). Dass es sich ohne das Stück mehr lohnt, fand die Suche in 20 s nicht, weil `omit` immer nur EINEN Schritt herausnimmt. `jilt(plan, sek)` nimmt alle Schritte für ein Ausrüstungsstück auf einmal heraus, dazu die Kämpfe, die es tragen müssen (über `P.part`), und flickt zweimal: nahe am alten Plan und frei (dabei darf der Plan zwischendurch 6 % länger sein). Beispiel: 119.7 -> 117.4 h in 4 s. Der Worker ruft es gleich nach dem ersten Plan auf, wenn der Rest über 0.2 % länger ist als erwartet, für höchstens 2.5 s.

### Ein Schritt verkauft sein eigenes Material (p52o)

Fund aus dem Dauertest (Partie g187, "Summoning 80"): Der Schritt "3'605 Octopus-Tablets" braucht Raw Fanfish und Shards. Fehlt GP, verkauft das Nachspielen frei verkäufliche Sachen in fester Reihenfolge, die billigen zuerst, und das waren gerade die Fische, die der Schritt selbst braucht. Der Mangel heisst dann "572 Raw Fanfish". `really` rechnet nach, wie viel der Schritt bei unbegrenztem GP wirklich verbraucht (weniger, als da ist), und stufte den Mangel auf 5 % zurück. Das Ausbessern hob das Ziel darum 6- bis 10-mal um je 2 % an. Jetzt gilt der volle Mangel, wenn der Schritt das Material verkauft hat: 14 statt 28 Reparaturen, gleiches Ergebnis. Offen für ein späteres Modell: Eigenes Material zuletzt verkaufen (ändert, wie gespeicherte Pläne ablaufen).

### Strive bis 450 Schritte bringt nichts (ab6, 26.12.)

pmc86 (= pmc85, aber `strive` statt `grind` bis 450 statt 300 Schritte) gegen pmc85 an Partien mit 300 bis 460 Schritten, 60 s CPU: 138 Läufe: am Ende Mitte 0.00 %, Mittel -0.05 %, erster Plan gleich schnell. Bleibt bei 300.

### Was im Dauertest "ohne Zufall" noch länger wird

Drei Fälle nachverfolgt (g187, g883, g50): Der Spielstand kennt nur ganze Stücke, der Plan rechnet mit Mittelwerten. 0.28 "Message In A Bottle" oder 0.93 Marks für GolbinThief werden im Spielstand 0, und der Rest muss sie neu holen. Das ist kein Fehler der Suche. Wer die Zahlen von roam vergleicht, soll das wissen: "wie erwartet weitergespielt" enthält dieses Pech.

### Release 0.5.17 auf eigenem Branch

`relcommit.sh <Ordner mit gesicherten Plänen> <Branch> <Text>` baut den Release-Commit mit eigenem Index (GIT_INDEX_FILE): cloud-runs, wie es steht, dazu alle Pläne des Ordners, die geänderten Dateien aus gpd und diese Beschreibung. Der Arbeitsordner und cloud-runs bleiben unberührt, die Rechen-Umgebungen starten also nicht neu, und die Pläne des Release vermischen sich nicht mit neueren. 0.5.17 = d3f6bd1c5 auf `release-0.5.17`. Prüfung danach: `git archive` in einen leeren Ordner, Pläne und Kern Byte für Byte vergleichen, Dist daraus bauen und mit der getesteten vergleichen (war gleich).

### plan_check verglich Kämpfe mit Gebeten, die der Plan nicht mehr hatte (26.12.)

Blöcke mit `e` ("nur solange der Vorrat reicht") kämpfen am Ende ohne Gebete, Trank oder Tablets weiter. `P.watch` liefert dafür den richtigen Kampf, `plan_check` gab der Spiel-Engine aber die Variante des Blocks MIT Gebeten. Dadurch schienen einzelne Kämpfe 8 bis 25 % falsch. `fought` leitet jetzt aus dem Kampf ab, was wirklich verbraucht wird. Danach: str90 +0.2 % (vorher -2.5 %), keine Bemerkung mehr bei fünf geprüften Plänen.

### Ohne Gebete weiterkämpfen kostet auch Essen (p52p, für die Version nach 0.5.17)

`dear` entschied "ohne Gebete weiter", sobald das Holen der Punkte mehr als die halbe Kampfzeit kostet, und `spare` rechnete im Modus "close" nur die längere Kampfzeit. Ohne Schutz-Gebete kann ein Kampf aber 7-mal so viel Essen brauchen (Partie g1319: erste Reparatur 343.6 statt 252.1 h). `fodder(st, q, ch)` = Sekunden, um Essen für q HP zu holen (die drei billigsten, zum Preis von jetzt). `loss(c)` = längere Kampfzeit + Essen der Variante ohne; ist das teurer als das Holen, geht der Kampf nicht ohne weiter. Von 39 gespeicherten Fällen ändert sich nur dieser eine.


### Essen, das länger gesammelt wird als gekämpft (p52q)

Partie g1260 ("alle Skills 50 + Prayer 90 + Hitpoints 80"): Für einen Block "tasks:Elite:Slash" von 17.9 h holte die Reparatur 20'620 Trout (39.9 h). `hungry` gibt dem Mangel jetzt `diet` mit (Sekunden, die der Kampf noch dauert). Dauert das Essen über 1 h und mehr als 60 % davon, sucht `famine(pl, k, st, z, i, n)` einen anderen Kampf für dieselbe Erfahrung (die sechs billigsten Quellen, Kampf + Essen + Gebetspunkte zusammen, muss 20 % günstiger sein, höchstens dreimal je Ziel). Erster Plan 252 -> 223 h (Startwert 1261), am Ende 203.5 h. Bei Blöcken, die einen Gegenstand holen, gibt es keinen Ersatz-Kampf; dort hilft nur eine frische Suche (siehe unten).

### Kauf, dem wenige GP fehlen (p52r)

`parcel` schob einen Materialkauf, für den Geld fehlt, hinter alle Blöcke bis zum ersten, der das Material braucht. Zwei Fehler: (1) Stand ein Geldschritt dazwischen, hatte er sein Ziel ("so viel GP besitzen") jetzt ohne den Kauf fast erreicht und verdiente das Geld nie. Neu steigt sein Ziel um den Preis des Kaufs. (2) Sammelte ein Block dazwischen genau dieses Material, musste er plötzlich alles selbst holen. Dann bleibt der Kauf stehen. Fehlen höchstens 40 %, wird gekauft, was das Geld hergibt; der Rest meldet sich, wo er gebraucht wird. Anlass: g700, es fehlten 1'509 von 245'000 GP, Plan 23.4 statt 18.5 h, jetzt 18.7 h.

### Laufender Plan, der zerfällt, wird auch gründlich neu gesucht (Vorlage pmc87)

`torn` (der Rest ist nach dem Ausbessern über 30 % länger) bekam eine frische Suche nur auf dem schnellen Weg (`brisk`). Bei Listen über 300 Schritte oder einem Dungeon blieb es beim ausgebesserten Plan. Jetzt läuft dort auch `refit`. g1382 (Into the Mist, Essensvorrat weg): 510 -> 287 h nach 37 s, g1400: 395 -> 316 h nach 51 s.

### Schnelle gegen lange Suche, 0.5.17 (gap2, 134 Partien)

Eine Suche von 40 s gegen den besten bekannten Plan: Mitte 1.31 % (gap1: 1.89), Mittel 3.5 % (13.1), 90 % unter 10.0 % (15.8). Die bessere von zwei: Mitte 0.73 % (1.18), Mittel 2.5 % (6.8), 90 % unter 5.8 % (11.0).

### Prüfaufbau: Ware mit Zielmenge nie verkaufen (roam_g, roam_h)

`cut` verkaufte bei fast voller Bank liegende Ware, auch wenn sie das Ziel selbst war (g1797: 10 Dragonite_Ore). Der Mod tut das nie (`loot()` in auto.mjs nimmt Zielgegenstände aus). Behoben.

### Mastery-Pool füllen: anderer Weg für die Hauptsache (p52s)

`detour` in `strive` nimmt die längste Sache des Plans (`mainly`) und baut sie auf einem anderen Weg neu (`roads`, `graft`). Das galt für Gegenstände, GP und Erfahrung, nicht für Pool-Ziele. Ein einzelner Tausch der Aktion half dort nie: Der neue Weg braucht anderes Material, und das alte (52 h Kupfer und Zinn) blieb im Plan stehen, also war der Plan erst einmal länger. Jetzt gilt es auch für `fill` (Schlüssel -1000 - Skill), die heutige Aktion ist als Weg ausgeschlossen, und `excess` nimmt das alte Material sofort heraus. g7 (Smithing-Pool 54.6 Mio, vom schlechteren Plan aus, 60 s strive): 255.8 h ohne, 231.9 h mit (Silver statt Bronze Bars). Werkzeuge: pairby.js (Stunden je Tätigkeit im besseren und schlechteren Plan), pairstrive.js, ev/fillprice.js.

Beide Startwerte nach 60 s: 237.8 und 228.2 h (vorher 255.8 h). g18 (Mining-Pool + 5 Mio GP) findet der alte Weg gleich gut (79.7 gegen 82.0 h, ein Lauf je Kern).

### Dauertest roam5 fertig (0.5.17, zweiter Teil: 550 Partien, 1'575 Neuplanungen)

Kein Absturz. Lief alles wie erwartet (502): neuer Rest im Mittel 1.02 % kürzer, 3.2 % der Fälle über 1 %, 0.8 % über 3 % länger. Mit Zufall (464): 0.45 % kürzer, 1.7 % über 3 % länger. Hat der Spieler zwischendurch anderes getan oder etwas verbraucht (452): 2.1 % länger, 14.8 % über 3 %. Erster Plan Mitte 3.3 s, 90 % 10.7 s, 99 % 34 s.

### Halb so viel Zeit fürs Anfangsrennen (ab3b, 118 Partien x 2, pmc88)

`derby` mit [0, 3, 9, 15, 18, 28, 30] statt [0, 4, 18, 30, 35, 55, 60] Sekunden: nach 40 s 0.59 % kürzer (Mitte 0.42 %, 83 besser, 41 schlechter um über 1 %), am Ende (60 s) 0.22 %. Am meisten bei Plänen von 50 bis 200 Schritten (1.2 bis 2.3 %).

### Frische Suche neben einem laufenden Plan (fr.q, pmc88)

Derselbe Spielstand dreimal, je 60 s: A mit laufendem Plan, B frisch ohne ihn, C mit laufendem Plan und anderem Startwert. Ist der ausgebesserte Rest höchstens 1 % länger als vorher (124 Stände), bringt B neben A 0.6 %, C neben A ebenso viel: Eine zweite normale Suche ist gleich gut. Ist er über 10 % länger, hilft die frische stark (g46: 404 statt 505 h). Darum gilt ein Plan jetzt ab 6 % + 5 min als auseinandergefallen (`torn`, vorher 30 %) und bekommt daneben einen neuen Anfang; der ausgebesserte wird bis 30 % sofort gezeigt.

### Kampf für Prayer-XP ohne Knochen (p52t)

Ein Block mit dem Zeichen "geht ohne weiter" (`e`) kämpfte bei fehlenden Knochen ohne Gebete weiter. Ist das Ziel des Blocks selbst Prayer-XP, kommt er dann nie an: Meldung `no`, die die Reparatur nicht beheben kann, der ganze laufende Plan war verloren (g998: 10.26 -> 10.82 h). Jetzt fehlen in diesem Fall die Knochen, der Rest läuft wieder (10.58 h allein durch die Reparatur).

### Welche Arbeit in `strive` bringt wie viel (jobstat.js, 23 schlechtere Pläne aus gap2, 4 x 10 s)

Gewinn je Sekunde: excess 3.8 %, press 0.65, forgo 0.51, vend 0.30, heat 0.28, renounce 0.22, tidy 0.21, cut 0.18, anneal 0.14, hoist 0.10, eigene Linien 0.04. Ab der 20. Sekunde bekommen anneal und Linien aber 60 bis 80 % der Zeit. Ob andere Anteile besser sind, prüft tune.js: zufällige Einstellungen (110 Werte: Häufigkeit und Dauer jeder Arbeit, Häufigkeit jedes Zugs von anneal, Temperaturen, Reihenfolge am Anfang), im echten Worker, ausgewertet mit einer Regression (tunesum.py).

### Kurz aufräumen, bevor ein laufender Plan beurteilt wird (pmc90)

Nach einer Störung (anderer Bestand, Pech, etwas fehlt) setzt die Reparatur ein, was fehlt, nimmt aber nichts heraus. `exfit.js` misst an 45 gesammelten Fällen, was 1 s `excess`, 1 s `cutback` und `tidy` danach bringen: g291 243.2 -> 104.1 h, g216 65.3 -> 3.6, g49 31.5 -> 27.7, g102 99.8 -> 87.9, g59 44.6 -> 40.6, g340 18.7 -> 16.2. Darum: Der ausgebesserte Plan wird bis 30 % sofort gezeigt, dann kommt dieses Aufräumen (höchstens 2.4 s, bis 300 Schritte), danach `jilt` (geht es ohne das Ausrüstungsstück besser, das jetzt teuer geworden ist?), und erst dann die Frage, ob er auseinandergefallen ist (`torn`). `jilt` stand vorher nur im Zweig für heile Pläne: "Alle Skills 60" mit Pech beim Chapeau Noir (10.5 h statt 0.75 h) blieb bei 121.3 h, ohne den Hut sind es 114.8 h.

### "1'000'000 GP" zusammen mit einem Mastery-Ziel: alle Anfänge verloren (p52u)

Der letzte Block der Bibliothekspläne gp100k und gp1m heisst "bis das Ziel erreicht ist". `play` hielt es für Fortschritt, dass die Aktion den Mastery-Pool ihres Skills füllt, sobald irgendein Mastery-Ziel gesetzt ist, auch in einem anderen Skill. "Von MAN stehlen, bis das Ziel erreicht ist" lief so 1e71 Sekunden, die Reparatur kann das nicht beheben (`no`), und jede Liste des Anfangsrennens war verloren (`fit none`). Jetzt zählt es nur, wenn in diesem Skill noch eine Mastery offen ist. 5 Mio. GP + Magic 99 + Mastery Earth Adept Wizard Bottoms 99 + 1 Mio. GP: erster Plan 347 h nach 10 s statt 388 h nach 14 s. In den Zufallspartien trifft das 39 von 1'590. Gefunden mit trace6.js (env DERBY=1: was jede Liste des Rennens ergibt), `fits.js` macht dasselbe für beliebig viele Zufallspartien.

### Womit ein Plan für mehrere Ziele beginnt (fits.js, env SUBS=1)

Bisher standen in jeder Liste des Rennens die Pläne aller Ziele (oder aller bis auf eines) hintereinander. Beispiele, bei denen weniger besser ist: Magic 99 allein, der Rest von der Reparatur dahinter gesetzt, 335.8 h statt 346.6 h für die beste Reihenfolge aller; g138 (zwei Sternbilder, Summoning-Pool, Mastery, Dungeon): 252.6 h aus zwei von fünf Plänen statt 347 h. SUBS=1 probiert alle einzeln und alle Paare; Auswertung fitsum.py.

### Zwillinge: Ziele mit gleichem Aufbau (js/twins.js)

Die Bibliothek hatte jeden Plan für sich gesucht. Mastery 99 von Earth Adept Wizard Bottoms brauchte 104 h (die Aktion selbst), die Robes mit demselben Rezept 128 h (alles aus dem Pool). `twins.js` überträgt die Pläne der ähnlichsten Ziele desselben Skills: Aktion, Produkt und (zweiter Versuch) Material samt dessen Aktion werden ausgetauscht, Mengen im Verhältnis, Levelschwelle angepasst; dann Reparatur, kurzes Aufräumen, die zwei besten je eine Weile `strive`. Probe: Robes 128.2 -> 103.5 h, Fire Adept Boots 128.5 -> 107.8 h; 6 zufällige Ziele: 4 kürzer, zusammen -1.2 %.

### Mehrere Ziele: weglassen, was den Anfang nur länger macht (p52v bis p52y, Vorlage pmc92/pmc93)

- Befund (fits.js mit SUBS=1, bisher 138 Partien): Bei 2 Zielen bringt es nichts, nur mit einem Teil der Zielpläne zu beginnen, bei 3 Zielen im Mittel 0.9 %, bei 5 Zielen 5.5 % (einzelne Fälle 15 bis 27 %). Ein Zielplan aus der Sammlung bringt Training und Käufe für eine neue Spielfigur mit, die der Plan eines anderen Ziels schon enthält.
- `P.whittle(parts, order, secs, made)`: repariert die beste Reihenfolge und nimmt dann einen Zielplan nach dem anderen heraus (die teuersten zuerst), solange der Plan kürzer wird. Grenze ist immer der beste Plan bisher, darum kosten schlechte Versuche wenig. Zurück kommen die Blöcke, `null` heisst: nichts wegzulassen und nicht kürzer als `made`.
- Der Worker stellt diesen Anfang an die zweite Stelle im Rennen (`derby`), wenn es mehrere Ziele gibt.
- p52x: Derselbe Anfang gibt einfach repariert manchmal 222 h und sorgfältig repariert (Werkzeuge zuerst) 340 h, an anderer Stelle umgekehrt. Beides wurde schon gerechnet, jetzt gewinnt der kürzere.
- p52y: Jede Liste hatte 3 s Zeit. Lange Listen (500 Blöcke) waren dann nicht fertig, alle fielen aus, der erste Plan war ein Notplan (Beispiel g294: 1'078 h statt 459 h). Die erste Liste bekommt jetzt Zeit nach ihrer Länge, die weiteren nach dem, was die erste brauchte. Das Rennen nimmt keine weiteren Listen mehr dazu, wenn seine Zeit vorbei ist (bei langen Listen nach dem Dreifachen der ersten). g294 mit zwei Startwerten: erster Plan 434/475 h, Ende 411/414 h.
- Weitere Ausreisser, die damit erledigt sind: g1469 (alle Skills 30 + Mastery Minotaur) erster Plan aus dem Rennen 37.1 h, Ende 32.2 h (vorher 36.7 bis 48.4). g1541 (Volcanic Cave + alle Skills 20) erster Plan 24.2 h, Ende 20.5 h (vorher 24.7 bis 33.2).
- Vergleich in der Cloud (Befehl 12, 240 Partien mit mindestens 3 Zielen, je zweimal; Stand nach 74 Partien): nach 10 s -1.5 %, nach 20 s -1.7 %, nach 40 s -0.5 %, am Ende -0.2 %, kein Fehler.
- Beispiele (Uhr = CPU-Zeit): g124 (5M GP, Magic 99, Mastery 99, 1M GP, Astrology) erster Plan 335.5/344.8 h statt 347.8/345.4, nach 40 s 335.4/335.5 statt 341.3/339.3. g138 (fünf Ziele, Summoning-Pool) nach dem Rennen 201.4/200.2 h statt 212.1/211.1.

### Neue Pläne in der Sammlung: Mastery-Pools und mehrfach geschaffte Dungeons (lib.json `pools`, `clears`)

- Mastery-Pool war die einzige Zielart ohne gespeicherte Pläne: `pool_<Skill>_<Prozent>` für 14 Skills mit 10, 25, 50 und 95 % der Obergrenze ohne andere Mods.
- Dungeons gab es nur einmal geschafft. Für 5x Earth God Dungeon am nachgebauten Spielstand war der Plan daraus 443 h lang (75'000 Raw Beef für das Essen), mit dem Plan des Water God Dungeon davor 140 h: Die bessere Ausrüstung lohnt sich erst bei mehreren Durchgängen. Neu: `dung_<Name>_5`, `_20` und `_100` (ohne Impending Darkness, Into the Mist nur 5).
- `node js/lib.js goals` trägt die Ziele in die Tabellen ein (steht in lib.json), `node js/lib.js <Teil/Teile> <Sek>` macht erste Pläne für alle, die noch keinen haben. js/bases.js kennt jetzt auch Pool-Ziele.
- Vorlage pmc94: `seedKeys` findet zu einem Pool-Ziel die Pläne mit dem nächsthöheren und nächsttieferen Prozentsatz, `capped` kürzt den letzten Schritt auf die gewünschte Menge.

### Kill-Ziele mit einem Anfang aus der Sammlung (firsts.json `kills`, Vorlage pmc95)

- Befund: Für "200 x Ragnar töten" am nachgebauten Spielstand suchte der Worker von null an: erster Plan nach 13 s 1'753 h, nach 155 s 1'060 h. Den Kampf hat die Sammlung längst (item_Ragnar_Godsword 302 h).
- js/firsts.js zählt jetzt auch, in welchem Plan und nach wie vielen Schritten jedes Monster zum ersten Mal bekämpft wird (`kills: { monster: [plan, steps, seconds] }`, die Schritte VOR dem Kampf). In Dungeons zählen alle Monster des Dungeons. 12 Monster kämpft kein Plan, sie bekommen den Eintrag eines stärkeren (nach Kampfstufe).
- Der Worker nimmt für Kill-Ziele diesen Anfang (`firsts`). Keine neue Schnittstelle, firsts.json hat nur ein Feld mehr.
- Prüfprogramm: quick3.js (Zufallspartien mit KINDS=kills,xp,.., schickt vorher `sync` mit `hunt` wie der Mod).

### Zwillinge, Ergebnis (js/twins.js, Cloud-Befehl 8, 26.12.)

- 1'072 Ziele geprüft, 622 kürzer, zusammen 71'211 -> 67'968 h. Am stärksten bei Mastery 50 von Schmuck und Bolzen: Silver Topaz Necklace 32.3 -> 7.7 h, Gold Ruby Ring 42.6 -> 13.1 h, Ruby Bolts 45.8 -> 15.9 h.
- prefix.py (js/lab/tools): Ziele, deren eigener Plan länger dauert als der Anfang eines anderen Plans, der dasselbe unterwegs hat.
- Vorlage pmc96: Ein Monster, das es nur in einem Dungeon gibt (Ragnar: Fire God Dungeon), bekommt als Anfang die Pläne der Sammlung für so viele Durchgänge (`dung_<Name>_{5,20,100}`, `lair` in der Vorlage). Ihr letzter Schritt läuft weiter, bis die Kills da sind. Mit dem Plan für nur EINEN Durchgang kostet jeder weitere fast doppelt so viel Zeit (andere Ausrüstung lohnt sich erst bei vielen).

### Township-Tasks als Ziele (js/lab/tools/tasks.json, taskq.js, mktasks.py; Vorlage pmc97, Patch p53a, own.js `real`)

- Das Spiel hat 110 Tasks und 170 Casual Tasks. Als Ziele in den Zufallstests fehlten sie bisher ganz: "500 x Aeris töten", "1'000 Adamant Arrows + 1'000 Adamantite Bar", "10 x Ragnar", "Kills mit einer bestimmten Waffe". tasks.json hält alle 280 im Zielformat des Workers.
- Ahrenia (Into the Mist) und Bane (Impending Darkness) waren als Kill-Ziel unbekannt, weil die Tabellen sie nur als Varianten führen (`mist:`, `sh:`, `dark:`). `real(x)` in own.js nennt das Monster des Spiels, `withKills` zählt jede Variante dafür, und die Meldung `meta` nennt jetzt auch diese Monster in `fights` und `monsters`.
- p53a: Im Event Impending Darkness fehlte die Verbindung "dieser Kampf bringt den Kill". Für ein Monster, das nur dort kommt, hiess es "never". `byItem` kennt das Event jetzt als Quelle.
- Die Sammlung bekommt eigene Pläne: `many_<Item>_<Menge>` (142), `task_<Id>t` (54, mehrere Dinge auf einmal), `dung_<Name>_500` (3). lib.json: `many`, `times`, `tasks`. js/firsts.js schreibt dazu `tasks`: Plan -> was er bringt. Der Worker nimmt so einen Plan als Anfang, wenn seine Teile unter den Zielen sind (0.7 bis 1.5fache Menge, `several`), und bei einem Ziel "Item x Menge" den Plan mit der nächsten Menge (`near('many_…')`).
- Kills im Freien und Kills mit getragenem Teil haben keine eigenen Pläne, sie beginnen mit firsts.json `kills`.

### Ergebnisse der grossen Vergleiche vom 26.12. abends (Cloud, Tag rel17)

- Kampf-Ziele (p52p, p52q; 180 Partien x 2): 20 s -1.22 %, Ende -0.40 %. Pool-Ziele (p52s; 171 x 2): 40 s -0.55 %, Ende -0.36 %. GP-Ziel + Mastery-Ziel (p52u; 39 x 2): Ende -0.47 %, erster Plan 6.9 -> 5.9 s. Mehrere Ziele (p52v bis p52x; 240 x 2): 20 s -1.59 %, Ende -0.18 %. Nie ein Fehler ("bad 0").
- fits (629 Partien, nur das Anfangsrennen): einzelne Zielpläne weglassen -0.71 %, Paare -0.62 %, beides -1.08 %; bei 5 Zielen -3.5 %.
- fr.q: Neben einem heilen laufenden Plan bringt eine frische Suche nicht mehr als eine zweite normale. Ab 1.1 x der alten Dauer 5 bis 7 % kürzer, darum `torn` ab 6 % + 5 min.

### Mehrere Skills auf 80/90/99: der Massstab "innert 5 %" (gap99.js, 60 Fälle, dist_55n)

- Zwei schnelle Suchen (100 s) gegen eine lange (900 s) am selben Spielstand, Abstand zum besten bekannten Plan (Mitte / Durchschnitt): 2 bis 3 Skills 1.6 / 1.8 %, 4 bis 6 Skills 3.6 / 3.6 %, 7 bis 9 Skills 6.4 / 6.7 %, 10 und mehr 9.8 / 11.0 %. Nach 40 s: 2.8, 5.4, 10.4, 13.9 %.
- tune.js (1'812 Läufe, 110 Einstellungen von `strive` zufällig verstellt): Nur die Zeit für `derby` wirkt messbar. Bessere Anfänge bringen mehr als jede Einstellung.
- Einzelne Läufe schwanken bei 10 und mehr Skills um 2 bis 4 %, auch mit gleichem Startwert (die Uhr zählt CPU-Zeit). Vergleiche darum nur mit q99.js/q99sum.py in der Cloud (42 Fälle mit 4 bis 15 Skills, zwei Startwerte), nie an einem Fall.

### Alte Blöcke, die Suchzeit fressen (Vorlage pmc98, pmc99)

- Nach dem Anfangsrennen plante der Worker jedes von 2 bis 8 Zielen nochmals einzeln (`tuned`), bei Plänen über 100 h bis zu 3 min lang. Seit das Rennen selbst mit den Einzelplänen beginnt, bringt das nichts mehr. Es bleibt nur für einzelne Ziele. Dasselbe bei Kill-Zielen, die einen Anfang aus der Sammlung haben. pm98 (121 Partien x 2): im Durchschnitt gleich lang, kein neuer Fehler.
- LEHRE: Nach jeder neuen Abkürzung den Zeitplan des Workers ansehen (trace11.js mit GLOG=1). Eine Einstellung am Such-Objekt geht verloren, wenn das Objekt neu angelegt wird (`make(1)` für Pläne über 300 Schritte): `beyond` war so seit pmc58 nie gesetzt.

### Reihenfolge der Arbeiten bei zusammengesetzten Plänen (p53d, Vorlage pmc100)

- `P.merged` = aus mehreren Plänen der Sammlung zusammengesetzt, `P.beyond` = aus dem Plan für alle Skills ausgeschnitten. `grind` beginnt dann mit dem, was pro Sekunde am meisten bringt: Kampfstil, Überschuss, `cutback`, Rüstung, Essen, Gegner, Gebete, Verzierungen. Eine Arbeit, die weit mehr als der Durchschnitt bringt, geht gleich nochmals dran (`S.onward`, höchstens viermal).

### Endlose Reparatur und fehlende Erklärung (p53b, p53c)

- `eaten`: Vor einem Magie-Kampf, der alle Runen aufbraucht, legte die Reparatur immer wieder neue Runen bereit (70 Reparaturen statt 56). Blöcke mit "weiter ohne, was ausgegangen ist" und Runen in Kämpfen gelten jetzt als aufgebraucht.
- `brewable`: Ein Trank, den es auch in einer Potion Box gibt, galt als erhältlich, auch wenn die Box selbst keine Quelle hat (Potion Box II kommt nur aus Township). "1'000 Elemental Potion I" endete darum ohne Plan und ohne Erklärung. Jetzt `never` mit `most` 404.

### Kill-Ziele: falscher Anfang (Vorlage pmc103, pmc104)

- Gegner, die es nur in einem Dungeon gibt, beginnen mit dem Plan der Sammlung für diesen Dungeon, das Ende wird durch die Kills ersetzt. Ersetzt wurde der letzte Schritt mit "cleared:", beim Stronghold of the Gods war das ein Schritt in Into the Mist. Jetzt der letzte Schritt in einem Dungeon, in dem der Gegner vorkommt, und was danach kommt, fällt weg. "1 x Mysterious Figure + 4 Ziele": kein Plan nach 275 s -> 554 h nach 13 s. "50 x Turkul Giant + Agility 99 + 1 x Earth Golem": 472 h nach 154 s -> 332 h nach 10 s.
- Kills mit einem getragenen Teil (`Monster@Item`): Der Plan für das Teil ist jetzt auch ein Anfang, allein und vor dem Anfang für den Gegner. "10 x Rancora Spider mit Ancient 2H Sword": 6'076 -> 323 h.

### Gruppen von Skills mit gemeinsamem Plan (Vorlage pmc105, taskq2.js, groups99.json)

- Beispiel 10 Skills auf 99 (neue Spielfigur): Vier Einzelpläne für Attack, Strength, Defence und Slayer durch einen gemeinsamen ersetzt: erster Plan 1'137 h nach 19 s statt 1'231 h nach 24 s, nach 40 s 1'132 statt 1'225 h, nach 100 s 1'119 statt 1'130 h (zwei Startwerte).
- `grouped(goals, state)` im Worker wählt aus `firsts.json` `groups` (Plan -> [Skills, XP, gesparte Sekunden gegen die Einzelpläne]) die Aufteilung, die am meisten spart (dynamisches Programm je zusammenhängende Gruppe). Ein Skill, der fast am Ziel ist, zählt weniger.

### Lange zusammengesetzte Pläne: drei Arbeiten fehlten in `grind` (p54a), Plan für alle Skills nur bei klarem Vorsprung (Vorlage pmc108)

- `strive` (Pläne bis 300 Schritte) kennt `leavings` (was am Ende übrig bleibt, ersetzt das Material eines anderen Rezepts), `outfitting` (Werkzeuge und Boni vor die längsten Schritte) und `press` (gezielte Änderungen an den längsten Schritten). `grind` (darüber) hatte sie nie, weil sie an den gespeicherten Plänen nichts fanden. An frisch zusammengesetzten Plänen finden sie viel: 10 Skills auf 99, derselbe Anfang von 1'136.5 h: `leavings` 11.1 h in 0.4 s, `outfitting` bis 21.6 h in 1.2 s, `press` 22.4 h in 5 s, `capes` 5 bis 6 h in 6 s. Beispiel: Für die letzten Level Firemaking verbrennt der Plan jetzt die Magic Logs, die beim Lumberjack ohnehin anfallen, statt 20 h lang Oak zu fällen.
- `press(p, secs, few, least, known)` geht mit `known` die Schritte der Länge nach durch, jeden einmal. `outfitting(p, secs, most, least)` mit kleinerer Schwelle. Werkzeuge: onejob.js (eine Arbeit allein an einem fertigen Plan), cmpgrind.js (derselbe Anfang, zwei Kerne).
- `lead` (der Plan für ALLE Skills, zurechtgeschnitten) nur noch, wenn er auf Kredit unter 0.9 liegt. 15 Skills auf 90: 0.995 auf Kredit, aber nach 100 s 854 bis 875 h statt 786 bis 804 h mit den Einzelplänen.

### q99: Reihenfolge der Arbeiten bei vielen Skills (Zwischenstand, 14 Läufe je Build)

- p53d + pmc100 gegen pmc99: -1.98 %, dazu pmc101 (`refit` 1 s, `arrange` 8 s): -2.21 % nach 100 s. Abstand zum besten bekannten Plan ab 10 Skills 9.8 -> 6.2 %.

## Version 0.5.18: Steps nennen nur noch, was wirklich da ist (26.12., pmc109)

Fund von kko: "Es möchte mit Leprechaun ausgerüstet Thieving Man ausführen, habe es aber noch gar nicht freigeschaltet." Ursache: Ein Block mit dem Merkmal `e` ("easy") läuft auch ohne das weiter, was fehlt oder ausgeht. Der Kern rechnet ihn dann von Anfang an ohne Tablet, die Meldung des Workers (`show`) nannte aber weiter Tablet, Trank, Rolle und Gebete der ursprünglichen Variante. In 135 gespeicherten Testplänen betraf das 520 von 2'627 Steps mit solchen Dingen. Jetzt nimmt `show` die Variante, mit der der Kern den Block wirklich beginnt (`P.watch` bekommt sie als viertes Argument), und nennt in solchen Blöcken nur, wovon am Anfang mindestens ein ganzes Stück da ist. Pläne und Dauer bleiben gleich. Familiars haben im Spiel keine Level-Voraussetzung zum Ausrüsten (`equipRequirements` leer), Tablets aus dem Bestand dürfen also immer benutzt werden.

## Version 0.5.19: Steps, die niemand braucht

Der Spieler fand Steps, die mit Spielverständnis sofort auffallen (Leprechaun bei Level 45). Darum prüft jetzt ein Programm jeden Step eines Plans so, wie ihn der Mod zeigt, gegen die Rohdaten des Spiels und gegen den gesunden Menschenverstand.

Werkzeuge (js/lab/tools):

- `checks.js`: `require('./checks.js')(T)(P, p, blocks)` gibt Funde zurück: nennt, was nicht da ist; kann nicht getragen werden; zwei Teile im gleichen Platz; Gebet, Gebiet oder Dungeon nicht offen; Kauf ohne Voraussetzung, doppelt oder ohne Geld; Werkzeug ohne Nutzen oder später als möglich; schon erreicht; gleicher Step zweimal; hin und her; winziger Step; sammelt oder verdient zu viel; verkauft und wieder gesammelt; trainiert mehr als nötig; gekauft oder gemacht für niemanden; Teil eines Stücks; viele Stunden für ein einzelnes seltenes Stück.
- `logic.js`: plant typische Ziele (`CASES=cases.json`) oder zufällige Partien im echten Worker und prüft jeden Plan. `recheck.js`: prüft gespeicherte Pläne neu, `LIST=1` druckt die Steps. `groom1.js`: wendet `groom` auf gespeicherte Pläne an, vorher und nachher. `scan.js`: sucht in allen mitgelieferten Plänen lange Steps für ein Einzelstück. `dup.py`: findet Methoden, die es doppelt gibt (die spätere gewinnt still).

Neu im Kern (search.js, Patches lab/next/patches/p54d.py, p55a.py, p55b.py, p55c.py):

- `useless`: Käufe und Dinge, die kein späterer Step trägt oder verbraucht (Mining Gloves für 75'000 GP, Iron Axe nach dem letzten Baum, ein Carp für niemanden, geschmiedete Rüstung, die nie getragen wird), gehen auf einmal, sonst einzeln. Bisher zählte `idle` das erste Stück jeder Ausrüstung immer als nützlich. Jetzt nur noch, wenn es danach jemand trägt oder daraus etwas gemacht wird.
- `waste`: Handschuhe, von denen ein Step weniger als ein Viertel braucht, sind zu teuer. Der Step nimmt die Variante ohne sie.
- `pieces`: Ein Step bis "0.42 Thievers Cape" sammelt im Spiel, bis das ganze Stück da ist. Er geht oder verlangt das ganze Stück.
- `betimes`: Axe, Rod und Pickaxe, sobald die GP reichen, auch mitten in einem Step (Regel des Spielers).
- `orderly`: Handschuhe werden direkt vor dem ersten Step gekauft, der sie trägt, und alle auf einmal.
- `groom`: ruft das alles in dieser Reihenfolge auf, dazu `gather` und `lazy` für die ersten 24 Stunden. Der Mod ruft es vor jedem Zeigen eines Plans auf (Zeile in `post`, Vorlage pmc112), höchstens 0.6 s beim ersten Plan, sonst 1 s, am Ende 3 s.
- `solo` (p55b.py): Für reine GP-Ziele ohne gespeicherten Anfang zuerst die einfachsten Pläne: eine Tätigkeit vom Anfang bis zum Ende. "100'000 GP" mit neuer Spielfigur begann vorher mit 4.2 h und lief je nach Zufall auf 2.0 bis 3.4 h, möglich sind 1.9 h (Mann bestehlen). `ground` nimmt jetzt auch für 30'000 bis 1'000'000 GP einen gespeicherten Plan.
- Anfänge für Mengen eines Items (`reach.js`, `mkfirsts57.py`): Für jedes Item und jede Menge (10, 30, 100 .. 30'000) stehen in firsts.json jetzt zuerst die gespeicherten Pläne, die WIRKLICH als erste so viele davon haben (durch Abspielen aller 2'298 Pläne gemessen), erst danach die geschätzten. "200 Shark" mit neuer Spielfigur: 29 bis 36 h (selber fischen und kochen), aus dem Plan `mast_CHEF99` sind es 100 Stück nach 14.0 h und 300 nach 18.2 h (Koch bestehlen). Auf diese Idee kam die schnelle Suche nie, weil Shark aus der Beute des Kochs erst mit hohem Thieving-Level lohnt.
- `dispense` (nur für die mitgelieferten Pläne): Lohnen sich Stunden für ein seltenes Einzelstück (Message in a Bottle, öffnet die Seahorse), das das Ziel nicht verlangt? Alle Steps, die es brauchen, gehen zugleich (`dependents`), der Rest wird neu gesucht. Direkt danach ist der Plan fast immer länger, erst nach 60 s Suche kürzer. Darum kein Zug der schnellen Suche. Geprüft an 13 der 89 Pläne mit mehr als 8 % für ein Einzelstück: 10 bleiben mit dem Stück kürzer, "alle Skills 40" (46.66 -> 46.31 h, ohne die 8 h Raw Blowfish), Defence 80 (-1.3 %) und Strength 80 (-1.3 %) sind ohne es kürzer und ersetzt.
- `lastly` (p55c.py): Der letzte Step endet mit dem, was das Ziel verlangt. Aus einem fremden Plan übernommen, hiess er "CHEF bis 2'700'784 GP", obwohl 200 Shark gesucht waren.
- `inarow` (p55d.py): Dieselbe Aktion mehrmals hintereinander, nur weil dazwischen Handschuhe, Bankplätze oder Werkzeuge gekauft werden (Assistant Cook bis Level 54, Handschuhe, bis 56, Handschuhe, bis 57), wird ein Step: Alles wird davor gekauft, wenn die GP schon da sind. Der Plan wird dadurch nie länger (genau nachgerechnet, ohne Reparatur).
- `mayeat` in `hide` (planner.js, p55e.py): Ein Diebstahl-Step für GP sah den Bestand des Spielers nicht, auch das Essen nicht. Mit 3'985 Shark in der Bank fing und kochte der Plan darum zuerst 9 Shrimp. Vorhandenes Essen darf er jetzt essen, verkauft wird es weiterhin nicht. Für Kämpfe bleibt der Bestand unsichtbar (dort wären es Hunderte Stück).
- `cellar` (p55g.py): Der Dieb nimmt den Bestand erst, wenn sonst nichts zu essen da ist. In der ersten Fassung ass er immer zuerst das beste Essen (die Seahorses, die ein späterer Kampf brauchte, statt der Pies für diesen Step). Rund ein Fünfzehntel der mitgelieferten Pläne spielte darum nicht mehr wie gespeichert, und der erste Plan für alle Skills 99 kam mit neuer Spielfigur nach 35 statt 18 s und war 8 h länger. LEHRE: `playx.js` nach JEDER Änderung an `play`, `hide` oder `perform` sofort laufen lassen, nicht erst am Schluss.
- `purpose` (p55h.py): Ein Step, der nur trainiert, endete manchmal mit einem Ding, das niemand braucht ("Mummy bis 80 Amulet of Strength" in Slayer 50, übernommen aus einem anderen Plan). Er endet jetzt mit dem Skill, den er trainiert ("bis Attack 47"), bei genau gleicher Dauer.
- `waste` (p55i.py): Handschuhe, von denen ein Step weniger als ein Viertel braucht, gehen auch dann, wenn der Plan ohne sie ein wenig länger ist: höchstens 1 s je 1'000 GP Preis, 2 min und 0.2 % des Plans. In Herblore 70 standen 500 Mining Gloves für 75'000 GP und danach 20 Erze in 54 s. GP, die am Ende übrig sind, zählen im Plan nichts, der Spieler kann sie aber brauchen.
- `solos` (p55j.py): Für mehr als 1 Mio. GP kommt zum gespeicherten Anfang (Diebstahl) die beste Quelle JEDES Skills, auch wenn dafür zuerst trainiert werden muss; das Training setzt die Reparatur davor. Der beste dieser Pläne bekommt nach einem Drittel der Zeit eine eigene Linie mit eigenem Zustand für ein Viertel der Zeit (`afresh`, Vorlage pmc117). Von Anfang an zwischen den anderen Linien (js54q) zog er alle Zeit auf sich. Anlass: 10 Mio. GP im nachgebauten Spielstand brauchte je nach Zufall 31 bis 32 h (Diebstahl) oder 28 h (Tränke); der einfache Plan mit Tränken ist nach 0.2 s Rechenzeit da (36 h ohne jede Suche, Diebstahl 51 h).
- `useless` nimmt danach auch Essen weg, das niemand braucht, weil genug anderes da ist (Fisch und Kochen zusammen).
- `pieces`: "1.03 Thievers Cape" sind im Spiel zwei Stück, also doppelt so lang. Für alles, was mindestens eine Minute pro Stück dauert, gilt die ganze Zahl darunter, wenn der Plan damit aufgeht.
- Vorlage pmc113: Der letzte Block zeigt, was dem Ziel noch fehlt, auch wenn er nebenbei verkauft ("CHEF bis 200 Shark").
- VIELE ITEMS AUF EINMAL (Anlass: 24 Samen je 100 Stück im Spiel des Nutzers), Vorlage pmc114 und pmc115: Bisher hängte der Worker für jedes Ziel einen gespeicherten Anfang an, 24 hintereinander mit 1'326 Genen, jeder für eine neue Spielfigur. Jetzt (`bases`, ab 4 Item-Zielen):
  1. Nur der Anfang für das Ziel, das am längsten dauert, die Reparatur setzt alles andere dahinter. Bis zu 7 solche Anfänge (4 nach Dauer, 3 zweite Möglichkeiten), höchstens 9 s (bis 8 Ziele 4 s).
  2. Am Ende dieses Anfangs: Welche EINE Aktion bringt vieles vom Fehlenden zugleich? Bob the Farmer hat alle Samen. Die Reparatur nimmt für jedes Ding einzeln die schnellste Quelle, eine nach der anderen (Master Farmer bis 100 Magic Tree Seed 68.6 h, dann Bob bis 100 Barrentoe 30.9 h). Bob bis zum langsamsten Ding bringt beides in 52.4 h. Achtung: `src` kennt für Diebstahl nur den festen Preis einer neuen Spielfigur (16-mal zu hoch bei Level 80 mit Mastery 99), darum zählt zuerst, wie viele der fehlenden Dinge eine Aktion abdeckt, und der Plan wird wirklich gerechnet.
  Ergebnis: erster Plan 269 h nach 14 s -> 116 h nach 8 s, 299 -> 40 Steps; nach 80 s 113 h (0.5.18 nach 100 s 157 h). Der Nutzer hatte im Spiel nach langer Suche 101 h. 5 Items im nachgebauten Spielstand 36.8 -> 30.3 h. `head` nimmt für ein Ziel mit Menge zudem den Anfang, der diese Menge wirklich hat, nicht den für ein Stück.
  OFFEN (nach dem Go): dieselbe Überlegung in `mend` (kind "goal"): das erste fehlende Item bekommt heute seine eigene schnellste Quelle, besser wäre die Quelle, die alles Fehlende am schnellsten bringt. Und Quellen mit den echten Raten des Moments für Diebstahl.
- `useless` darf bis zu einer Minute kosten (0.02 % des Plans), wenn dafür ein Kauf oder Step wegfällt, den niemand braucht (p55f.py): 1'000 Mining Gloves blieben in einem Plan ohne Bergbau, weil er ohne sie eine Sekunde länger war. Steps unter einer Minute werden ebenfalls probiert.
- Pakete (Basic Resupply): Das Spiel verkauft ein Paket nur, wenn jede neue Sorte darin Platz hat. `packs.js` prüft das an den mitgelieferten Plänen (71 Käufe in 10 Plänen: immer Platz, dank Polster +10). In einer laufenden Partie mit voller Bank macht der Mod zuerst Platz.
- Gemessen mit neuer Spielfigur (n) und nachgebautem Spielstand (k), 25 s Suche, 0.5.18 gegen 0.5.19: 200 Shark (n) 30.7 -> 16.6 h, 500 Shark (k) 22.7 -> 20.1 h, 100 Runite Bar (k) 23.3 -> 16.2 h, 300'000 GP (n) 5.0 -> 3.6 h, 1'000 Yew Logs, 500 Mithril Bar, 100 Dragon Bones, 2'000 Coal Ore gleich.
- SCHLUSSPRÜFUNG 0.5.19 (Commit a588b723, Kern js54r, Vorlage pmc117, 26.12. 23:01 bis 23:45 CET): 24 typische Ziele und 19 Ziele mitten im Spiel, jedes mit Plan; `playx.js` 2'298 Pläne spielen, 0 nicht; 12 Zufallspartien mit 24 Neuplanungen, 0 Fehler. Lange Ziele (gleiche Rechenzeit, 0.5.18 -> 0.5.19): alle Skills 99 1'466.5 -> 1'463.1 h, dazu alle Masteries 6'002.5 -> 5'979.1 h (mit Overflow 5'833.0 -> 5'835.7 h), alle 80 529.8 -> 528.6 h, alle 60 136.9 -> 135.2 h, Terran God Platebody 305.3 -> 308.1 h, Elder Crown 178.4 -> 178.3 h, Strawberry Cake Mastery 208.5 = 208.5 h (90 -> 80 Schritte). Event Impending Darkness 1'221.8 -> 1'213.0 h, LavaJump 311.8 -> 306.3 h, laufender Spielstand 1'462.0 -> 1'462.8 h, mitten im langen Plan: Block 3 1'572.4 -> 1'575.5 h, Block 150 1'415.9 -> 1'425.8 h, Block 800 775.4 -> 782.8 h (frühere Builds 764 bis 791 h, also Zufall, aber eher am oberen Rand).
- OFFEN: `groom` nimmt bei Plänen über 300 Schritten vor jedem Zeigen 3 s, in der ersten Minute etwa ein Fünftel der Suchzeit. Für `better` reicht vermutlich 1 s, am Ende 4 s wie bisher (Zeile in `post`, Vorlage pmc117).
- LEHRE: Zwischen zwei Prüfungen dürfen keine alten Prozesse weiterlaufen. `kko19.js` hat den Build nur in der Umgebung (DD), `pkill -f dist_78` findet ihn nicht: drei Prozesse liefen 4 min unbemerkt mit und bremsten alles.

## 0.5.22: Summoning durch Benutzen, Stardust, Gloves in Runden (27.12.)

Anlass: kko 27.12. 11:15 bis 11:28 CET. Summoning muss langfristig durch das BENUTZEN der Tablets in anderen Steps leveln, Stardust fällt überall gleich schnell. Daueraufgabe: solche Denkfehler selbst suchen und als Regel einbauen.
- URSACHE SUMMONING: `costs(p, k)` gab den XP von Summoning nur dann einen Preis, wenn das Ziel sie verlangt und ein Step Summoning selbst trainiert. Die XP, die ein Tablet in Woodcutting, Fishing oder im Kampf bringt, zählten für die Schätzung (`combos_`, `extras_`) nichts. Darum: ein eigener Fishing-Step nur für Summoning, die übrigen langen Steps ohne Tablet. Jetzt (p56j.py):
  1. `sides` / `gainBy`: XP nebenbei zählen, höchstens so viele, wie spätere Steps noch extra dafür trainieren (`cost.room`). Preis aus dem Plan gemessen (1.25 x Dauer / XP), nicht der vom Start (der war 5- bis 15-mal zu hoch).
  2. Ein Level, das ein Familiar braucht, ist in der Schätzung frei, soweit es ohnehin noch trainiert wird.
  3. `harness(p, end)`: Solange ein Plan Summoning extra trainiert, kommen Tablets in die langen Steps, die beste Schätzung zuerst, der Step für das Ziel ans Ende. In `strive` als Arbeit 'tabs'.
  4. `aheadBy`: Beim Vergleich mit dem alten Plan ("late") zählt, wie viel Summoning schon erledigt ist.
  5. "easy"-Blöcke (nehmen Tablets/Tränke nur, solange es welche hat) blieben beim Wechsel der Variante easy und bekamen darum nie welche. Jetzt fällt die Markierung beim Wechsel weg.
- WIRTSCHAFT DER TABLETS: XP je Tablet = Intervall (s) x 10 x L/(L+10). Lange Intervalle und billige Familiars sind die günstigste Quelle, bei wenig GP kosten Tablets mehr, als sie bringen.
- STARDUST (p56k.py, `starry` am Ende von `groom`): Steps für Stardust laufen in der offenen Konstellation mit den meisten XP, bei Astrology 99 in der mit der höchsten Mastery unter 99. Lange Steps wechseln, sobald eine bessere Konstellation offen ist (beide Teile mindestens 15 min). Steps für die Mastery einer Konstellation bleiben.
- GLOVES IN RUNDEN (p56h/i.py, `rounds`, `runsout`, `parcels`): Packungen für 2 Mio. GP auf einmal mussten vorher stundenlang verdient werden, obwohl die ersten Packungen die nächsten bezahlen. Jetzt wird in Portionen gekauft, zwischen Teilen derselben Aktion.
- `payers`, `repay`, `funding` (p56g.py): Ein Geldschritt darf wegfallen, wenn spätere Steps das Geld ohnehin bringen. `lonely` (p56a bis c, Vorlage pmc118): Fehlt von mehreren Dingen nur noch eines, wird der Rest dafür neu geplant.
- PRÜFUNG VOR DER AUSLIEFERUNG (27.12., Kern js55k, Vorlage pmc118, Pläne und firsts.json unverändert): alle 2'298 Pläne lassen sich durchspielen. 43 typische und laufende Ziele, hier gerechnet: im Mittel 2.6 % kürzer als 0.5.19 (10 Mio. GP 27.5 statt 32.3 h, 200 Shark 12.2 statt 16.6 h, Thieving 60 14.6 statt 15.8 h), keines über 3 % länger. Cloud (160 Teile, alt und neu mit derselben Suchzeit): laufende Spielstände im Mittel -3.3 %, typische Ziele -0.6 %, Ziele mit Summoning -0.6 bis -0.9 % (einzelne bis -9 %). Lange Ziele gleich (all99 1'463 h, all99m 5'983 h, Overflow 5'832 h, all80 527.7 h), The Lava Lake 301.1 statt 309.3 h. Zufallspartien (`roam_h.js`, 12 Gruppen zu 4 Partien): keine Abstürze, kein Plan, der nicht spielt; ein "never" für 1'000 Seeing Gold Potion I (niedrige Stufe geht bei hoher Mastery nicht mehr, gewollte Meldung).

## 0.5.25: Denkfehler in langen Plänen, weniger Speicher (27.12.)

Anlass: kko 27.12. 12:52/12:53 CET: Fehler sind bei langen Plänen offensichtlicher, die fertigen Pläne selbst durchgehen. Methode: einen frischen langen Plan mit einer Liste von Kritikern lesen (`x_view.js` Steps mit XP/h und GP, `x_lap.js` jeder lange Agility-Step gegen alle Hindernisse, `x_fights.js` jeder lange Kampf gegen die anderen Gegner, `x_gearw.js` fehlende Ausrüstung, `x_foods.js` Essen, `x_funds.js` Guthaben, `x_slots.js` was die Bankplätze belegt, `x_npc.js` Diebstahl und GP), dann jeden Verdacht mit einem reparierten ganzen Plan prüfen. Schätzungen erster Ordnung täuschen oft: Von zwölf Verdachtsfällen hielten fünf.

- NEUE REGELN (alle in `grind`, damit auch in den gespeicherten Plänen; Reihenfolge der Patches p56l bis p57d, dann p57f):
  1. `serves` (p56u, p57b): Ein Step, der in einem fertigen Skill weiterläuft, endet nach dem, wofür er wirklich da ist. Ein GP-Step, dessen GP am Ende niemand braucht, zählt für seine XP.
  2. `sprees` (p56r bis p56w): Ganze Strecken von GP-Steps samt den Käufen dazwischen fallen auf einmal weg, die Reparatur setzt zurück, was nötig ist.
  3. `assay` (p56v): Jeder lange Step gegen jede andere Aktion, die demselben Zweck etwa gleich schnell dient, mit dem Zustand zu diesem Zeitpunkt; auch nur für einen Teil des Steps (p57b).
  4. `harness` für lange Pläne (p56q, p56u, p56y): Tablets für jeden Step ab einer Stunde (später ab 20 min), Steps nur für Summoning ans Ende. Preise aus der Zeit des Steps (`glance`).
  5. `tarry`, `ownwares`, `leavings` (p56m, p56o, p56p): Training wartet auf Material, das später übrig bleibt (Firemaking auf die Yew Logs), Tablets aus dem, was der Step selbst bringt.
  6. Zwei Familiars ohne freigeschaltete Synergie (p56z, p56z2, Variante mit `#apart`): Das Spiel erlaubt es, jedes benutzte Tablet bringt Summoning-XP. Sobald die Marks da sind, ist es die Synergie. Gegen den Spielcode geprüft (Abweichung +0.5 %, höchstens 2.8 %).
  7. AGILITY (p57b, p57d): `demolish`/`strip` reisst ein Hindernis mit Nachteil hinter der letzten Runde ab (Gen `raze`, im Mod "Tear down the obstacle in slot n"), `pave` baut eines, das einem langen Step hilft, vor diesen Step, `coursework` prüft für die acht längsten Agility-Steps jeden Platz des Parcours gegen alle anderen Hindernisse und stellt danach den besseren Zustand her (nichts, das alte wieder bauen oder abreissen). Fund: 57 h Runden ohne Heat Trap.
  8. NICHTS KAUFEN, WAS NIEMAND BRAUCHT (p57g, `useless`, in `groom`): Bisher fielen nur Handschuhe hinter ihrem letzten Gebrauch und Ausbauten ohne Nutzen weg. Jetzt auch mehr Handschuhe, als die Steps danach abnutzen, ein Skillcape oder ein verzierter Helm, den niemand anzieht, und Leder, das am Ende übrig bleibt: alles auf einmal, sonst die Hälften der Liste. Gefunden in den langen Plänen: All Skills + Masteries 99 kaufte über 20 Paar Thieving Gloves und 4 Paar Gem Gloves zu viel (44 Steps weg, 39 min kürzer), All Skills 99 ein Woodcutting Skillcape für 1'000'000 GP (−30 min), All Skills 90 je zwei Smithing und Cooking Gloves. Werkzeuge: `x_unused.js`, `x_glv2.js`, `x_capes.js`, `x_useless.js`.
- `leash` (14'400 s): Ein geänderter Plan, der so weit hinter dem alten zurückliegt, wird aufgegeben. Züge, die erst am Ende aufholen, setzen 0 und stellen den alten Wert danach wieder her.
- WIRKUNG AUF LANGE ZIELE (Cloud, 60 min Suche ab dem gespeicherten Plan): siehe Tabelle unten.
- SPEICHER (p57c, Vorlage pmc119): All Skills 70 aus einer laufenden Partie braucht im Browser höchstens 1.14 statt 1.42 GB (Live-Speicher 304 bis 358 statt 407 MB). `intern` legt gleiche kleine Listen der Tabellen nur einmal an (83 MB → 12 MB), `ctxs` behält nur die zuletzt gebrauchten 9'000 bis 18'000 Einträge, gespeicherte Pläne liegen als Uint8Array ausserhalb des Heaps und höchstens 12 davon ausgepackt. 24 Pläne spielen damit auf die Sekunde gleich; mit eingefrorenen Listen schreibt keine Suche in eine geteilte Liste. Dazu die Bremse bei wenig Speicher ("larder").
- GEPRÜFT UND RICHTIG SO (nicht nochmals untersuchen): Thieving Gloves beim Golbin (ganzer Plan ohne sie 34 bis 59 min länger), Merchant für Thieving 57 bis 87, fehlende D-hide/Wizard-Ausrüstung in all90 (repariert +0.3 bis +2.5 h), Agility-Kette in all70 früher (298 einzelne Verschiebungen, keine besser; die ganze Kette früher +4 bis +16 h), Furious Horned Elite in all99 trotz doppeltem Essen (bringt die Slayer Coins für die Pakete, andere Gegner +20 bis +85 h), bessere Geldwege: Mit 1'000 Mio. GP vom Start weg wird all80 nur 0.4 % kürzer, all90 0.1 %, all99 1.4 %.
- PREIS DES ESSENS: 0.45 s je Einheit stimmt, wenn dafür eigens gefischt und gekocht wird. Kommt das Essen aus Cooking, das ohnehin nötig ist, spart eine Einheit weniger nur etwa 0.14 s. Darum Ausrüstung und Gegner immer mit dem reparierten Plan beurteilen.
- PRÜFUNGEN KORRIGIERT (`checks.js`): "bank over full" zählte auch, was verkauft werden darf (jetzt `room`), "can not wear" und "names what is not there" gelten nur noch, wenn der Step selbst das Level oder das Stück nicht bringt.
- NEUE PLÄNE DER SAMMLUNG (h, alt 0.5.22 → neu; alle elf laufen ab einem neuen Spiel ohne eine Reparatur, `playx.js`):

  | Ziel | alt | neu |
  |---|---|---|
  | All Skills 20 | 11.26 | 11.23 |
  | All Skills 30 | 22.44 | 19.61 |
  | All Skills 40 | 46.31 | 39.55 |
  | All Skills 50 | 67.41 | 65.14 |
  | All Skills 60 | 139.44 | 128.07 |
  | All Skills 70 | 264.68 | 243.06 |
  | All Skills 80 | 535.36 | 453.64 |
  | All Skills 90 | 882.92 | 858.41 |
  | All Skills 99 | 1'469.39 | 1'449.38 |
  | All Skills + Masteries 99 | 5'956.97 | 5'800.42 |
  | dasselbe mit Overflow | 5'779.67 | 5'614.34 |

- `settle.js` (neu): Ein Plan aus der langen Cloud-Suche beginnt mit einem nachgebauten Zustand (1 XP Hitpoints mehr) und kennt die Merkmale des Workers (`P.sure`). Fünf der zehn Pläne liefen darum ab einem echten neuen Spiel nicht genau. `settle.js` spielt, repariert, sucht weiter und schreibt nur, was nach dem Speichern und Wiederlesen so läuft. IMMER benutzen, bevor ein Plan in die Sammlung kommt. `fpipe.sh` rechnet danach firsts.json neu.
- ALL SKILLS + MASTERIES 99 durchgegangen (Diebstahl 573 h, Kampf 547, Runden 479, Astrology 437, Runecrafting 422, Mining 397, Herblore 394, Fishing 382 ...). (a) Hindernisse mit Bonus auf alle Mastery-XP (BoulderMove +8, TreeHang +5, TreeClimb und WaterJump +3) stehen erst nach 1'976 bis 2'440 h; davor macht der Plan aber vor allem Kämpfe, Waren und XP. Der gespeicherte Plan von own_agi_BoulderMove (504 h) an den Anfang gestellt: +250 h (Woodcutting 99 so früh kostet 120 h mehr). (b) 109 der 479 h Runden laufen auf Hindernissen, die schon Mastery 99 haben. Das ist weniger schlimm, als es aussieht: Ihre Mastery-XP füllen den Pool. Ein ganz neuer Rundenplan (`x_circuit.js`) brauchte etwa 38 h mehr. (c) Andere Hindernisse zwischen den Runden (`x_ten.js`): −8 h, mit Overflow −17.5 h, in den Plänen oben enthalten. `pave` schaut nur auf Steps über 0.4 % des Plans, das sind hier 23 h.
- GEPRÜFT UND VERWORFEN: `omni` (p57e, pmc120, p57e nicht im Kern): eine einzige Quelle für mehrere fehlende Dinge schon beim Aufbau des Plans. Örtlich an fünf Samen-Zielen etwas besser, in der Cloud (14 Ziele, bis 3 Startzahlen) nach einer Minute 1.0 % länger und der erste Plan 5.3 % länger und 1.8 s später.
- FIREMAKING MIT MAGIC LOGS STATT YEW LOGS (Hinweis aus dem Test der Vollversion): 5 % mehr XP/h ab Level 75, aber ein Magic Log bringt verkauft 600 GP. Ganzer Plan (Firemaking, Woodcutting, Fishing, Cooking 99) mit Magic Logs für die letzten 6/13/30 % des Steps: 14 min, 2 h 57 min und 6 h 53 min länger. So richtig, wie es ist.
- PAKETE MIT SLAYER COINS (Standard/Generous Resupply) sind berücksichtigt: All Skills 90 kauft 48 und 44 davon, von 1.98 Mio. Coins bleiben 218'000 übrig.
- ABSTURZ BEHOBEN (p57f, `arms.js`): "Cannot read properties of null (reading 'two')", wenn für einen Kampf keine Waffe etwas bringt.
- FUNDE IN STAPELN (p57h, `js/heaps.js`, Tabelle `T.heap`; Fund aus dem Vollversionstest mit All Skills 70): Ein Step "Leech bis 1 Emerald" war mit 30 Kills geplant, im Spiel gab es nach 461 Kills keinen. Grund: Die Raten kennen nur den Mittelwert. Ein Leech gibt mit 1/101 eine Chest of Witwix, darin mit 12.7 % 1 bis 50 Emeralds. Das sind im Mittel 1 Emerald auf 31 Kills, in Wahrheit aber alle 800 Kills etwa 25 auf einmal. Dasselbe gilt für alle Truhen, für Monsterbeute in Stapeln (Runen, Pfeile, Raw Beef) und für Diebesgut.
  - Tabelle: je Aktion, Monster, Dungeon und Slayer-Klasse [Item, b, o, ...]: b = Stück je Fund, o = wie viele der letzte Fund im Mittel zu viel bringt, (E B² / E B - 1) / 2. Nur Funde ab 1.2 Stück, 744 Einträge, 13 KB. `node js/heaps.js <Ordner mit melvorDemo.json und melvorFull.json>` NACH allem anderen, was js/tables.json ändert.
  - `P.finds(a, i, q)`: So viele Stück müssen nach dem Mittelwert hereinkommen, bis q da sind: max(b, min(b q, q + o)). `P.fewer` ist die Umkehrung. Ein Block mit Ende "have" oder "goal" wartet darauf (`perform`), die Wahl der Quelle (`choose`, `now`, `roughly`, `justly`, `fairly`, `recast`, `instead`, `rivals`, `route`) rechnet damit. Beifang eines anderen Steps erfüllt ein Ziel nicht mehr, solange er kein ganzer Fund ist.
  - Beifang für spätere Rezepte wird weiter linear gezählt (über einen langen Plan stimmt das im Mittel).
  - WIRKUNG: Von 2'298 gespeicherten Plänen waren 115 um mehr als 1 % zu kurz gerechnet, 50 um mehr als 5 % (1 Blood Rune 7.9 statt mindestens 36 h, 1 Ancient Rune 29.7 statt gegen 100 h). Sie wurden in der Cloud neu gesucht (`renew.js`, `mklg5.py`).
- EINZELSTÜCKE GEPRÜFT: All Skills 30 braucht Runecrafting 35 bis 40 und Bone Offering (ohne +11.5 min), All Skills 60 braucht Bone Offering für Magic (ohne +857 min), im nachgebauten Spielstand sind 500 min Raw Blowfish bis zur Message in a Bottle richtig (ohne +41 min).
- LANGE PLÄNE EINZELN GEPRÜFT (27.12. 16:30 bis 16:50 CET, Werkzeuge `x_late.js`, `x_gpdrop.js`, `x_combo.js`, `x_star.js`, `x_swap.js`, `x_left.js`):
  - Reihenfolge: Stünde jeder lange Step dort, wo er am schnellsten ist (mit seinem eigenen Level und Pool), wären All Skills 60 höchstens 3.4 %, 99 höchstens 4.8 % und 99 + Masteries höchstens 6.6 % kürzer. Einzeln verschoben und repariert werden von 90 Steps nur zwei schneller (15 und 27 min). Die Reihenfolge stimmt also.
  - Varianten (Tablets, Potions, Gloves): die 60 besten anderen Vorschläge je Plan wirklich eingesetzt und repariert: je einer wird schneller (4 und 2 min). Die Schätzung `combos_` rechnet mit dem Zustand am Anfang des Steps und verspricht darum viel zu viel.
  - Einzelstücke (Ausrüstung): 41 und 26 Steps "bis 1 Stück" einzeln weggelassen: zusammen höchstens 24 min.
  - Stardust: höchstens 1 bis 3 min je Step wären in einer anderen Konstellation zu holen; die gewählte bringt meist die Mastery, die danach gebraucht wird.
  - Roher Fisch: am Ende bleibt in All Skills 99 nichts, in All Skills 80 nur Raw Crab aus Kämpfen (gibt weniger XP als der Fisch, der beim Fishing anfällt).
- NEU IN p57i:
  - `sprees` schaute nur Strecken von GP-Steps an, die 0.4 % des Plans ausmachen (bei 5'900 h also ab einem Tag). Findet es nichts mehr, nimmt es jetzt immer kürzere, bis 5 min. All Skills + Masteries 99: 10.4 h kürzer (16 h Fisherman nur für GP waren unnötig), All Skills 99: 47 min.
  - `pave` (Hindernisse vor langen Steps) sah immer nur die zwölf längsten Steps. Wer nichts mehr zu versuchen hat, macht jetzt dem nächsten Platz (18 und 8 min).
  - `betimes` (Werkzeuge, sobald das Geld reicht) zählt jetzt auch das Geld, das als Ware in der Bank liegt, und versucht ein Werkzeug auch vor dem ersten langen Step, dem es hilft, wenn das Geld dafür erst verdient werden muss.

- NEU IN p57l BIS p57n (27.12. abends; Anlass: 11:27 und 12:53 CET "suche selbständig nach Denkfehlern", "deine resultierten Pfade überprüfen"):
  - `ripen` (p57j): Training wartet auf die besseren Produkte. Bisher wurde Smithing 80 mit 25'000 Iron Bars fertig trainiert, danach fielen Tausende Mithril Bars an. Jetzt wird für jeden langen Trainingsstep gefragt, welche bessere Aktion mit dem Material, das später ohnehin entsteht oder billig wird, an seine Stelle treten kann, und der Step rückt dorthin. `todays` (p57l) rechnet dafür den Preis eines Stücks mit Level, Werkzeug und Boni dieses Zeitpunkts; die festen Preise (`now`, `costof`) stammen vom Anfang des Plans (ein Mithril Bar 24.5 s statt 3 s). Auch `recast` in der Reparatur fragt jetzt nach diesem Preis, sonst tauschte sie den besseren Step wieder zurück.
  - STARDUST IN DER REPARATUR (p57m, `sky`, `shines`): Fehlender Stardust kommt sofort aus der Konstellation mit den meisten XP, bei Astrology 99 aus der mit der höchsten Mastery unter 99. Ein Step, der für die Mastery eines Sterns in einer schwächeren Konstellation bleibt, nennt die Mastery als Ende; der Rest geht in die bessere (`starry`).
  - MARKS (p57n, `marker`, `instead` für Steps "bis n Marks"): Marks fallen mit jeder Aktion eines Skills gleich oft. Die Reparatur nahm die mit dem billigsten Material (175 min Bread für den Pig-Mark, 547 min Leather Boots für den Monkey-Mark). Jetzt zählt jede Aktion um so viel weniger, wie ihre XP wert sind, solange diese XP noch gebraucht werden; `assay` prüft auch diese Steps.
  - AUSRÜSTUNG NACH DEN ZUTATEN (p57n, `attire`): Was in einem Step getragen wird, war nach dem Step allein gewählt (Gen `w`: 0); den Versuch "auch nach Material" (`look`) machte die Suche nach der Dauer der Steps, also fast nie bei kurzen. Die letzten Level der Farming Potion dauern 86 min, brauchen aber 4'518 Snape Grass, 47 h Thieving; die Crown of Rhaelyx spart davon ein Drittel und lag in der Bank. Jetzt rechnet `attire` jeden Step mit jeder Art der Ausrüstung, Zeit und Material zu den Preisen dieses Plans, und ändert alle lohnenden auf einmal (sonst halbiert es die Gruppe). All Skills + Masteries 99: 504 Steps, 14 h in 27 s.
  - WERKZEUGE: `x_waste.js` (Zeit je Step gegen den Wert seiner noch gebrauchten XP, Raten aus den Plänen für einen einzelnen Skill, die `x_rates.js` und `rts.sh` schreiben), `ratecmp.py` (langer Plan gegen Einzelpläne je Level-Band), `t_inst.js` (was andere Aktionen versprechen und halten, `TRY=5`), `t_marks.js`, `x_perin.js` (Mastery-XP je Stück einer Zutat für jede Variante und jedes Kleidungsstück), `lsum.py`, `x_bysk.js`.
  - GEPRÜFT UND RICHTIG SO (nicht nochmals untersuchen): Merchant statt Fisherman für Thieving 60 bis 90 (all80 +25 bis +41 h, all90 +15 bis +24 h ohne ihn), Giant Crab für Strength 80 bis 96, 23'000 und 146'000 Rune Essence am Stück (mit Mole und Crow +8 h, mit Adamantite zusammen +9 h), 8 h Raw Seahorse bis zum Ancient Ring of Skills, Dragon Arrowtips vor statt nach Smithing 99 (-0.6 h), Anfang eines kleineren Ziels als Anfang des grösseren (4 bis 6 % länger auch nach 60 s Suche), Item Alchemy III statt Giant Crab mit Magic.
- NEU IN p57o BIS p57s (27.12. gegen 18 bis 19 Uhr; dieselbe Methode, vor allem die Pläne für All Skills 80, 90 und 99 + Masteries Step für Step):
  - KEIN TEURES MATERIAL ESSEN (p57o, `uneaten`): Kämpfe und Diebstahl assen das Essen, das gerade am meisten da war. Darunter war Material, das später eigens gesammelt wird (2'565 Snape Grass, 19 h Thieving). Jetzt behält ein Step so ein Essen, wenn das den Plan kürzer macht (`b`, im Mod `leave`): alle auf einmal, sonst die Hälften der Liste. All Skills + Masteries 99, wie ihn der Worker spielt: −32 h in 5 s.
  - PREIS EINES STEPS NACH DEM PLAN (p57q, `outlay`): Was seine Zutaten kosten, sagt der Plan selbst (`costof`, dazu nur so viel, wie eigens dafür gemacht wurde). Der feste Preis (`unit`) eines späten Stücks ist der einer neuen Spielfigur und damit bis 100'000-mal zu hoch: Eine Potion zählte 167'639 h. `assay`, `harness` und `attire` nehmen sich die Steps in dieser Reihenfolge vor, teure kurze Steps kommen also zuerst.
  - `tarry` wurde seit p57i nur dem Namen nach gerufen (gleicher Name wie in einem Mixin): seit p57j läuft es wirklich. LEHRE: Vor jedem neuen Namen in ALLEN Dateien suchen, `mix.py` prüft es.
  - `costof` (p57k) hing davon ab, in welcher Reihenfolge gefragt wurde (Kreise von Rezepten): Jetzt wird jeder Wert bis zum Ende gerechnet und behalten.
  - STEPS, DIE NICHTS TUN (p57r, `hollow`): All Skills 80 baute Tree Balance 424-mal hintereinander, All Skills 90 253-mal. Grund: `betimes` (Käufe früher) verschob den Bau eines Hindernisses, das ein zweites Mal gebaut wird, vor den Abriss des ersten; er tat dort nichts, und die Reparatur setzte dahinter einen neuen ein, jede Runde einen mehr. Der Mod zeigt solche Steps nicht, aber jedes Nachspielen ging durch alle. Jetzt verschiebt `betimes` nur, was an der neuen Stelle etwas tut, und `grind` wirft leere Käufe weg (`strip`). All Skills 80: 1'054 → 643 Steps.
  - VOLLE BANK UND ZU WENIG GELD (p57s, `sofar`, `novel`; Zufallstest roam1001 g0): Der erste Plan kam erst nach 262 s. Die Bank war voll und das Geld reichte nicht für die Plätze samt Polster, also kam ein GP-Step davor. Der brauchte selbst einen Platz, verlangte dieselben Plätze, und so fort. Jetzt kauft der Plan beim zweiten Mal, was das Geld hergibt, wenn das für den GP-Step reicht, und den Rest des Polsters mit dem nächsten Kauf; reicht es nicht, nimmt er den Weg zum Geld, der am wenigsten neue Sorten in die Bank bringt.
  - GEPRÜFT UND RICHTIG SO (nicht nochmals untersuchen): Kochen nebenbei mit Carrots und Sweetcorn (ohne +3 bis +17.6 h), 23 h Cyclops bis zu den Runite Ores (Mining +17.7 h, Miner +37 h), 23.5 h Bob the Farmer für Carrots (Merchant +6.5 h), wofür die Mastery-Pools ausgegeben werden (in Herblore, Crafting, Fletching und Summoning zahlen sie zuerst, was teure Zutaten braucht; Large Horn, Emerald, Diamond und Ruby fallen in nötigen Steps ohnehin an), Rune Essence am Stück, Yew statt Magic Logs.
  - WERKZEUGE: `x_job.js` (ein einzelner Zug von `grind` auf dem Plan, wie ihn der Worker spielt), `x_pay.js` (was die Pools bezahlen und was dieselbe Mastery von Hand kostet), `x_out.js` (Zutaten eines Steps mit beiden Preisen), `x_get.js` (jeder Step, der den Bestand eines Items ändert), `x_at.js` (Level und Gewinne eines Steps), `t_job2.js`.
  - FALLE: Ein Plan, der im Worker aus dem nachgebauten Zustand gespielt wird, wird repariert und ist 0.3 bis 1.2 % länger als ab einem echten neuen Spiel (All Skills + Masteries 99: 5'850.8 statt 5'804.5 h). Immer in derselben Welt vergleichen.
- WERKZEUGE AUCH MITTEN IN LANGEN STEPS (p57t, `betimes`): Der Zug "Kauf früher" nahm sich die Käufe der Reihe nach vor und kam in langen Plänen nie bis zu den Rods. Jetzt kommen zuerst die Werkzeuge an die Reihe (Rods, Axes, Pickaxes, geordnet nach der Zeit, die vor dem Kauf ohne sie gearbeitet wird), danach die übrigen Käufe, und der nächste Aufruf macht dort weiter, wo der letzte aufhörte (`halted_`). Ein GP-Step, dem das Werkzeug selbst hilft, wird beim Preis des Werkzeugs geteilt: erst das Geld für die Rod, dann mit ihr weiter (kkos Regel vom 23.12.). Aus späteren GP-Steps wird nur genommen, was für diesen Kauf gespart wurde. All Skills 99 ab kkos nachgebautem Spielstand: −40 min in 25 s (vorher 0 in 20 s), All Skills + Masteries 99: −26 min, mit Overflow −250 min.
- ANZEIGE "SELL FIRST IF YOU LACK GP" (27.12. 19:10 CET, kko: "ich habe nur 1x chapeau noir..."; Vorlage pmc121, `sold`): Der Plan rechnet mit Durchschnittswerten, ein Thieving-Step bringt im Mittel zum Beispiel 0.07 weitere Chapeau Noir. Verkauft wurde immer nur dieser Überschuss (`keep` = 1), die Liste rundete ihn aber auf "1x" auf (nachgestellt: 11 Steps mit einem einzigen Stück). Jetzt zählen nur ganze Stücke über dem, was nach dem Step bleibt: bei Ausrüstung nie das letzte, bei anderen Dingen das erste ab einem halben. Die Automatik des Mods hätte das letzte Stück auch vorher behalten (`sell`, `free`).
- OBSIDIAN CAPE (pmc122): sein Bonus (+1 Melee Defence je Defence-Level, +1 Ranged Defence je Ranged-Level) steht im Spielcode (player.js), nicht in den Daten. Darum fehlte es in `keep`; das letzte wird jetzt auch nie verkauft. Als Ausrüstung für Kämpfe kennt der Kern es noch nicht (offen). Alle anderen 772 Ausrüstungsteile geprüft (`t_keep2.js`): Was einen Bonus hat, bleibt.
- LEVEL MITTEN IM STEP (p57v, `betimes`, `toolsin`): Gefunden im Plan für All Skills 70 einer Figur mit Thieving 64: Ein Step fischte 3.3 h von Fishing 30 bis 44, die Mithril Rod (ab Level 35) kam erst 1.3 h danach. Gesucht wurde nur vor Steps, die mit dem nötigen Level beginnen. Jetzt wird ein Step auch dort geteilt, wo er das Level erreicht, selbst wenn das Geld davor noch fehlt. Ein Step mit fester Dauer (`sec`) endet danach mit derselben XP statt nach derselben Zeit, sonst täte er mit der besseren Rod mehr als nötig. In diesem Plan −8 min in 2 s.
- `betimes` ALS EIGENE ARBEIT IN `grind` (p57u, p57w): als drittes nach dem Start kostete es in 120 s mehr, als es brachte (lg11, 7 lange Ziele, je 3 Startzahlen: im Mittel 0.4 % länger, All Skills 60 +1.8 %). Jetzt kommt es erst spät in der ersten Runde. Jeder gezeigte Plan geht ohnehin durch `groom`, das `betimes` ruft.
- THIEVING GLOVES NOCHMALS GEPRÜFT (`x_tglv.js`, All Skills 70 ab Thieving 64, 23 Käufe zu je 100'000 GP): alle weg +67 min, einzelne +16 bis +24 min, nur der letzte Kauf −4 min. Nach Thieving 70 kauft der Plan keine mehr. Richtig so.
- LÜCKE IM TEST: Die Zeilen der vier Fälle mit 24 Samen-Sorten (`vcases.json`, kkos Ziel vom 26.12.) waren in lg4 bis lg10 bei 360 Zeichen abgeschnitten und fehlten darum in den Auswertungen. Jetzt eigene Auswertung (`vv.sh`).
- FEHLENDE LEVEL FÜR BESSERE WAFFEN ZUERST (p57x, `armour`): All Skills 99 ab kkos nachgebautem Spielstand dauerte 1'466 h, ab einem neuen Spiel 1'456 h. Der Vergleich der beiden Pläne nach Skills (`cmpsk.sh`, `x_cb.js`) zeigte: Im Plan der Sammlung war Attack vor dem langen Strength-Training zufällig bei 65, ab kkos Spielstand bei 63 (es fehlten weniger Slayer Coins, der Step davor war kürzer). Die War Axe (Attack 65) lag in der Bank und wurde 100 h lang nicht getragen: 95.6 statt 108.4 k XP/h. Jetzt prüft die Suche nach Ausrüstung für alle Kämpfe auch Stücke, deren Level noch fehlt (höchstens 25 Level, höchstens zwei Skills): Zuerst werden die Level trainiert, das kostet wenig oder nichts, wenn das Ziel sie ohnehin verlangt. Ergebnis −19.5 h in 14 s (War Axe bei Attack 65, später Warberd bei Attack 70). Was ein Stück kostet, wird zur Zeit des Kampfes gefragt: Am Anfang ist fast kein Gegner besiegbar, darum galt seine Beute als unerreichbar. Und `grind` macht das in langen Plänen jetzt als Erstes statt erst nach zwei Minuten.
- LEHRE: Ein Plan der Sammlung hängt an Leveln, die er nebenbei erreicht. Nach dem Übernehmen in einen laufenden Spielstand immer mit dem Plan für ein neues Spiel vergleichen: Wer schon Fortschritt hat, darf nicht länger brauchen.
- Noch mehr Level eines anderen Kampf-Skills zuerst (ohne neue Waffe) bringt nichts (`x_drill.js`: All Skills 99, Attack +2 bis +20 vor Strength, Defence +2 bis +20 vor Attack und Strength: jedes Mal länger).
- GEPRÜFT UND VERWORFEN, `postpone` (p57y): Training, das später viel schneller geht, wegnehmen, damit es der Plan erst dann nachholt, wenn er die Level braucht (Anlass: 6 h Cow mit 18'000 XP/h, später sind es 90'000). Alle Kandidaten zusammen, halbiert und nochmals halbiert: kein Gewinn. Die 60 grössten einzeln (`x_pp.js`, All Skills 99 neu und kko): 58 länger, einer gleich, einer nicht spielbar. Die Level werden vom nächsten Step gebraucht (Cow: Strength für die Frozen Cove). Die Schätzung "später geht es schneller" allein sagt nichts.
- GEPRÜFT, Prayers/Potions/Tablets, denen nur ein Level fehlt (`x_zl.js`, All Skills 99): zusammen 16 h, wenn die Level nichts kosteten. Chivalry und Piety (Prayer 83, vorhanden 75) sparten 6.9 h im 70 h langen Giant-Crab-Step, brauchten aber 1.46 Mio. Prayer XP vorher. Nicht eingebaut.
- TESTS DES KERNS 0.5.25 (Cloud, 72 Kerne; "nach einer Minute" = Mittel aller Startzahlen je Ziel):
  - lg12, 48 Ziele, 0.5.22 gegen den Stand vor p57x: nach einer Minute 1.7 % kürzer, erster Plan 0.7 % kürzer und 0.1 s früher. All Skills ab kkos Spielstand: 80 −15.3 %, 70 −9.5 %, 90 −2.4 %, 60 −2.0 %, 99 + Masteries −3.2 %.
  - `vv.sh`, 24 Samen-Sorten zu je 100, 21 Läufe: 104.2 h gegen 104.8 h (0.5.22 mit dem neuen Kern nachgespielt). 300 s Suche brachten hier nicht mehr als 60 s.
- WAFFEN-REGEL FRÜHER (p57z, p58a, Vorlage pmc123): Im Test lg13 (100 s) fand nur die Hälfte der Läufe die War Axe. Drei Ursachen:
  - `grind` nahm eine Arbeit der ersten Runde auch dann von der Liste, wenn vom Stück (8 s im Mod) nur noch eine Sekunde übrig war. Jetzt wartet sie auf das nächste Stück (p57z).
  - `refit` (Übernahme eines gespeicherten Plans in ein laufendes Spiel) braucht bei All Skills 99 rund 90 s, erst danach kam `grind` dran. Jetzt sucht `refit` nach den ersten Versuchen selbst nach Ausrüstung und fehlenden Leveln (`armour`, höchstens 6 s) und setzt, was hilft, auch in den gespeicherten Plan ein, damit alle weiteren Versuche es haben (p58a).
  - Rund ein Drittel der Zeit ging in das Aufräumen (`groom`, 3 bis 6 s) vor jedem Zeigen, auch wenn der Plan danach nicht gezeigt wurde. Lange Pläne werden jetzt nur noch aufgeräumt und gezeigt, wenn sie anders und klar kürzer sind, sonst höchstens ein Fünftel der Zeit (pmc123).
- "DER PLAN WIRD WÄHREND DER SUCHE LÄNGER" (All Skills 90 ab kkos Spielstand: 853 → 861 h) ist kein Fehler: Die ersten Pläne verkaufen Beute, deren Neusammeln 45 h kosten würde, der letzte nur noch solche für 10 h. Dafür kauft er 22 Bankplätze mehr (39 auf einmal für 114 Mio. GP bei 360 h). Gemessen wird Plandauer + Neusammeln: 898 → 871 h. Feld `sold` in der Meldung `plan`. Werkzeuge `x_slotl.js`, `x_slotc.js`.
  - lg13, 72 Kerne, Stand p57w gegen p57x (fehlende Level für Waffen zuerst): All Skills 99 ab kkos Spielstand nach 100 s 1'467.2 -> 1'454.0 h, alle anderen langen Ziele und kleine Ziele gleich (Mitte +0.2 %, erster Plan 0.0 %).
  - lg14, 72 Kerne, Stand p57x mit pmc122 gegen p58a mit pmc123 (All Skills 60/70/80/90/99 ab kkos Spielstand, 70/99 neu): nach 100 s All Skills 99 ab kkos Spielstand 1'449.9 -> 1'445.6 h, nach 240 s 1'454.4 -> 1'442.6 h, alle anderen gleich (Mitte 0.0 %), kein BAD.
- BEKANNT, NOCH OFFEN: Preise gelten für die Level des Augenblicks. Sucht der Plan nur noch die letzten 24 Magic Tree Seeds (Attack 39), bleibt er bei Bob the Farmer (1.3 je Stunde, 19 h), obwohl Kampftraining und danach Master Farmer (2.0 je Stunde) nur rund 14 h braucht. Im ganzen Plan ab kkos Spielstand findet er es, weil dort das Kampftraining schon vorkommt.

## Seeds werden nie verkauft (kko 27.12. 20:34 CET)

- REGEL, wörtlich: "neue regel. seeds sollen nie verkauft werden. Farming braucht diese für die Herblore erstzutat". Geht allen anderen Verkaufsregeln vor, auch dem Notverkauf bei voller Bank und dem, was in einem Step für GP neu dazukommt. Gelesen als: alle 24 Seeds, dazu Bird Nests und Herb Sacks (darin sind nur Seeds).
- UMSETZUNG (p59a): `grain` in core.js (ids auf `_Seed`/`_Seeds`, Bird_Nest, Herb_Sack) setzt den Verkaufspreis auf 0, `keep` = alles behalten; planner.js setzt `prize`/`enough` auf 1, damit das letzte Stück nie als Duplikat gilt. Vorlage pmc124: der Worker setzt den Preis nach den Preisen des laufenden Spiels nochmals auf 0.
- FOLGEN: Von 2'298 gespeicherten Plänen laufen 1'695 unverändert, 603 verdienten Geld mit Seeds (Moss Giants mit Yew Tree Seeds zu 2'500 GP, Magic Tree Seeds zu 10'000 GP, Bob the Farmer). Diese sind in der Cloud neu gesucht (rn1: renew.js, je Kern rund 25 min), siehe unten.
- GEMESSEN (lg15, Kern mit Regel, aber noch mit den alten Plänen, nach 100 s): All Skills 99 ab kkos Spielstand 1'471 h (vorher 1'443 bis 1'450), 80 463 h (443), 60 131 h (126), 70 245 h (240), 90 854 h (857).
- WERKZEUGE: x_whole.js (welche Pläne laufen mit einem neuen Kern?), mkrn.py (Liste für renew.js auf 72 Kerne verteilt).
- ALCHEMIE (p59k): Item Alchemy III macht aus Maple, Yew, Magic und Apple Tree Seeds GP, das ist auch ein Verkauf. Diese vier Aktionen verlangen jetzt etwas, das niemand hat (Bedingung 9 wie bei `barred`), gespeicherte Pläne damit werden repariert (1 Plan: summ99m). Seeds als Zutat bleiben erlaubt: Bird Nest Potion (Potato Seeds), Gentle Hands Potion (Strawberry Seeds), Seed Pouch, Hindernisse RockClimb (Onion Seeds) und CoalStones (Tomato Seeds).
- KONTROLLE: x_seedcheck.js spielt alle Pläne und meldet jeden Step, in dem ein Seed, Bird Nest oder Herb Sack weniger wird, ausser bei diesen Zutaten: 0 Fälle in 2'298 Plänen.
- DREI FEHLER DER REPARATUR, die dabei auffielen (alte Pläne, die mit der neuen Regel nicht mehr laufen, sind ein guter Test dafür):
  - p59h: Ein Paket Gem Gloves (500'000 GP) wurde mit Erz-Steps bezahlt, die selber Gem Gloves tragen: endlos, "no plan" (item_Burning_Madness_Gloves, own_agi_LavaJump).
  - p59i: Quellen für XP werden für Level in Fünferschritten gerechnet. Ein Kampf für Prayer 66 kam darum mit dem Prayer von Level 66: endlos, "no plan" (own_agi_CaveMaze). `fightable` nimmt die Prayers, die da sind.
  - p59j: Sobald Terran God Boots gefunden waren, galt der Earth God Dungeon als verloren: 8 % mehr Resistance, aber der eigene Schlag eine Zehntelsekunde langsamer als mit Sand Treaders, so dauert der Stun des Bosses über seinen nächsten Schlag hinaus (30 % mehr Schaden, 988 statt 836 bei 910 HP). Die Reparatur nahm dann 5 Mio. Bronze Throwing Knives (item_Guardian_Amulet 336 h -> 4'021 h). Ist ein Kampf mit aller Resistance nur knapp verloren (härtester Schlag unter dem 1.4-fachen der HP), wird jetzt jedes Teil einzeln getauscht: 376 h schon ohne Suche.
- NEU GESUCHT (rn1: 603 Pläne, 72 Kerne, je Kern rund 25 min; rn2: die 106, die mehr als 5 % länger wurden, nochmals von mehreren Anfängen aus mit renew2.js): in der Mitte 0.05 % länger, im Mittel 0.6 %, bei neun von zehn höchstens 4.4 %. Am meisten Pig 50 (39.2 -> 51.8 h) und Black Dhide Shield 50 (36.5 -> 46.7 h), dafür fand die neue Suche auch bessere Wege (100 Runs Stronghold of Dragons 653 -> 580 h, Jadestone Bolts 268 -> 232 h). Die grossen Ziele ab einem neuen Spiel: All Skills 50 65.1 -> 66.0 h, 60 128.1 -> 129.0, 70 243.1 -> 244.0, 80 453.6 -> 458.3, 90 858.4 -> 869.6, 99 1'449.4 -> 1'479.9, 99 + Masteries 5'800 -> 5'828, mit Overflow 5'614 -> 5'648.
- PLÄNE, DIE NOCH LIEFEN, ABER LÄNGER BRAUCHTEN: 31 Stück, weil Bird Nests nichts mehr bringen (Teak 50 3.25 -> 3.65 h, Woodcutting 30 +9 %, 40 +6 %). x_whole.js meldet sie als OK mit zwei Zeiten; sie fehlten in rn1. Die zehn mit mehr als 0.9 % sind neu gesucht (rn3: Teak 50 3.26 h, Woodcutting 20 0.33 h, 30 0.86, 40 2.03, 50 4.88, Fletching 40 2.70, Oak Logs 99 234.4), bei den anderen (bis 0.4 %) ist die Zeit nachgetragen (resecs.py, take3.py).
- `regild` (p59l, Vorlage pmc126): Ein laufender Plan, der mit einer neuen Regel nicht mehr aufgeht, behielt seine GP-Steps (Master Farmer bis 654'000 GP, vorher 60k GP je Stunde mit Seeds, jetzt 10k). `vend` prüft einen Step nach dem anderen mit je einer Reparatur und braucht dafür lange. `regild` gibt allen GP-Steps auf einmal den Weg, der zu ihrer Zeit am schnellsten GP bringt, und repariert einmal: Monkey 50 284 -> 153 h in 1.4 s, Wolf 50 103 -> 38.5 h in 0.3 s. Im Worker nur, wenn der übernommene Plan mehr als 5 % länger wurde.
- BAUEN ("firsts.json does not fit the plans"): reach.js zählte die Steps nach `repair`. Das rückt auch bei Plänen, die ohne Reparatur laufen, einzelne GP-Steps zurecht (3 Pläne, 1 bis 3 Steps mehr), so passten 4 Einträge nicht zur Datei. Jetzt wird nur gespielt (`simulate`).
- EIGENER BESTAND UND THIEVING GLOVES (p59m, `counted`): Im Kurztest zeigte All Skills 80 ab kkos nachgebautem Spielstand den ersten Plan erst nach 39 s. Alle zwölf Versuche von `refit` scheiterten: Ein Step sollte 971 Maple Logs vom Lumberjack holen, kko besitzt 1'044, die der Plan nicht anrühren darf (h, held). `rounds` zählte sie mit, hielt den Step für erledigt und strich die Packs als "für spätere Steps", der Step verlangte sie wieder, 300-mal. Jetzt zählt nur, was der Step selber gebracht hat (auch in `parcel`), und dieselbe Reihe wird höchstens dreimal gekürzt. Der Fehler ist alt, er trifft nur laufende Spielstände.
- KURZTEST DES BAUS (dist_163/dist_164, t163.sh, 35 bis 62 s Suche): erster Plan nach 21.5 s bei All Skills 99 ab einem neuen Spiel (mit den alten Plänen und der neuen Regel 32 bis 40 s), 14 bis 21 s ab kkos Stand, 9.5 s bei 90, 7.6 s bei 80 (vorher 16 bis 25 s), 4 bis 7 s bei 60 und 70. Länge am Ende: 99 1'483 h neu und 1'478 bis 1'481 h ab kkos Stand, 90 863 h, 80 468 bis 476 h, 70 244 h, 60 130 bis 136 h, Attack/Strength/Defence 90 + Slayer 80 + Summoning 80 274 h ab kkos Stand und 278 h neu, 24 Seed-Sorten 107 h.
- OFFEN: Ausserhalb des Workers passt `refit` den Plan für All Skills 80 in 1.3 s auf 467 h an kkos Stand an (x_refit.js), im Worker sind es nach 7.6 s 481 h. Der Unterschied ist nicht geklärt und wäre für laufende Spielstände rund 3 % wert.

## 0.5.27: Die Bank des laufenden Spiels ist voll (29.12.)

Anlass: kko, 29.12. 11:55 CET, "mein inventar ist voll" (87 von 87 Plätzen, Step 23 von 183, 67 gekaufte Plätze). Der nächste Platz kostet dort 329'811 GP, zehn kosten 4.5 Mio. GP, bei rund 320'000 GP/h. Die Grenze von `roomy` (5 min je Platz, 2.5 % des Plans) liess darum keinen einzigen frühen Kauf zu, der Plan kaufte erst nach 176 h.

- `roomy` (p60a): Sind im Spiel jetzt weniger als LOW = 5 Plätze frei (`occ` gegen `slots`), kommen Plätze zuerst, in Teilen, die bald bezahlt sind: was rund 45 min bringen (mindestens einer), dann bis 5 frei sind, dann bis zum Polster von 10. Jeder Platz darf 1 h des Plans kosten (hinter dem fünften freien noch 30 min), alle zusammen höchstens 3 % des Plans. Ist ein Teil zu teuer, wird die Hälfte davon probiert (p60f). Eine Stunde Warten zählt dabei wie eine halbe Stunde Plan. Danach geht es mit den alten Grenzen weiter.
- Spätere Käufe wachsen dadurch nicht mehr (p60b): Was der Plan später ohnehin kauft, gilt als sicher (`sure`), solange jeder Block Platz hat. Vorher fragte nach zehn frühen Plätzen ein anderer Block zuerst, und der spätere Kauf wuchs von 88 auf 92 Plätze zu je 1.2 Mio. GP. Fehlt einer, wird es einer mehr, nicht vier.
- `relieve` (p60b): Der GP-Block vor dem nächsten späteren Kauf verdient um das weniger, was die frühen Plätze gekostet haben. Vorher lag dieses Geld bis zum Schluss ungenutzt da.
- Plätze, die der Plan nicht ohnehin kauft und die auch das am Schluss übrige Geld nicht bezahlt, werden gar nicht erst probiert, wenn schon ihr Preis mit der schnellsten Geldmethode des Plans über der Grenze liegt.

Messung am nachgebauten Spielstand mit kkos 28 Zielen (580 h): 1 Platz nach 41 min, 5 frei nach 6.4 h, 10 frei nach 14.5 h, Plan zuerst 1.4 % länger. Nach 60 s Suche mit drei Startzahlen im Mittel gleich lang wie vorher (598 h gegen 593 h bei zwei Startzahlen, Streuung ±4 %).
Wirkt nur in laufenden Spielen mit `occ` und voller Bank; gespeicherte Pläne und firsts.json bleiben gleich.

### Viele Ziele auf einmal: ein Ziel für sich allein planen (`chapter`, p60c, Vorlage pmc127)

- FUND (kkos 28 Ziele, 10 min Suche, 524 h): 177 h davon nur für den Mastery-Pool Firemaking 95 %, und zwar 260'000 Normal Logs schlagen und verbrennen. Der erste Plan für mehr als acht Ziele kommt aus `bases` (ein gespeicherter Plan für eines der Items) und der Reparatur, und diese nimmt für den Pool das, was ihn im Augenblick am schnellsten füllt. Der gespeicherte Plan `pool_Firemaking_95` weiss es besser: zuerst mit Yew Logs auf Firemaking 99, danach gibt jede Aktion doppelt so viel in den Pool. Kein einzelner Suchzug findet das.
- `chapter(p, secs, seeds, kinds)`: Nimmt die Blöcke heraus, die nur für ein Ziel da sind (Pool, Mastery, Level), macht den Rest schlank (`excess`, `forgo`), plant das Ziel vom Ende dieses Rests an wie in einem laufenden Spiel (`launch` mit dem gespeicherten Plan, dann `strive`) und hängt es hinten an. Der Teilplan hat 30 statt 230 Blöcke, die Suche darin ist viel schneller: 173 h -> 154 h in 25 s.
- IM WORKER: bei mehr als acht Zielen gleich nach dem ersten Plan für Pool- und Mastery-Ziele (höchstens 20 s oder ein Viertel der Suchzeit, höchstens zwei), danach in der Dauersuche alle 20 Stücke, auch für Level. Übernommen wird nur, was kürzer ist.
- Für Level-Ziele, die im Plan nebenbei erreicht werden (Summoning 99 durch Tablets beim Fischen), bringt es nichts: allein 218 h, im Plan 175 h. Darum am Anfang nur für Pools und Masteries.
- GEMESSEN: kkos 28 Ziele, 60 s, drei Startzahlen: 598 h -> 579 h.

### Dazu in 0.5.27

- `simulate` begann nach einer Kürzung des Plans hinter dessen Ende und stürzte ab ("reading 'k'", selten, bei mehreren Zielen auf einmal). Der Anfang ist jetzt höchstens das Ende des Plans (p60e).
- Vorlage pmc128: Pläne bis 450 Blöcke (vorher 300) bekommen die bessere Suche `strive` statt `grind` (Umgebungsvariable MANY beim Bauen). Gemessen vom gleichen Plan aus in 50 s: "all 60" ab kkos Stand (332 Blöcke, 142.0 h) 121.5 h gegen 130.8 h; "all 70" (436 und 507 Blöcke) gleich gut (±0.4 %). Aufgefallen, weil die frühen Bankplätze den Plan über 300 Blöcke schoben und er danach stehen blieb.
- Was frühe Plätze in einem fertigen Plan wirklich kosten (x_room3.js, acht Pläne): 0.0 bis 2.7 %, im Mittel 1.4 %.
- `chapter` und früh gekaufte Plätze (p60i): Bekam der Rest des Plans die Plätze ein wenig später als festgelegt (`slotsBy`), galt er als zu spät und das Ziel wurde gar nicht allein geplant (zwei von acht Proben, 658 h statt 555 h). Jetzt wird es ohne diese Regel nochmals versucht, `roomy` legt die Plätze danach neu fest.
- Werkzeug `lint.sh <js>` (eslint, no-undef): findet Namen, die nirgends deklariert sind. `node --check` sieht sie nicht, und im Worker fängt der Suchzug den Fehler still ab. Nach jedem Patch laufen lassen.
- VERGLEICH lg20 (57 Fälle, je 2 bis 8 Startzahlen, 40 bis 100 s, gegen 0.5.25): im Mittel +0.5 %, darin sind die früheren Bankplätze enthalten (sie allein: +1.4 %). kkos 28 Ziele 5.3 % kürzer (8 Startzahlen, 100 s), Teile davon (Pool mit Seeds usw.) 3.0 % kürzer, Kampfziele 1.4 % länger, 19 Zielgruppen ab kkos Stand 1.4 % länger.
- 600 s Suche an kkos 28 Zielen, vier Startzahlen: 482 h. Ohne `sole`, p60i und die neuen Pool-Vorlagen 469 h, mit p60d 482 h: gleich im Rahmen der Streuung (rund 12 h je Lauf). Nach 60 s sind es 566 h, nach 120 s 530 h, nach 240 s 510 h, nach 360 s 492 h: bei solchen Zielen lohnt sich langes Suchen.
- 336 Zufallsspiele: kein Spiel ohne Plan, kein Absturz, der erste Plan nach höchstens 36 s; 9 von rund 670 Umplanungen 1 bis 2 h länger.
- BEKANNT, harmlos: `betimes` wirft bei Plänen mit einem einzigen Block "reading 'k'" (abgefangen in `groom`).
- NÄCHSTES: mehrere Vorlagen auf einmal ins Rennen schicken (`bases`, pmc129): kkos 28 Ziele nach 60 s 516 und 545 h statt 568 und 578 h, noch nicht breit geprüft.

### Eine Aktion für alle Steps eines Skills (`sole`, p60h)

- FUND (Thieving 99 ab kkos Stand, Level 62): Je nach Startzahl endete die Suche bei 139 oder bei 148 bis 152 h. Der lange Plan stiehlt bis Level 92 beim Fisherman und danach beim Lumberjack, der kurze ab Level 65 beim Lumberjack. Jeder einzelne Step, der im langen Plan auf Lumberjack umgestellt wird, macht ihn 0.6 bis 3 h LÄNGER, alle zusammen 7.4 h KÜRZER: Jede Aktion hat ihre eigene Mastery, und die fängt bei 1 an.
- `sole(p, secs, vain)`: nimmt je Skill alle Steps, die ihn trainieren, seinen Pool füllen oder mit ihm Geld verdienen, und gibt allen ab einer Stelle dieselbe Aktion (eine aus dem Plan oder eine der zwei schnellsten anderen; dreimal probiert: alle, die spätere Hälfte, das letzte Viertel). In `strive` nach jedem neuen besten Plan (höchstens 3 % der Zeit, solange es nichts bringt), in `grind` als eigene Arbeit.
- `mainly` (für `branch`/`graft`: anderer Weg für das, womit der Plan die meiste Zeit verbringt) nahm immer nur den längsten Block. Jetzt eine der Aktionen, nach ihrer Zeit gewichtet; `graft` stellt dann alle Blöcke mit ihr um.
- Gemessen, 60 s: Thieving 99 ab kkos Stand 140.9 / 141.2 / 142.9 / 142.3 h (vorher 138.7 bis 156.6 h).

### Pläne für die Mastery-Pools neu gesucht

Von den 66 gespeicherten Plänen für Mastery-Pools und Hitpoints 99 sind 64 kürzer (im Mittel 4.7 %, Smithing 95 % 100.8 -> 75.2 h, Firemaking 95 % 204.6 -> 188.9 h). Neu daran (renew3.js, mkrn5.js): als Anfang auch die Pläne für Level desselben Skills, und `strive` bis 500 Blöcke. firsts.json passt dazu (firsts64p).


## 0.5.29: Zuerst zehn freie Plätze, viele Items auf einmal (29.12.)

(0.5.28 brachte nur den Teil des Mods: zuerst verkaufen, bis zehn Plätze frei sind, dann kaufen. Der Kern war darin noch der von 0.5.27.)

Anlass: kko, 29.12. 14:51 CET: "mit 0.27 hat es mir wieder mein inventar gefüllt. Ich möchte sicherstellen dass anfangs immer die effizienteste geldmachmethode verwendet wird um 10 inventarplätze an platz zu schaffen".

### Was in der Bank zählt (`keeping`, `hoards`, p60m)

- FUND: Der Kern zählte jede Sorte, die im Spiel jetzt einen Platz belegt (`occ`). Das Mod darf aber verkaufen, was nach kkos Regeln weg darf. An der nachgebauten echten Bank vom 29.12. (real29.json: 86 von 88 Plätzen belegt, 68 gekauft) müssen 54 Sorten bleiben (dazu 10, die der Kern als getragen zählt), 22 bis 24 dürfen weg. Der Plan kaufte also Plätze, die nach dem Verkauf niemand braucht.
- `keeping(p)[k]`: Sorten, die im Augenblick k ihren Platz behalten, wenn weg ist, was weg darf. Dazu `hoards()`: was das Mod nie verkauft, obwohl der Kern es dürfte (Ernte wie Herbs und Crops, je Waffen- und Rüstungsart die zwei besten einfachen Teile). `roomy` rechnet überall damit.
- Absprache mit dem Mod: Es verkauft in jedem Step zuerst, bis zehn Plätze frei sind, und kauft erst dann. Solange seit dem Setzen der Ziele nie zehn frei waren, kauft es jeden Platz, den es bezahlen kann (nicht unter 2 h Restplan).

### Fehlen danach noch Plätze: zuerst Geld (`upfront`, `foremoney`, p60m, Vorlage pmc132)

- Sind nach dem Verkauf weniger als zehn Plätze frei, beginnt der Plan mit dem schnellsten Weg zum Geld für diese Plätze, vor allem anderen. Der Weg wird als eigenes GP-Ziel gesucht (`launch` und `strive`, darum mit Werkzeugen und Gloves, wenn sie sich lohnen) und jeder Platz sofort gekauft, sobald er bezahlt ist (["slots", n, 1]).
- Grenze: höchstens 10 % der Plandauer. Nichts bei Plänen unter 2 h, bei reinen GP-Zielen und bei neuen Charakteren mit genug Platz.
- `fore = [Zeit, Plätze, 1]` steht als feste Vorgabe in `slotsBy` (Spielraum 5 %, mindestens 300 s), damit kein späterer Suchzug die Plätze wieder nach hinten schiebt; `outset` gibt sie an Teilpläne weiter.
- GEMESSEN an kkos Stand: Der nächste Platz kostet 353'103 GP, acht Plätze 3'598'748 GP. Der schnellste Weg dahin ist Marauder (im Mittel 450'000 GP/h, 7.8 h), nicht Golbin Chief (196'000 GP/h). An zwei fertigen Plänen kostet die Regel -3.4 h und +2.2 h von rund 590 h.
- `slotp[n]` ist der Preis der ersten n Plätze ZUSAMMEN, nicht des n-ten.
- Test-Stände: real29.json (kkos Bank) und full29.json (dieselbe, aber alles Entbehrliche durch Sachen ersetzt, die bleiben müssen; x_mkfull.js).

### Schnellstes Geld auch sonst am Anfang (`quickpay`, p60n, Vorlage pmc133)

- GP-Steps ab 5 min in den ersten 24 h: Bis fünf andere Actions werden an ihrer Stelle durchgespielt, die kürzeste bleibt, solange der ganze Plan höchstens 60 s länger wird. In kkos Plan: Assistant Cook 155 min -> Marauder 96 min, der Plan 0.6 h kürzer.
- Grund: Die Suche vergleicht nur ganze Pläne. Eine langsamere Geldmethode, die nebenbei ein wenig XP bringt, blieb darum oft stehen, obwohl es keinen Unterschied machte, und sah für den Spieler falsch aus.

### Lange GP-Steps, die zuerst etwas bezahlen (`paying`, p60j)

- Ein GP-Step von 28 h, an dessen Ende Tablets oder Gloves gekauft werden, die ihn selbst schneller machen: Er wird in Teile zerlegt, jeder Teil bezahlt die Ausrüstung des nächsten. Gemessen an einem Bob-Step von 28.7 h: 7.3 bis 8.1 h kürzer.

### Gems aus dem Mining (`Gem Gloves`, p60k)

- FUND: Als Quelle für Gems kannte der Kern nur den Zufallsfund beim Mining (1 %). Mit Gem Gloves (500'000 GP, 2'000 Charges) gibt jede Aktion einen Gem: Topaz 153.8 -> 6.9 s, Ruby 205 -> 19.7 s, Diamond 615 -> 68.9 s. Ein Devil-Tablet kostet damit 2.5 statt 17.1 s.
- Gespeicherte Pläne, die Gems brauchen (Schmuck, Tablets), werden noch neu gesucht.

### Viele Items auf einmal (`jointly`, p60l, Vorlagen pmc129 bis pmc131)

- FUND: kkos 28 Ziele (24 Sorten Seeds) kommen aus denselben paar Actions. Der erste Plan nahm für jedes Item die Quelle, die für dieses Item allein die schnellste ist.
- `jointly`: ein kleines lineares Programm: die Mischung der Actions, die alle fehlenden Items zusammen am schnellsten bringt. Erster Plan 661 statt 706 h.
- Mehrere Anfänge gehen ins Rennen (`BASES`, Umgebungsvariable beim Bauen, jetzt 2). Gemessen (lg21, 600 s, kkos 28 Ziele, je vier Startzahlen): 1 Anfang 434 h, 2 Anfänge 426 h, 3 Anfänge 444 h, vorher 488 h.
- Pläne über 416 h (1.5e6 s) bekamen die einfache Suche `grind`. Sie stand still (588.7 -> 587.6 h in 45 s), `strive` kam in derselben Zeit vom gleichen Plan auf 490 und 468 h. Grenze jetzt 6e6 s (`LONG`).
- GEMESSEN: kkos 28 Ziele nach 60 s, drei Startzahlen: im Mittel 500 statt 591 h.

### Vergleich lg22 (71 Fälle, 2 bis 8 Startzahlen, 40 bis 100 s, gegen 0.5.27)

- Im Mittel 2.0 % kürzer, 44 Fälle besser, 13 schlechter (die schlechtesten: +4.6 % ein Paar, +3.8 % zwei Paare, +3.2 % zwei Paare). Der erste Plan kommt 1 s später.
- kkos 28 Ziele ab der echten Bank vom 29.12. (real29, 100 s, acht Startzahlen): 512.4 -> 465.5 h (-8.7 %). Nach 600 s, vier Startzahlen: 449.2 -> 414.1 h.
- Dieselben Ziele ab dem alten Stand (k29, 100 s, acht Startzahlen): 533.5 -> 461.2 h (-13.5 %), nach 600 s 487.8 -> 403.6 h.
- Dieselben Ziele mit voller Bank, in der nichts weg darf (full29, drei Startzahlen): 530.9 -> 495.0 h, obwohl zuerst acht Plätze gekauft werden.
- 16 Umplanungen mitten im Plan (volle Bank und echte Bank): keine Fehler, kein Plan länger.
- 336 Zufallsspiele: kein Absturz. Fünf erste Pläne erst nach 45 bis 150 s; dieselben Spiele sind mit 0.5.27 gleich langsam. Eines davon (Earth_Shard, Step 141) ging im Kreis: Bank voll, schnellste Geldmethode Black Dragon, die selbst Pfeile und Essen braucht, also neue Plätze. Der Stand war aber unmöglich (154 Sorten auf 41 Plätzen, der Plan zählt nicht, was sein Ziel nie braucht). logic.js nimmt solchen Ständen jetzt so viele Sorten weg, bis alle Platz haben (`crowd`); damit steht der erste Plan nach 17 s.

### Werkzeuge

- x_acts.js (Stunden je Action und je Tablet-Paar), stg.sh (Stufen eines Laufs), x_free.js (freie Plätze über die Zeit), undump.js (DUMP-Zeile als Fall für logic.js), logic.js mit RLOG=<von,bis> (jeder Griff der Reparatur mit Nummer) und PROF mit Grund des Scheiterns.
- NÄCHSTES: Tablets früher in alle langen Steps (`harness`, p60o): Am Plan nach 60 s (520 h) bringen 18 s `harness` am Stück 465 h, `strive` gibt ihm aber nur Stücke von 1.2 s, in denen es gerade vorbereitet ist.


### Ist Thieving wirklich die schnellste Geldmethode? (p60p, p60q, 29.12. nachmittags)

Anlass: kko, 29.12. 15:48 CET: "can you check if thieving is really the best way to get gp by playing and testing the results. i believe you may be miscalculating something".

- DIE RATEN STIMMEN. Dreifach geprüft: Rangliste des Kerns, echter Spielcode ausserhalb des Spiels (40'000 Actions je Methode: Marauder 333.4k gegen 333.6k GP/h, Woman 257k gegen 265k, Raw Manta Ray 142k gegen 143k) und Vollversion (Thread "Goal-Planner im Spiel anzeigen": Marauder 336k, Woman 269k, Golbin Chief 243k, Man 226k; Tabelle in den Projektdateien, pruefung/funde/gp-29-12/). Ein exaktes lineares Programm über alle offenen Actions, 560 Fights, Shop und Ketten (x_lp.js, lpgp.py) nimmt an 7 von 7 Zeitpunkten von kkos Plan Thieving.
- DIE WAHL WAR FALSCH. Neun Ursachen, warum der Plan Woman, Man, Golbin Chief oder Fishing nahm, obwohl Marauder schneller war:
  1. `quickpay` hakte einen Step als geprüft ab, bevor alle Wege probiert waren (Zeitgrenze). Jetzt erst, wenn alle bis zu fünf dran waren.
  2. Die Rangliste kam aus einem Speicher ohne Ausrüstung, Masteries und Pools des Augenblicks. `earners` rechnet die Raten jetzt mit genau diesem Stand (`earnt`, `finger`).
  3. Die feste Liste `S.gp` gilt für später im Plan und war am Anfang viel zu hoch. `gpways` nimmt daraus nur, was noch gesperrt ist, mit der Rate am Tag der Freischaltung.
  4. Der Preis der GP und das Essen in `earners` stammten von einem späteren Zeitpunkt. Jetzt vom selben Stand, mit den sechs billigsten Speisen, die es dann gibt.
  5. Waren aus dem Shop zählten in Sekunden zu einem falschen Preis (Leather Gloves 81k GP/h statt Verlust).
  6. Ein Step "sammle N Raw Fanfish" zählte Fische mit, die ein früherer GP-Step gefangen hatte und die erst später verkauft wurden. Mit einer anderen Geldmethode blieben 2 bis 3 h Fischen für niemanden stehen (`unsold`).
  7. Gloves mit Charges in GP-Steps: 15 Paar Thieving Gloves für 1.5M GP, um 1.2M GP zu verdienen. `wasteful` lässt sie nicht mehr zu, `gloveless` nimmt sie aus fertigen Plänen heraus, samt den Paaren und dem Geld dafür (252 gespeicherte Pläne haben solche Steps). In Steps für XP und Items bleiben sie, wo sie sich lohnen: Golbin Chief bis zum seltenen Fund mit Gloves 1.8 h kürzer.
  8. Fehlte später Geld (42'000 GP), sollte ein Teil eines langen Fishing-Steps seine Fische verkaufen (`tap`). Dieser Teil sah die Tablets nicht, die für den Step schon gemacht waren, und liess sie ein zweites Mal herstellen (4.5 h Raw Shark). Darum sah jeder Wechsel am Anfang 3 bis 6 h länger aus. `trappings`: Ein Teil eines Trainings-Steps darf Tablets, Potions und Gloves seiner Variante aus dem Bestand nehmen.
  9. Potions als Geldquelle: Herbs zählen als unbegrenzt (Farming läuft im Hintergrund), gedacht für das Training von Herblore. Pläne für 10M GP verkauften so 27'000 Fletching und Herblore Potions (bis 956k GP/h aus nichts). `herbal` (p61a, p61d): Potions dürfen Geld bringen, solange das Ziel ohnehin braucht, was ihr Brauen trainiert (Herblore-Level, Mastery der Potion, Pool), sonst nicht. Seit p61f prüft der Simulator das in jedem Moment und nicht nur am Anfang des Steps (Short 'brew', `brewn`): Die Suche hatte sonst einen Step kurz vor dem Ziel begonnen und danach 10 h weiter Potions verkauft. Ist der Bedarf gedeckt, endet der Step, und das übrige Geld kommt von der besten Methode dieses Moments. Füllt das Brauen einen Pool, der gerade Masteries des Ziels bezahlt (ab 95 %), zählt das als Bedarf (`poolpays`). 185 gespeicherte Pläne neu gesucht (renew6.js: der Step wird entweder durch die beste Geldmethode ersetzt oder bleibt als Training bis zur gleichen XP, und das Geld wird dort verdient, wo es fehlt).
- ABBRUCH DER SUCHE (p61b, pmc135): Der Worker zeigt Steps "nach Zeit" als Steps "bis N GP" (`fixed`). Dabei ging verloren, dass der Step ein Teil eines Trainings ist, seine Tablets waren unsichtbar, und `show` warf einen Fehler, der die ganze Suche beendete (10 % der Läufe mit js60z, nie ausgeliefert). Jetzt trägt der Step die Marke `piece`, `show` spielt im Notfall den Step so, wie er im Plan steht, und ein Fehler beim Anzeigen beendet die Suche nicht mehr.
- POTIONS DER STUFE II BIS IV DURCH GLÜCK (p61e, `stray`, `lucks`, `strays`): Eine Herblore Potion (Stufe I ab Herblore 71) gibt bei 1 bis 4 % der Actions zusätzlich eine zufällige Stufe der gebrauten Potion, egal wie hoch deren Mastery ist (js/herblore.js: randomHerblorePotionChance). Eine Potion IV braucht so 5 bis 13 min statt Mastery 90 (rund 90 h). Der Planer verlangte bisher immer die Mastery: 22 Pläne für Potions IV lagen bei 110 h. Neu: Hinder Potion IV 28 h statt 111 h, Bird Nest Potion IV 27 h statt 112 h, Magic Damage Potion IV 60 h statt 119 h. `src` kennt den Weg jetzt für jeden Step "sammle N Potion", samt dem Level, das die Herblore Potion verlangt.
- REGEL: Für GP-Steps der ersten 24 h gewinnt der Weg, der am schnellsten beim Betrag ist, auch wenn der Plan dadurch zunächst etwas länger wird: höchstens das Anderthalbfache dessen, was der Step spart, alle zusammen höchstens 0.3 % des Plans.
- ERGEBNIS an kkos 28 Zielen (real29b.json, mit Message in a Bottle): Alle GP-Steps nehmen die schnellste Methode (x_gploss.js: 0.00 h Verlust, vorher 1 bis 9 h).
- VERGLEICH ALT GEGEN NEU (Cloud, 28 Maschinen, echter Worker, gleiche Fälle und Startzahlen, alt = erster Kern für 0.5.29):
  - lg25 (js61c) an 85 Fällen: im Mittel +0.3 %, der erste Plan an kkos Zielen 2 bis 5 % kürzer; schlechter waren nur Ziele mit Potions (bis +15 %), weil js61c Potions als Geldquelle ganz verbot. Daraus die Regel `herbal`.
  - lg26 (js61e) an 83 Fällen: im Mittel -0.6 %, 31 besser, 20 schlechter; Ziele mit Potions -2.6 %, erster Plan dort -6.4 %. Kein Abbruch in 432 Läufen, 336 Zufallsspiele ohne Absturz.
  - lg27 (js61h, der ausgelieferte Kern): kkos Ziele mit zwölf neuen Startzahlen an drei nachgebauten Spielständen (34 Paare): im Mittel +0.5 % bei einer Streuung von 8 % je Paar, also kein Unterschied; der erste Plan 2 bis 4 % kürzer. 324 Zufallsspiele (über 600 neu berechnete Pläne) ohne Absturz; 11 auffällige sind unmögliche Ziele (1'000 Smithing Gloves, Lemon Cake) oder sehr grosse mit erstem Plan nach 32 bis 47 s
- GESPEICHERTE PLÄNE: 208 Pläne mit Potions neu gesucht (rn6, rn7, rn9, rn10: aus mehreren Anfängen, drei bis vier Startzahlen); 1'291 weitere durch die neue Geldwahl und 25 s Suche kürzer (gild8.js, im Mittel 0.8 %), 94 davon um mehr als 1.5 %, vor allem Ziele mit Gems, die jetzt Gem Gloves nehmen (Emerald Bolts 50: 28.6 h statt 60.5 h, Topaz Bolts 99: 125.8 h statt 183.9 h). Alle 2'298 Pläne gehen mit den neuen Regeln auf (mend8.js, LOOK=1).
- LEHRE: Eine einzelne Änderung am Anfang wird erst nach der Reparatur des Rests beurteilt. Sieht etwas offensichtlich Besseres viel länger aus, zuerst nachsehen, WO der Rest länger wird (x_div.js mit DIFF=1, x_tab.js, x_tab2.js): Es war jedes Mal ein Fehler im Rest.
## 0.5.31: Tablets in allen langen Steps (30.12.)

Anlass: kko, 27.12. 11:15 CET: "Summoning muss langfristig ja indirekt gelevelt werden. Nicht durch das erstellen von Tablets sondern durch nutzen der Tablets in anderen Tasks. Ich fühle es wird aber noch nicht richtig angewendet/berücksichtigt."

Massstab sind kkos 28 Ziele auf dem nachgebauten Spielstand mit echter Bank (r30cases): 24 Seeds zu je 100, Bob's Gloves, Bob's Rake, Firemaking-Pool 4'275'000, Summoning 99, Ancient Ring of Skills.

### Fakten
- Ein Tablet je Action. XP je Tablet = Dauer der Action in s x 10 x L / (L + 10). XP pro Stunde hängen darum kaum von der Action ab, der Verbrauch an Tablets schon.
- Zum Anziehen braucht ein Tablet kein Level (equipRequirements ist leer), nur zum Herstellen. Wer Leprechaun Tablets besitzt, darf sie vor Summoning 45 benutzen.
- Devil und Dragon gehen erst ab Summoning 90 (5'346'332 XP). Firemaking hat nur Devil, Bob the Farmer Leprechaun (45), Yak (65) und Devil.

### Regeln (search.js, wo nichts anderes steht)
- `harness` für lange Pläne (`lengthy`: über 100 h und 150 Genes): sechzehn lange Steps auf einmal, jeder mit den zwei besten Tablets, jeder Versuch ganz nachgespielt. Zuerst Tablets, die schon da sind (`ownwares`), dann solche aus dem, was unbenutzt in der Bank liegt (`athand`), dann in Stücken, die sich selbst bezahlen (`paying`), zuletzt der ganze Step.
- `cleft`: Reihenfolge der langen Steps. Zuerst alles andere, dann Training bis zum Level des einzigen Tablets eines Skills, dann dessen lange Steps damit, der Rest des Trainings am Schluss. Was ein Level dieses Skills verlangt (Firemaking Skillcape), rückt mit nach hinten, und was mehr Summoning verlangt, als dann da ist (Summoning Skillcape, Level 99), ans Ende (`aloft`). Vorher musste das Training dafür ganz nach vorne: 436.5 h, danach 389 h nach 48 s.
- `lessen`: Training wird kürzer, sobald Tablets in anderen Steps die XP bringen.
- `serves`: ein GP-Step, dessen GP nie gebraucht werden, ist für die XP da und bekommt dieses Ziel. 13 h Raw Manta Ray blieben sonst stehen.
- `quarry`: ein seltener Fund, den bisher das lange Training nebenbei brachte (Ancient Ring of Skills), bekommt einen eigenen Step mit der gespielt schnellsten Action. planner.js `worth`: bei Funden über 20 h zählt die Chance, nicht die XP.
- `medley`: Tablets mit mehreren Rezepten (Devil aus fünf Gems) werden aus allem gemacht, was übrig bleibt.
- `amends`: nach einem grossen Umbau (42 h Bob the Farmer mit eigenen Leprechaun Tablets) wird der Plan erst besser, wenn weg ist, was niemand mehr braucht (`excess`), und das Geld von dort kommt, wo es jetzt nebenbei anfällt (`vend`): 365.8 -> 376.9 -> 370.1 -> 362.1 h. Das dauert 3 bis 6 s. Fehlt einem Aufruf die Zeit, merkt er sich das (`wish_`), und der nächste bekommt 8 s.
- `quickpay` tauscht auch GP-Steps mit fester Dauer aus. In kkos Plan stand Raw Blowfish mit 87'000 GP/h, der Marauder bringt 305'000.
- Dragonhides stehen in `mats`: der Plan kauft sie nebenbei, samt Leather (Crafting 90: 10 statt 94 Steps, 32.3 statt 35.6 h). Im Mod muss `supply` zuerst Leather kaufen.
- `skins` (p69d): Leather, das in der Bank liegt (Cows), geht zuerst weg, erst danach wird es mitgekauft. Ohne das zahlten Pläne mit vielen Kämpfen für Leather, das sie schon hatten (alle Skills und Masteries 99 mit Overflow 5'779 statt 5'632 h). Alte Pläne, die Hides vorher kauften, stellt `rebase3.js` um: die GP dafür liegen bis zum Gebrauch noch da, also steigt das Ziel jedes GP-Steps dazwischen um genau diesen Betrag.
- Gloves mit Charges fallen in GP-Steps weg, wenn sie sich nicht bezahlen (planner.js `wasteful`, `ungloved`).
- Township Tasks (mod/tools/worker_task.py, `duties`): in langen Plänen bekommt `chores` nach dem ersten Blick rund 10 % der Zeit (3 %, solange viel Summoning absichtlich trainiert wird), und ein klarer Gewinn (über 1 % des Plans) wird sofort versucht statt erst am Ende der Liste. Vorher nahm `chores` 27 % der Zeit genau in der Phase, in der die Tablets 14 bis 78 h je Aufruf bringen.
- Vorlage pmc139: bei Plänen über 100 h Stücke von 8 statt 4 s, sonst kommt `harness` nie ans Ende.

### Verworfen
- Gloves mitten im Step nachkaufen (p68a): Pläne mit 107 bis 158 statt 360 bis 450 Genes, aber 30 bis 60 h länger. Viele Regeln der Suche hängen an der Zahl der Genes.
- Alle Tablets auf einmal nach festen Preisen: 433 bis 600 h.
- Octopus und Pig Tablets aus den Seahorses, die der Ring-Step selbst fängt: ein Tablet braucht einen ganzen Fisch, der halbe Step liefe ohne Tablets. Raw Manta Ray gibt 16 Tablets je Fisch.

### Vergleich
Zuletzt lg31 in der Cloud (js69f gegen 0.5.30, 156 Läufe, je Zeile dieselben Startzahlen, Zeit der Suche in CPU-Sekunden):

| Fall | Suche | Läufe | 0.5.30 | neu | |
|---|---|---|---|---|---|
| 28 Ziele, echte Bank, r30cases | 100 s | 12 | 464.6 h | 391.0 h | -15.7 %, alle 12 besser |
| dasselbe, längere Suche | 250 s | 12 | 428.7 h | 372.8 h | -12.7 %, 11 von 12 besser |
| ähnlicher Stand, r29cases | 100 s | 12 | 474.0 h | 405.4 h | -14.0 % |
| ähnlicher Stand, k29cases | 100 s | 12 | 473.5 h | 418.6 h | -10.9 % |
| ähnlicher Stand, f29cases | 100 s | 12 | 517.6 h | 468.3 h | -8.6 % |
| Attack, Strength, Defence 90, Slayer und Summoning 80 (w0) | 75 s | 9 | 256.3 h | 259.6 h | +1.3 % (Streuung) |
| übrige 26 Fälle | | 2 bis 9 | | | -0.5 %, keiner über +0.9 % |

Alle 32 Fälle: -2.3 % im Mittel, 19 besser, 5 länger. Kein Absturz.
## 0.5.33 (31.12.): Herbs aus den Plots, Tablets zuerst

Grundlage: release-0.5.31 (Commit 42c18119db, js69i). 0.5.32 (Mod-Stand d34ee9ea92, SEMI Auto Farming als Abhängigkeit) lief noch mit diesem Kern. Dieser Kern setzt auf a23cc4ed6 auf (Mod-Stand vom 31.12. 3:53 CET).

### Drin
- p70a bis p70c (js70c): Tablets sind wieder dran, sobald ihr letzter Zug mehr brachte als alles andere seither; `seize` (Boni, sobald ihr Level da ist) bei jedem neuen besten Plan; volle Tablet-Züge auch bei wenig Training. Vergleich lg33 (103 Läufe): gegen 0.5.31 +0.01 % (10 besser, 12 schlechter), also kein klarer Gewinn.
- p71a bis p71e (js71e), Tempo: in langen Plänen gingen 45 % der Suche in das Ausrechnen von Preisen (`estimate`, 80 bis 110 ms je Satz). Jetzt werden 36 statt 12 Sätze behalten (`shelf_`), Fights werden aus einem Speicher genommen, wenn Level (in Stufen von 8) und getragene Teile gleich sind (`wars`), und ein Satz gilt für Zeitpunkte mit bis zu 15 % anderer XP (5 %, wo viele Stunden davon abhängen). Ergebnis: 22 % der Zeit, ein Drittel mehr Reparaturen je Sekunde.
- p72a, p72b (js72c), kleine Steps: 51 von rund 190 Steps in kkos Plan dauerten unter 2 min, zusammen 37 min, meist Tablets aus dem Rest jeder Fischsorte.
  - `crumbs`/`crumb` (planner.js): jeder solche Step zählt im Spiel wie zwei Wechsel mehr (`fuss`, 60 s, bei Plänen unter 33 h weniger).
  - `rally` (search.js): Steps, die dasselbe herstellen, rücken zusammen, direkt vor den letzten davon, solange dazwischen nichts davon gebraucht wird. Dasselbe Rezept zweimal wird ein Step. Weitere Rezepte in der Reihe zählen nur ein Drittel eines Wechsels.
  - `crumbly`: was weniger spart, als es zählt, fällt weg.
  - Ergebnis bei Plan 308: 201 -> 170 Wechsel, 51 -> 22 kleine Steps, gleich lang.
  - Für den Mod: Nachbarn, die dasselbe herstellen, als eine Zeile zeigen ("Pig tablets, aus dem, was in der Bank liegt").

  - Vergleich lg35 (103 Läufe): gegen 0.5.31 +0.06 %, also gleich lang; kleine Steps bei kkos 28 Zielen 22 -> 15, Wechsel 175 -> 153.
- p73a, p73b, p73c (js73h), Steps ohne eigenes Ziel (Denkfehler 8): 969 von 2'298 gespeicherten Plänen haben Steps, die nur "so lange" laufen (8 % aller Stunden), ohne dass die Suche weiss, wozu. Beispiel: 8.4 h Raw Shark waren in Wahrheit
  Training für Summoning; `harness` sah darum kein Training und setzte keine Tablets in die 24 h Woodcutting danach. `avow` (search.js) gibt jedem ein Ende: Mastery, die das Ziel will, sonst XP, die das Ziel will, sonst Pool, sonst was als Erstes fehlt, wenn man den Step weglässt, sonst XP des eigenen Skills.
  Die längsten zuerst, höchstens 0.6 s je Aufruf. In all99m sind viele davon länger als nötig (Mastery längst da): `avow` allein 5'813.0 -> 5'803.6 h. Training ans Ende auch in kürzeren Plänen (`whole` in `harness`).
  Fall s2 (Summoning 70 + Thieving 80 + Woodcutting 80), je 8 Läufe zu 60 s: 81.7 -> 78.1 h.
- p74a (js74a): `crumbly` probiert auch Steps, die gar keine Zeit mehr brauchen, und kleine, die dasselbe machen wie der Step davor.
- p74b (js74b), Gedächtnis (Denkfehler 9): `harness` merkte sich je Step für immer, welche Tablets es schon probiert hatte. Eine Suche stand 30 s bei 84.2 h still, eine frische holte in 4 s 5 h heraus. Jetzt gilt ein Versuch nur, solange der Plan etwa gleich lang ist
  (1 %, lange Pläne 3 %), und nach einer Runde ohne Erfolg ist alles wieder offen (höchstens alle 15 s). Fall s2, je 8 Läufe: 78.1 -> 77.8 h, schlechtester 83.5 -> 79.0 h.
- p74c (js74c), Denkfehler 10, erster Teil: der Umbau der Reihenfolge (`cleft`, `amends`) galt nur für Pläne mit über 150 Genes. "Firemaking-Pool 4'275'000 + Summoning 99" hat 137 Genes bei 362 h und wurde nie umgebaut. Grenze jetzt 60 (`lengthy`). Je 8 Läufe zu 60 s: 353 -> 342 h.
- p74d (js74e), Denkfehler 10, zweiter Teil: vier dieser acht Läufe blieben bei 366 h stehen. Der Umbau setzt Devil-Tablets in das lange Firemaking, aber die Reparatur fragt dort "lohnt es sich, sie herzustellen?" (`fairly` gegen `spare`) und liess sie weg: der Preis je Tablet war drei- bis viermal zu hoch
  (12 und 6.8 s statt 1.8 s), und der Wert der Summoning-XP kam aus dem alten Plan, in dem Summoning vorher trainiert wird, also null. Jetzt macht ein Zug, der Tablets probiert (`bold`), sie auch wirklich, und der ganze Plan entscheidet. Die vier Läufe: 366 -> 308 h (303.2, 295.1, 315.1, 317.2).
  Nur für `cleft` statt für alle Tablet-Züge: 318 h, ein Lauf bleibt stehen. Den Wert der XP aus dem neuen Plan zu nehmen (`lessons`) ändert allein nichts.
- p74f (js74j), Denkfehler 11, Preis bei mehreren Rezepten: Devil geht aus fünf Gems, beim Mining fallen alle fünf zugleich an. `estimate` rechnete mit dem billigsten einzelnen Rezept (Topaz), der Anteil der Gems war darum 3.4-mal zu teuer. `mixtures` rechnet mit der Mischung (auch Ent aus zwei Bäumen
  zugleich, Mole aus zwei Erzen: 4.49 -> 3.33 s). Ein Tablet-Zug mischt die Rezepte (`medley`), bevor er beurteilt wird.
- p74h (js74l), Denkfehler 12, Preis des Geldes: `estimate` nahm die beste Action ohne Gear, Tablets und Potions. Wo Raw Whale mit Octopus und Pig am meisten bringt, war Geld 2.2- bis 2.8-mal zu teuer (418'000 statt 1.0 bis 1.2 Mio. GP pro Stunde), also auch Shards, Werkzeuge und Slots. Jetzt zählt der beste
  Weg, der in dem Moment wirklich geht (`earners`, `gainful`). In kkos eigenem Plan stimmte der Preis schon (Bob the Farmer), dort ändert sich nichts.

- p74l (js74p, dist_280; setzt direkt auf js74l auf): in `strive` und `grind` bekommen Steps ohne Ziel nur noch in langen Plänen (`lengthy`) eines, in `harness` immer (der Versuch gilt nur, wenn der Plan kürzer wird). `avowed_` merkt sich je Step die Art des Ziels.
  Nicht übernommen: p74i (js74m, Step bleibt blind, wenn ein späterer denselben Skill trainiert: Fall s2 blieb wieder bei 90 h stehen), p74j (js74n, `forget`: alles Gemerkte verfällt nach 8 leeren Zügen: u4 339 statt 308 h), p74k (js74o, kein letzter Ausweg "eigene XP", nicht gemessen).
- p75a + Vorlage pmc140 (js75a, dist_281), Tempo: hk_long.js zeigt, welche Aufrufe der Suche wie lange dauern. Bei kkos Zielen gingen nach jedem Stück von 8 s Suche 2 bis 5 s in das Vorbereiten der Anzeige (`roomy`, `groom`, `quickpay`), rund ein Fünftel. Jetzt wird ein langer
  Plan (> 100 h) sofort gezeigt, wenn er 5 % kürzer ist, ab dem Dreifachen der letzten Dauer bei 0.3 %, ab dem Achtfachen bei 0.05 %. `chapter` hört auf, sobald ein Stück von 3 s weniger als 0.3 % bringt (9 von 20 s brachten 160.36 -> 160.27 h).
- p75b (js75b, dist_282), Denkfehler 14: `harness` liess Steps aus, die Summoning trainieren (die will es ja ersetzen). Seit Steps ohne Ziel eines bekommen (Denkfehler 8), sind das in "Summoning 80" fast alle, und nichts setzte dort mehr Mole + Octopus an die Stelle von Octopus allein.
  Gefunden mit hk_noav.js (ohne XP als Ziel 51.2, ohne Items als Ziel 52.0, mit beidem 53.9 h). Jetzt bleiben nur Steps aus, die Tablets herstellen.
- p75c (js75c, dist_283), Denkfehler 13, `bide`: der Plan für Summoning 80 begann mit 3.9 h Raw Shark für GP ohne Tablets, acht Stunden später fing er dieselben Fische mit Mole + Octopus (56'000 XP pro Stunde nebenbei). Der grössere Teil eines solchen Steps (75, 90 oder 50 %) geht hinter
  den ersten Step desselben Skills mit Tablets und benutzt sie. Zuerst ist der Plan 4 % länger, darum erst `excess`, `vend`, `forgo`, dann vergleichen. Einzeln: 51.58 -> 51.19 h in 4 s, nach 16 s Suche 50.92 gegen 51.45 h.

- p75d + p76a (js76a, dist_284), p77a (js77a, dist_285), Denkfehler 15, `curb`: ein Plan endete mit 13.6 statt 13.03 Mio. Summoning-XP, obwohl nichts mehr eigens trainierte. Überzählige XP: Tablets im teuersten Step weglassen oder den GP-Step mit Tablets kürzen, zuerst dort, wo es am meisten spart.
- p78t (js78t, dist_287), Denkfehler 16: rund jeder dritte Lauf bei kkos Zielen blieb bei 450 bis 550 h stehen, weil der Zug mit den Tablets (`tabs`) als Letzter an der Reihe war. Er kommt zuerst, solange mehr als 10 % eines langen Plans Summoning eigens trainieren (`drilled`). Vergleich lg41/lg42 (716 Läufe, 15 Fälle):
  im Mittel 2 % kürzer als 0.5.31; kkos Ziele (100 s, 16 Startzahlen je Fall) 389.5/488.4/380.2/406.0 -> 397.5/473.9/365.5/389.5 h.

### Herbs (p78a bis p78g, p79a, p79b, Vorlage pmc141): js79b, dist_308
Bisher galten Herbs als unbegrenzt vorhanden. Mit SEMI Auto Farming kennt der Mod die Plots, und der Kern rechnet, woher jedes Herb kommt. Ohne `state.farm` ist alles wie bisher (Plan-Meldung `herbs: 'open'`).
- EINGABE `state.farm` (Mod, mod/src/farm.mjs `state()`): { on, level, xp, free: [s bis jeder offene Herb-Plot bepflanzt werden kann], more: [[Level, GP] der geschlossenen Plots], grow: [{ item, seed, per, yield, back, ms, level, mxp }] (alle Herbs, auch über dem jetzigen Level), ready: [[item, s, Stück]], rate? (Farming-XP je Sekunde von allem ausser den Herb-Plots) }.
- MODELL (core.js): `BREWS` = Herb je Potion; `sown(T)` macht es zur ersten Zutat jeder Potion (auch Bear-Tablets 50 Garum, Alchemists Bag, Obstacles in `cost`). `fields(F)` = was ein Plot je Ernte und Stunde bringt, mit der Mastery des Herbs (Ertrag wächst von 10.8 auf rund 107 Stück, Seeds kommen zurück);
  `risen` = wann welches Farming-Level da ist (Plots und Herbs ab diesem Zeitpunkt). Zustand `fm`: was die Plots bis jetzt getan haben; `reap` erntet, sobald ein Step ein Herb braucht, das reift, und pflanzt rückwirkend das, was der Plan als Nächstes braucht. `tilled` nimmt nur einen Teil des Ertrags (`tilth` 0.3) für Preise.
  Jedes Herb kommt aus: Bank, Plots, Seeds (Bob the Farmer, Fights wie Goo Monster, Ghost, Eyes, Superior Eyed Monster), Merchant (stiehlt Herbs, 75 bis 530 pro Stunde bei Thieving 99).
- `sow` (search.js): Brauen für XP und Mastery ans Ende, Sammel-Steps dafür weg, Seeds dort holen, wo sie am wenigsten kosten (nur wenn billiger als 0.7 x die Zeit des Diebs), die letzten Stunden als beste Mischung der Potions (`herbmix`: XP je Herb gegen Zeit). In `refit` (gespeicherte Pläne) gleich nach dem ersten Versuch (p79a).
- FEHLER, die dabei auffielen: Potion-Stufen wechselten endlos hin und her (p78d); Steps mit `e` (geht ohne Tablets weiter) auf Summoning-XP liessen sich nicht wieder einlesen (p78g, `perform`); Fights für Seeds, die mehrere auf einmal bringen, zerlegte `larder` 900-mal an derselben Stelle (p79b).
- ANTWORT in der Plan-Meldung: `farm: [[Herb, Stück, Ernten, Sekunden bis zum ersten Bedarf, Index des Gens], ...]` in der Reihenfolge des Bedarfs.
- ZAHLEN ab kkos nachgebautem Spielstand (Farming 64, 6 Herb-Plots): Herblore 70 41 bis 54 h (60 s Suche), Herblore 80 + Thieving 80 88 bis 105 h, Herblore 72 -> 78 mit Vorrat 24 bis 30 h, Herblore 99 380 bis 540 h (mit unbegrenzten Herbs stand dort 84 h), 28 Ziele + Herblore 80 434 bis 454 h (100 s),
  Alle Skills 70 250 bis 311 h, Alle Skills 99 1'551 bis 1'790 h (unbegrenzt 1'475 h), mit Masteries 6'356 bis 7'674 h (unbegrenzt 5'813 h).
  Vergleich lg43 (64 Läufe): `sow` in `refit` bringt Alle Skills 99 im Mittel 2'190 -> 1'616 h, mit Masteries 7'708 -> 6'689 h.
- Neu planen mitten im Plan mit wachsenden Herbs (`farmed` in logic.js baut den Zustand nach): 6 von 6 Proben ergeben einen Plan.
- OFFEN: Alle Skills 99 mit Masteries zeigt den ersten Plan erst nach 35 bis 59 s; Brauen früher, wo noch GP fehlen; gespeicherte Pläne mit Plots.

### Potions (kko 31.12. 3:27 CET: "potions ab IV sind aber recht praktisch in fast allen bereichen. rechne damit"), p82a
- Fakten aus den Spieldaten: das Rezept gibt immer die Stufe, die zur Mastery passt (1, 20, 50, 90). Bis Mastery 20 entstehen rund 160 bis 195 Potions I, bis 50 rund 930 bis 1'010 Potions II, bis 90 rund 25'000 Potions III (x_potcost.js: 0.1, 0.6 und 14.5 h Brauen je Sorte, dazu gleich viele Herbs). Potions lassen sich im Spiel nicht aufwerten.
- Warum so wenige im Plan standen: `vista` bot nur Stufen an, deren Mastery schon da war, und rechnete je Mischung aus Potion und Tablets, nicht je Potion über alle Steps.
- Neuer Zug `tonics` (search.js): je Sorte und Stufe die Ersparnis über alle Steps ab einem Zeitpunkt, gegen Level, Mastery und Zutaten; die Stufen der Reihe nach (was auf dem Weg anfällt, wird benutzt), übrige Zutaten sind gratis, Herbs so viele, wie die Plots bis dahin geben. Das beste Angebot wird wirklich gespielt.
- Ein schnellerer Step bringt weniger Summoning-XP, weil Tablets XP pro Stunde geben: das wird abgezogen. Darum bringt eine Potion in Plänen, deren Dauer Summoning 99 bestimmt, fast nichts.
- Obergrenze (x_potgain.js, x_fpot.js): wären alle Potions IV gratis, sparten sie in Alle Skills 99 höchstens rund 78 von 1'475 h und in Kämpfen 9 h (Diamond Luck), mit Masteries rund 75 bis 100 von 5'813 h.
- Mastery 90 vorziehen, von Hand gespielt (x_apoth.js, alle nützlichen Sorten, Alle Skills 99 und mit Masteries): jede Variante länger (1'485 bis 1'922 statt 1'475 h; 5'822 bis 6'869 statt 5'813 h), weil die zweiten Zutaten am Anfang zu teuer sind.
- Gemessen: kkos 28 Ziele mit Farm 437.3 -> 430.9 h, Alle Skills 99 mit Farm 1'565.4 -> 1'563.5 h, kkos bester Plan 321.07 -> 321.01 h.
- Potions und Tablets eines Trainings, von dem ein Stück für GP arbeitet (`trappings`), werden aus dem Bestand hergestellt wie für den Rest (`forcash` in planner.js). Vorher machte die Reparatur sie ein zweites Mal aus eigens beschafften Zutaten.

### Herbs und Bank Slots, Denkfehler 28 (p83c, js83c)
"Alle Skills 90" mit Plots ab kkos nachgebautem Spielstand: 1'419 h, davon 547 h Herbs beim Merchant stehlen, obwohl die Plots sie nebenbei wachsen lassen (ohne Grenze bei den Herbs 874 h). Der Umbau `sow` (Brauen ans Ende) fand jedes Mal einen Plan mit rund 1'000 h, und jeder Versuch wurde ganz am Schluss verworfen:
in `refit` galten für ihn die ersten Bank Slots, die nur der angezeigte Plan schon bekommen hatte (`upfront`, `fore`), und die Zeiten der übrigen Slots aus dem Plan davor (`slotsBy`, `tardySlots`: 'late').
- In `refit` gilt für den Umbau jetzt der Stand vor der Anzeige; sonst nur der feste Eintrag, die übrigen Zeiten kommen danach aus dem neuen Plan.
- Brauen für eine Mastery, die das Ziel nicht verlangt, wird Brauen für XP. Jede Mischung am Schluss wird zuerst ohne die Potions probiert, die der Plan selbst braut (26 h Brauen am Anfang für eine Fletching Potion IV, die 2.9 h getragen wird). Was sich lohnt, kommt später zurück (`tonics`, `vista`, `ration`).
- Der zweite und jeder weitere Versuch baut auf dem ersten auf (`base`): was vor dem Brauen steht, ist dort schon repariert. Damit reicht die Zeit in Alle Skills 99 auch für die bessere Mischung (1'859 -> 1'602 h).
- In `grind` kommt `sow` zuerst dran, solange mehr als 4 % des Plans Herbs sammeln (`gleans`).
- Ein Versuch, der nur an der Zeit scheiterte, gilt nicht als "bringt nichts".
- Gemessen (Worker, 100 s, ab real29b mit Farm): Alle Skills 99 1'649 -> 1'597 h, 90 1'419 -> 952 h, 80 550 -> 475 bis 525 h.
- Nachbesserung p83e (js83e, ausgelieferter Kern): mit p83c wurden kleine Ziele mit Herblore schlechter (Herblore 99 im Schnitt 418 statt 402 h, Herblore 70 42.4 statt 39.1 h, je 100 s), weil in 8 s nur drei bis vier Versuche passen und der ursprüngliche Schluss des Plans (mit den Mastery-Zielen) nicht mehr darunter war. Jetzt: Pläne bis 700 Genes probieren zuerst ihren ursprünglichen Schluss, grössere zuerst den kahlen; der Teil vor dem Schluss wird bei grossen Plänen nur einmal trocken gespielt und wiederverwendet; ausserdem landete eine Marke des Versuchs `same` im falschen Feld.
  Gemessen (lg49, 100 s, mit Plots): Herblore 99 388 h (vorher 420), Herblore 70 45.3 h (46.5), Herblore 80 + Thieving 80 90.7 h (93.1), Herblore 78 25.7 h (27.6).

### Herbs mit Luft, Denkfehler 34 (p83l, js83m)
kko 31.12. 3:27 CET: Potions werden zu wenig verwendet. In langen Plänen mit Plots liegt alles, was am Schluss gebraut wird, schon lange reif da: in Alle Skills 99 warten die letzten 205'000 Pigtayle Herbs 182 h, in Alle Skills 90 die letzten 57'000 62 h. Trotzdem rechnete die Suche jede Herb mit einem Drittel der Zeit der Plots (`tilth`, 6 bis 10 s je Herb), und Potions unterwegs sahen zu teuer aus.
`furrow` merkt sich jetzt aus dem Plan, wann etwas angefordert wird und wie lange es und alles Spätere dann schon bereitliegt (`air_`); `hurried(t)` macht daraus den Preis: 3 % davon, sobald überall mehr als 2 % der Plandauer Luft ist (mindestens 6 h). Der Name `tight` war schon vergeben (Eigenschaft in planner.js): neue Namen immer als Wort suchen, nicht mit Klammer.
Probe (`tonics` allein, 30 s, Essensreserve 1.4): Alle Skills 90 883.5 -> 879.3 h (vorher 881.7), Alle Skills 99 1'510.4 -> 1'504.3 h (vorher 1'508.0), dort 185 statt 163 h mit Potion. Vorsicht beim Vergleichen: Pläne über 300 Steps rechnet der Worker mit der Reserve 1; xp3.js nimmt immer 1.4 (derselbe Plan 1'485.2 oder 1'510.4 h), xp4.js mit RES=1 spielt sie wie der Worker.
Vergleich in der Cloud (72 gleiche Läufe zu 420 s ab den besten Plänen der Runde davor, js83k gegen js83m, mx9 und mx9m, cmpmx.py): im Schnitt 0.18 % kürzer, 41 von 72 kürzer. kkos 28 Ziele + Herblore 80 339.1 -> 329.1 h, Alle Skills 90 -0.6 %, 80 -0.3 %, 70 -0.3 %, Alle Skills 99 +0.1 %.
Potions in den besten Plänen (x_potsum.js, Stunden mit einer Potion, die es wirklich gibt): kkos 28 Ziele 91 von 311 h (Controlled Heat II), Alle Skills 99 163 von 1'470 h (Controlled Heat III 52, Elemental III 51, Necromancer III 21, Diamond Luck III 16, Melee Accuracy II 12), 90 46 von 836 h, 80 16 von 405 h, 70 39 von 217 h, Alle Skills 99 + 28 Ziele 168 von 1'545 h, Alle Skills + Masteries 99 686 von 6'108 h (Perfect Swing IV 174, Elemental IV 104, Fishermans III 72, Controlled Heat III 62, Melee Accuracy IV 52). Stufe IV lohnt sich fast nur dort: sie braucht Mastery 90, rund 26'000 Potions derselben Sorte.

### Potion-Zug auf den gespeicherten Plänen (rn17, gild10.js): pl73
Zuerst der Potion-Zug, dann 100 s Suche, dann `honest`. 1'159 von 2'298 Plänen geändert, zusammen 222'373 -> 221'309 h (-0.48 %). Von 1'202 Plänen über 10 h wurden 904 kürzer, 162'718 -> 161'654 h (-0.65 %), 140 davon um über 1 %, 19 um über 5 %: Damage Reduction Potion Mastery 99 324.6 -> 289.1 h, Stronghold of the Gods 20x 649.3 -> 595.4 h, Staff of Earth Mastery 99 128.2 -> 111.6 h, Dungeon Equipment Swapping 77.9 -> 67.1 h. Mit Potion laufen 456 statt 436 dieser Pläne, 10'053 statt 9'626 h. Nachgespielt mit js83h und in Stichproben mit js83k: alle spielen, 1'144 genau gleich, 15 auf 0.2 %. Werkzeuge: mkrn17.py, take4.py, gst.py.

### Potions und Familiars, die es nicht gibt, Denkfehler 29 (`honest`, p83c)
Ein Step mit `e` geht ohne seine Tablets oder Potions weiter. Die Suche setzt solche Steps auch dort, wo nie jemand die Potion herstellt ("Melee Accuracy Potion IV" nach 0.2 h, Yak-Tablets im ersten Thieving). Gerechnet war das richtig (ohne Bonus), aber die Step-Liste nannte sie.
`honest(p)` nennt je Step nur noch, was zu Beginn wirklich da ist, und prüft mit dem Simulator, dass die Dauer gleich bleibt. Läuft vor jeder Anzeige (5 ms bis 1.1 s). kkos Plan: 10 -> 0 solche Steps, Alle Skills 99 26 -> 1, 90 31 -> 0.
Ehrliche Zahl vor dem Potion-Zug auf den gespeicherten Plänen: 157 von 2'298 Plänen tragen eine Potion, zusammen 7'540 von 222'373 h (3.4 %; Stufe I 734, II 2'154, III 2'594, IV 2'056 h). Werkzeug: potshare2.js.

### Laufende Pläne mit Plots, Denkfehler 30 bis 36 (p83f bis p83o, Vorlage pmc148 bis pmc151): js83s
Gefunden mit Zufallsspielen, die nach einem Step weitergehen (fin83, HOPS): Pläne mit Plots wurden nach einem erledigten Step oft 12 bis 25 % länger, einer liess sich gar nicht nachspielen.
- Denkfehler 30, gekürzte Zeit-Steps (`trimmed`): gespeichert wird ein Zeit-Step mit seiner wirklichen Dauer + 10 % (`short` in der Vorlage). Mit Plots hängt aber von der Länge ab, wie viele Herbs er am Anfang anfordert; der gespeicherte Plan erntete darum anders als der gerechnete, und jede kleine Lücke wurde mit gestohlenen Herbs gefüllt: 106.9 h wurden beim nächsten Rechnen 149.3 h, ein Plan für Alle Skills 80 418.9 -> 465.3 h. Jetzt kürzt `trimmed` nur, wo der ganze Rest gleich weiterspielt (Halbierungssuche, höchstens 0.6 s); `short` gilt nur noch ohne Plots.
- Denkfehler 31, Seeds der stehenden Herbs (`reap`, `fields`): beim Ernten kommen (Mastery / 30) Seeds je Plot zurück. Für die Herbs, die beim Rechnen schon in den Plots stehen, fehlte das. Im laufenden Spiel stehen IMMER welche dort, also hatte jeder neue Plan keine Seeds mehr davon und stahl die Herbs: Herblore 99 nach 58 Steps 378 -> 1'107 h nach der Reparatur, jetzt 369 h.
- Denkfehler 32, wenige Seeds (`reap`, `tilled`, `seedling`): mit 3 Seeds wächst nur in einem Plot etwas, nicht in sechs zugleich. Jetzt laufen so viele Plots, wie Seeds da sind; ab Mastery 60 werden es mit jeder Ernte mehr. `seedling` holt darum Seeds für alle Plots, der Preis einer Herb (`tilled`) zählt nur die Plots, die laufen können.
- Dazu p83h (`fields`): die stehenden Herbs geben beim Ernten auch ihre Mastery-XP, der Reihe nach, bevor die ersten eigenen Ernten gerechnet werden. Ohne das wuchs im laufenden Spiel alles ein paar Level zu langsam.
- Gegenprobe (je Ziel 4 Startzahlen, je 3 bis 4 erledigte Steps, der Rest neu gerechnet): Herblore 99 12 von 12 Mal höchstens 0.8 % länger, Herblore 70 und Herblore 80 + Thieving 80 zusammen 24 von 28 Mal gleich oder kürzer. Die übrigen (6 bis 13 h länger) hatten Pech mit den zufälligen Seeds oder wenige Seeds der wichtigsten Herb. Der Rest eines Plans ohne Zufall spielt jetzt auf 1 bis 4 h genau weiter (playx5.js).
- Denkfehler 33, Seeds aus der Zukunft (`sprout`, `reap`, p83i bis p83k): der Plan merkte sich nur, seit wann es die ersten zwei Seeds einer Herb gab, und rechnete ab da mit allen Seeds, die beim Ernten in der Bank lagen. Neun Lemontyle Seeds zu Beginn und 180 weitere nach 151 h ergaben so 449 Ernten "seit Stunde 0". Nach den ersten Steps rechnete der Mod ab dem wirklichen Stand, und Alle Skills 90 wurde 45 bis 80 h länger.
  Jetzt führt der Zustand je Herb eine Liste [Zeit, Seeds, Zeit, Seeds, ..] (nur Stufen, die ein Fünftel mehr sind; was ein langer Step bringt, kommt nach und nach). `reap` pflanzt Plot für Plot mit den Seeds, die in dem Moment in der Hand sind; die in der Erde kommen erst mit der Ernte zurück. Gegenprobe reaptest.js (Zufallsfälle gegen eine Simulation Seed für Seed): nie mehr Ernten als möglich, 0.5 % weniger Herbs.
  Dazu weiss die Suche (p83j), dass Seeds zuerst da sein müssen: `herbmix` lässt die Plots einer Herb erst ab da wachsen, `sow` holt Seeds so früh, dass alles bis zum Brauen reif wird.
  Nach dem Beheben (100 s Suche, 2 Steps weitergespielt): Alle Skills 90 941.8 h, danach -0.3 % je Step, Alle Skills 99 1'518 h, danach +0.03 %, Herblore 99 340 h, danach -0.02 %. Teuer geworden ist nur, was vorher geschenkt war: 26'000 Fletching Potions für Mastery 90 mitten im Plan.
- Denkfehler 35, Seeds als Nebenprodukt (`seeded`, p83n, js83r): in Herblore 99 kommen 743 Ernten aus 47 Poraxx Seeds, und die bringt ein Fight mit einem ganz anderen Ende ("Fierce Devil bis Attack-XP 135'183"). Kein Step nannte die Seeds. Sobald der Spieler zwischendurch etwas anderes machte (Attack trainiert, Essen fehlt),
  fiel der Fight weg oder wurde kürzer, und mit ihm alle Ernten: 335.6 -> 966 h. `seeded` (am Anfang von `honest` und in `avow`) sucht Steps, deren Seeds mindestens die Hälfte der Dauer des Steps wert sind, ohne die der Bestand vor den späteren Herbs nicht reicht und auf die viele Ernten folgen (Ernten x Anteil > 5),
  und gibt ihnen dieses Ende: "bis 47 Poraxx Seeds". Ein `have`-Ziel nimmt einen Kill mehr als nötig; darum wird das neue Ende einmal allein gespielt und um den Überschuss gesenkt, und übernommen wird nur, womit der ganze Plan auf die Sekunde gleich weiterspielt. Derselbe Fall danach: 344.7 h sofort.
  Betroffen sind 5 der 20 fertigen Pläne mit Plots (je ein bis zwei Steps, Poraxx oder Lemontyle Seeds).
  Für den Mod: SEMI Auto Farming pflanzt diese Seeds sofort. Ein Step "bis N Seeds" muss darum die seit seinem Beginn gepflanzten mitzählen (Bank + 2 je bepflanztem Plot), sonst dauert er länger als geplant.
- Denkfehler 36, verkaufte Herbs (p83o, js83s): fehlen für einen Kauf GP, verkauft der Simulator, was in GP-Steps neu dazukam, zuletzt auch gestohlene Herbs. Fehlten nach einem Step 31'000 GP (sechs Minuten Merchant), gingen dafür die letzten 1'300 Mantalyme Herbs weg, ohne dass jemand einen Mangel meldete. Später fehlten sie zum Brauen,
  35 Ernten Mantalyme belegten die Plots, dadurch fehlten 945 Poraxx Herbs, und der Rest wurde 8.3 h länger. Jetzt sind Herbs unverkäuflich, solange das Ziel Herblore braucht und die Plots zählen (`keep`, core.js, `brews_`); fehlt Geld, kommt ein GP-Step davor. 
  72 Schnitte ohne Zufall durch einen Plan für Herblore 80 + Thieving 80, der nach einer Pause neu gerechnet wurde: vorher 26 über 1 % + 15 min länger (bis 8.3 h, im Schnitt +1.7 %), jetzt 2 (bis 1.4 h, im Schnitt -0.35 %); ein zweiter Plan 25 -> 0. Die gespeicherten Pläne mit Plots bleiben gleich lang, zwei wurden 0.06 % und 0.3 % länger und sind mit mx10 neu gerechnet.
  Vergleich in der Cloud (cmp86, 9 Fälle zu 4 Startzahlen, 100 s Suche, danach 4 erledigte Steps): der erste Plan ist im Schnitt 0.1 % kürzer als mit js83r, ohne Zufall wurde 1 von 49 neu gerechneten Resten länger (2.3 %; js83r 2 von 42, einmal 9.2 %), mit Zufall 1 von 45. Hat der Spieler dazwischen anderes gemacht und dabei Items verloren, wird der Rest zu Recht länger.
- Vorlage pmc151: der fertige Plan für mehrere Ziele wird auch probiert, wenn der laufende Plan gar nicht mehr passt (über 6 % + 5 min länger als vorher). Der Fall oben als laufender Plan (vorher 335.6 h): mit pmc150 und den alten fertigen Plänen nach 7 s 629.9 h, nach 42 s 389.3 h; mit pmc151 und `seeded` auf den fertigen Plänen (r7) nach 16 s 341.4 h, nach 42 s 338.1 h (rr.sh, xm0).
- pmc168 (`fixed`, `show`), fehlende Steps in der Liste: die Zeit-Steps der nächsten zwei Tage bekommen für die Anzeige ein Ende ("bis N Stück"). Bei Herbs, die der Plan beim Merchant holt, während auch die Plots welche bringen, war das falsch: beim Nachspielen für die Anzeige kamen die N Stück sofort aus den Plots, der Step hatte keine Dauer und fiel weg (Herblore 70 + Thieving 70: 15.3 von 38.2 h ohne Step), und im Spiel hätte er aus demselben Grund zu früh geendet. Jetzt enden solche Steps mit der Thieving-XP. Dazu lässt `show` nie mehr einen Step weg, dessen Ende schon da ist: er wird so gezeigt, wie der Planer ihn gespielt hat. Gefunden vom Mod-Thread; logic.js meldet Lücken über 60 s jetzt als "GAP", gapchk.js prüft einen einzelnen Fall.
- Prüfung: logic.js hat dafür EACH=1 (jeder gezeigte Plan wird mit einem frischen Planer nachgespielt, nicht nur der letzte); mit EACH=<Pfad> werden die schlechten gespeichert, logic_pb.js + playb.js / playx1.js / playx4.js zeigen, wo ein Plan abweicht und was die Reparatur tut; undumpb.js holt Fälle aus DUMP-Zeilen.

### Fertige Pläne als Anfang, Denkfehler 37 (Vorlage pmc143 bis pmc166, `mixes` in js/firsts.json)
- `T.firsts.mixes: [{ for: [[Item | skill:<id> | pool:<id>, Menge], ..], genes }]`. `mixture(goals)` im Worker nimmt den Plan, wenn alle seine Skill- und Pool-Ziele verlangt sind und mindestens 60 % seiner Items (Mengen 0.7- bis 1.5-fach). Was niemand verlangt, fällt weg (`excess`, `forgo`).
- Ohne laufenden Plan ist er der Anfang, die Suche geht von dort aus weiter. Neben einem laufenden Plan wird er einmal je Zielliste probiert.
- Gemessen, 100 s Suche ab den nachgebauten Spielständen: 318.5 h (real29b mit Farm, bisher im Schnitt 409), 331.7 h (st29 mit Farm, bisher 364), 338.9 h (full29, bisher 475).
- Der Plan darf nicht zu den gespeicherten Plänen (js/plans): er geht von einem fortgeschrittenen Spielstand aus, `firsts` und `replay.js` rechnen dort ab einem neuen Charakter.
- pmc144: mehrere fertige Pläne je Zielliste (der nächste zuerst), auch für ein einzelnes Ziel "alle Skills" (Schlüssel `all:99`, `all:99m`), und `farm: 1` = nur mit SEMI Auto Farming. In `mixes` liegen 12 Pläne: drei für kkos 28 Ziele (312.1, 313.6, 319.9 h), je zwei für Alle Skills 99, 90, 80, 70 mit Plots und einer für Alle Skills + Masteries 99 mit Plots (6'154.6 h).
- pmc145, pmc146: der erste Plan aus einer Mischung wird schon nach seiner ersten Reparatur gezeigt, der Feinschliff kommt danach (Alle Skills 99 ab full29: 26 statt 48 s, 90 ab real29: 20.5 statt 37 s).
- pmc147 (bei sehr langen Mischungen zuerst den gespeicherten Plan zeigen) ist NICHT drin: der gespeicherte Plan braucht mit 48 bis 75 s gleich lange wie die Mischung und ist mit 7'700 h viel länger.
- Gemessen in der Cloud, 100 s Suche (lg48): kkos 28 Ziele in 8 Fällen zu 5 Läufen 409.8 -> 320.5 h. Mit Plots: Alle Skills 99 1'655 -> 1'505, 1'631 -> 1'509, 1'560 -> 1'494, 2'806 -> 1'543 h (Spielstände real29b, real29, st29, full29), 90 1'258 -> 869, 1'089 -> 889, 1'050 -> 903, 1'270 -> 896 h, 80 546 -> 413, 552 -> 427, 494 -> 423, 563 -> 463 h, 70 263 -> 231, 266 -> 232, 264 -> 234, 346 -> 259 h. 28 Ziele + Herblore 80 415 -> 336 h.
- pmc149: mit Plots darf auch ein einzelnes Ziel einen fertigen Plan haben (Herblore 99; die gespeicherten Pläne für neue Charaktere kennen keine Plots). pmc150: gibt es für die Zielliste Pläne mit `farm: 1`, probiert ein Spieler mit Plots nur diese.
- Die Pläne mit Plots enthielten noch die Denkfehler 30 bis 32 und wurden mit js83h neu gerechnet (Cloud mx6, je 280 s): Alle Skills 99 1'488 -> 1'484 h (andere Spielstände 1'502, 1'505, 1'530), 90 893 -> 867, 80 419 -> 409, 70 233 -> 226, Herblore 99 393 -> 344 h, kkos 28 Ziele 311.8 bis 325.6 h.
- Zwischenstand r6 in `mixes` (mx9 und mx9m, js83k und js83m, je 420 s ab der Runde davor; alle mit js83m nachgespielt, mixchk.sh, auf die Minute gleich): kkos 28 Ziele 310.8, 313.6, 313.0, 325.7 h (vier Spielstände), mit Herblore 80 328.1 h, Alle Skills 99 1'473.1 und 1'495.4, 90 851.2 und 857.0, 80 408.1, 415.6 und 422.1, 70 217.4, 219.1 und 229.5, Alle Skills + Masteries 99 6'116.3, Herblore 99 335.7, Herblore 70 40.3, Herblore 80 + Thieving 80 80.8, Herblore 78 22.6 h. Die Zahlen mit Plots in den Zeilen darüber enthielten noch Denkfehler 33 (zu viele Ernten).
- LEHRE: ein Plan aus einer sehr langen Suche passt in 8 bis 26 s auf andere Spielstände desselben Spielers und schlägt jede Suche von vorne.
- pmc158 bis pmc166 (`named`, `suit`, `mixture`), Ziele neben und zwischen den fertigen Plänen:
  1. Steht "alle Skills" in der Zielliste, zählt nur dieses Ziel (das höchste, mit Masteries vor ohne); wie viele der übrigen Ziele ein fertiger Plan sonst noch hat, bestimmt nur die Reihenfolge. Vorher passte der Plan für Alle Skills 99 nur, wenn es das einzige Ziel war: zusammen mit kkos 28 Zielen fand die Suche nach 162 s 3'569 h, jetzt nach 22 s 1'648 h und nach 129 s 1'582 h.
  2. Ohne Plan für genau dieses Level beginnt die Suche mit dem nächsttieferen, danach mit dem nächsthöheren (nur bis zum 1.7-fachen der XP, also höchstens rund 5 Level weit). Das Training bis zum Level des Plans endet dabei neu beim gewünschten Level (`suit`: XP-Enden darüber werden gesenkt, beim tieferen Plan die am eigenen Level angehoben). Alle Skills 75, 110 s Suche: von null 468.9 h, vom unveränderten Plan für 70 343 bis 362, für 80 391, angepasst 323 h (erster Plan nach 8.5 s 341.9 h). Alle Skills 85 670 h (unverändert 695 und 713), 95 1'355 h (1'418).
  3. Einzelne Skill-Ziele einer Mischung dürfen 0.6- bis 1.7-fach abweichen und werden gleich angepasst (Summoning 95 statt 99 in kkos 28 Zielen, Herblore 97). t_mix.js zeigt für eine Reihe von Ziellisten, welche Pläne genommen werden.
  4. Denkfehler 37, ein grosses Zusatzziel wird nicht in einen kleinen Plan geflickt: Ziele, die ein fertiger Plan nicht kennt, bringen ihren eigenen gespeicherten Plan mit (`whole`), einen aus `mixes` oder den Plan für ein einzelnes Ziel mit über 250 Steps. Beide Pläne stehen hintereinander, die Reparatur streicht das Doppelte. Vorher musste sie 1'200 h neue Steps in einen Plan von 311 h flicken: kkos 28 Ziele + Impending Darkness nach 61 s 5'415 h, nach 230 s 2'149 h, obwohl beide Pläne nacheinander höchstens rund 1'550 h dauern. Jetzt nach 33 s 1'512 h, nach 90 s 1'451 h.
     Reihenfolge (gemessen, je ab real29b oder real29): der Plan mit dem grossen Summoning-Training über Tablets zuerst, dann der andere. 28 Ziele zuerst: + Herblore 99 503 h (geflickt 556, umgekehrt 583), + Alle Skills 80 671.5 h (umgekehrt 687.4, geflickt nach 420 s 731 bis 812), + Alle Skills 70 510 h (umgekehrt 551), + Alle Skills 90 1'048 h (geflickt rund 1'100). Die Mischungen wechseln ab (`k` gerade: davor, ungerade: dahinter), die kürzeste gewinnt.
     Nur wenn die fehlenden Ziele mehr als 0.3-mal so lange dauern wie der fertige Plan (`secs`): bei Alle Skills 99 + 28 Ziele (0.21) ist das Flicken besser (1'579 statt 1'636 h).
  5. pmc164: gleich gute Pläne nach Nähe geordnet (`far`), höchstens vier. pmc166: `farm: 1` heisst nicht mehr "nur mit SEMI Auto Farming", sondern "zuerst dort". Wer es nicht hat, bekommt solche Pläne, wenn es keine anderen gibt und keiner davon ein Herblore-Ziel hat (ohne Plots sind Herbs dort unbegrenzt): Alle Skills 99 + 28 Ziele ohne Plots 1'570 h nach 10 s, 1'552 h nach 173 s, vorher 2'085 h nach 48 s, 1'931 h nach 131 s.
- Endgültige Pläne in `mixes` (r8, js83s, je 420 s ab der Runde davor, nachgebaute Spielstände mit Plots, alle nachgespielt): kkos 28 Ziele 310.8, 311.7, 312.8, 325.7 h (vier Spielstände); Alle Skills 50 44.0, 44.3, 60 98.9, 102.5, 70 217.4, 218.9, 225.8, 75 320.8, 80 404.9, 412.4, 415.1, 85 622.6, 90 836.3, 839.3, 95 1'257.8, 99 1'469.7, 1'486.1, mit Masteries 6'108.0 h; Herblore 70 39.2, 78 22.2, 85 117.3, 120.3, 90 178.9, 181.2, 95 248.3, 250.9, 99 335.0, Herblore 80 + Thieving 80 79.2 h; kkos 28 Ziele mit Herblore 80 328.8, Herblore 99 472.2, Alle Skills 70 475.8, 80 650.9, 90 993.6, 99 1'545.4, 1'565.4, Impending Darkness 1'406.2 h; Impending Darkness 1x 1'181.0, 5x 1'294.9 h.

### Ideen für später
- Weird Gloop auf den Herb-Plots (+20 % Ernte, 2 Compost + 10 Rune Essence je Stück, im Shop) und Generous Harvest Potion (Farming_Potion, Herblore 74, 10 Ernten je Potion, 10 bis 30 % Chance auf die doppelte Ernte). Mit 20 % mehr Ernte braucht Herblore 99 rund 321 statt 343 h. Beides muss der Mod tun, während SEMI Auto Farming erntet. Für kkos 28 Ziele ohne Wirkung.
- Schluss eines laufenden Plans: fehlen nach Pech ein paar Summoning-XP, hängt die Reparatur sie an den bisher letzten Step (Magic Logs mit Pig) statt an Bob the Farmer mit Leprechaun + Devil. Von Hand umgestellt 272.2 -> 254.3 h; die Suche findet das in 15 s bis auf 6 h selbst.
- Plots merken sich nur, ab wann jeder wieder frei ist, keine Lücken davor: wartet eine Herb auf Seeds, zählt die Zeit bis dahin für keine andere.

### Prüfprogramm
- logic.js, zweiter Fehler, bis 31.12. 8:25 CET (`farmed`, mkfarmed.py): beim Schnitt mitten im Plan rechnete das Prüfprogramm die Ernten als geraden Anteil jeder Zeile (also auch in den ersten 3.5 h, bevor überhaupt etwas reif ist) und verlor die Herbs, die beim Start schon auf den Plots standen, samt ihren Seeds und ihrer Mastery-XP.
  Mit wenigen Seeds entscheidet genau das, ob sie sich vermehren oder ausgehen: 54 Schnitte ohne Zufall durch einen Plan für Herblore 80 + Thieving 80 wurden im Schnitt 16.4 % länger, mit den wirklichen Pflanz- und Erntezeiten 0.55 %. Jetzt merkt sich das Prüfprogramm jede einzelne Ernte (in `reap` eingehängt, nur im Test).
  LEHRE: wird ein Plan ohne Zufall nach einem Step länger, zuerst den Zustand nach dem Schnitt gegen den im Plan halten (playx22.js: was ist verschieden?), dann erst am Rechenkern suchen. Die Zahlen "länger nach einem Step" für Ziele mit Plots in fin83 bis fin85 sind darum zu schlecht.
  Was bleibt: ein seltener Fund, auf den der Plan zählt (Boots of Stealth), ist nach dem Schnitt noch nicht da, das Essen für den Dieb reicht nicht, GP fehlen, und die Reparatur verkauft dafür Herbs, die sie später wieder braucht (+8 von 89 h). Das ist Pech plus eine einzelne schnelle Reparatur; die Suche danach holt es meist wieder auf.
- logic.js, Fehler bis 31.12. 6:45 CET: nach einem Hop galt der ganze eigene Bestand als neu beschafft (`gath`), Steps für GP zählten ihn dann mit (800 Silver Bars) und der Rest sah länger aus. Der Mod führt `gath` selbst und war nie betroffen.
- fin84 (352 Zufallsspiele, 697 neue Pläne nach Hops): kein Absturz, kein Plan fehlt ausser für ein unmögliches Ziel (Raft Drifting ohne das Farming-Level). Sechs Spiele mit Mischungen aus "alle Skills 60 bis 80" eines neuen Charakters zeigten den ersten Plan erst nach 30 bis 46 s.

### Geprüft, lohnt nicht
- Bob the Farmer erst nach Summoning 90 mit Leprechaun + Devil (2.0 bis 2.5 Magic Tree Seeds pro Stunde statt 1.1 bis 1.3): von Plan 308 aus nach je 120 s Suche 359.8 h (4 Läufe: 363.6, 355.8, 358.0, 361.6), ohne Umbau 340.2 h (342.0, 341.1, 340.1, 337.6). Seine 35'000 Summoning-XP pro Stunde fehlen dann vor Level 90 und müssen eigens trainiert werden. Der eine Lauf mit 335.25 h war Glück. Das lineare Programm (lpz.py) versprach 6 h.
  Nachtrag 31.12.: von einem besseren Plan aus (334.9 h) und mit dem Fisherman als Training davor lohnt es sich doch: nach 200 s 321.1, 326.7 und 329.0 h. Bis dahin liegt der Plan 3 bis 7 % zurück, darum fand es kein Zug.
- Leprechaun + Monkey beim Thieving (jede Beute zum 15-fachen Preis verkauft, js/thieving2.js 688 bis 694, im Modell richtig): netto 2.7 (Thieving 82) bis 8.9 Mio. GP pro Stunde (Thieving 99) statt 0.9 bis 4.6. Es braucht 16 Marks von Monkey, das sind rund 26 h Crafting: für kkos 28 Ziele zu viel.
  In Alle Skills 99 fielen sie nebenbei an, wenn nach dem ersten Mark einmal Tablets gemacht würden (sonst findet man keine weiteren); das sparte rund 12 h. Noch nicht eingebaut.
- Tablets in Alle Skills 99 (1'475 h): nur 134 h mit Tablets. Nachgerechnet (x_teampot2.js) wären höchstens rund 20 h zu holen, die Reihenfolge stimmt also ungefähr.
- Training vor Summoning 90 beim Fisherman (Octopus + Leprechaun) statt mit Raw Manta Ray (Octopus + Pig): 338.8 gegen 340.2 h (je 4 Läufe), kein Unterschied. Raw Manta Ray bringt spät im Plan 600'000 bis 800'000 GP pro Stunde, nicht 343'000.
- Kochen mit Cherry Cupcake, Cream Corn Soup, Strawberry Cupcake in kleinen Stücken: das ist kkos eigene Ernte aus der Bank für Cooking-XP, jedes Rezept so lange, bis seine Zutat weg ist. Kein Fehler.
- Agility 80 bis 99 in Alle Skills 99 vor die GP-Steps ziehen (das Cape und die besseren Hindernisse geben mehr GP): 1'562 und 1'659 h statt 1'488 h.
- GP, die am Ende übrig bleiben (57 Mio. in Alle Skills 99 trotz 40 h GP-Steps): die GP-Steps sind in Wahrheit Training, das nebenbei Geld bringt. Über 1'629 Pläne gerechnet (surplus.js) ist nichts zu holen.

### Hauptziele (Cloud-Tag rn15, js69i, 3 Läufe zu 560 s)
Alle Skills 99 1'476.5 -> 1'475.1 h, mit Masteries 5'831.7 -> 5'813.0 h, Alle Skills 90 873.1 -> 867.2 h, 80 457.3 -> 454.6 h, 70 243.9 -> 243.3 h, 60 128.8 -> 127.1 h, Earth God Dungeon 20x 157.4 -> 147.7 h, Big Ron 320.5 -> 316.3 h, Summoning 99 mit Mastery (Overflow) 1'456.1 -> 1'450.2 h. Übernommen in pl71/np71.
## 0.5.34 (31.12.): erster Plan früher, weniger Speicher, Denkfehler 38 bis 58

Grundlage: 0.5.33 (Mod-Commit d68a861c80, js83s + pmc168). Regeln des Spielmodells (play) sind bis auf Denkfehler 38 (Bank) und die Plots unverändert. Durch 38 fragt nach einem Slot-Kauf manchmal ein anderer Block zuerst, und das Polster von zehn zählt von dort: 105 von 2'298 gespeicherten Plänen spielten darum nicht mehr gleich (det.sh; det_check.js lässt 245 Pläne mit fremder Modellnummer still aus, die prüft replay34b.js). Sie sind mit refit34b.js angepasst und mit fresh34.js nachgebessert, bis ein frischer Planer sie ohne Reparatur spielt. Dauer im Mittel +0.03 %, höchstens +1.0 % (Prayer Skillcape), alle 105 nachgespielt.

### Drin
- Denkfehler 38 (p83q, `twice_`): Doppelte Equipment-Teile belegten im Plan je einen Bank Slot, obwohl der Mod sie sofort verkauft. "Alle Skills 80" wurde darum nach 16 von 53 Schnitten 9 bis 14 h länger, jetzt nach keinem (playx12.js).
- Plots (p83p `risen`, p83r `ripe`, p83s `till`/`stolen`): Plots ab Farming 75 und 85 gehen im Plan rechtzeitig auf (Farming 85 nach 329 statt 431 h), Mastery 99 erntet ein Zehntel früher. Holt ein Step Herbs beim Merchant, zählen auch die, die in dieser Zeit reif werden. `till` setzt das Brauen gleich nach dem ersten Entwurf ans Ende.
- Eigene Pläne neben einer Mischung (Vorlage pmc171 bis pmc173, `beside`): Fehlen dem gespeicherten Plan Ziele, bekommen sie einen eigenen kleinen Plan, der vorne angesetzt wird. Herblore mit 2 bis 4 anderen Zielen (cmp46, 176 Läufe): nach 30 s im Mittel 12 % kürzer, am Ende 5.5 %.
- Erster Plan früher (p83u, p83w, p83x, pmc173 bis pmc176): kurze Fights beim Suchen (`brief`, 7'500 Züge), Gear der letzten Event-Runde mit einem Achtel der Züge (p83t), der erste gespeicherte Plan wird mit den Preisen des Anfangs angepasst und sofort gezeigt, der zweite gleich danach. "Alle Skills 99" 14 s ungeglättet, 28 s geglättet (vorher 40 s) und nach 38 s 1'541 h (vorher nach 111 s); 5x Impending Darkness 33 statt 89 s.
- Fehler behoben (pmc173): `GoalSearch.repair` im Worker verlor die mitgegebene Preisliste (`fresh` wurde zu `true`), jede Reparatur rechnete sie neu. War auch in 0.5.33 so.
- Potions aus der Bank (p83y, `quaff`): Was in der Bank liegt und niemand trägt, geht zu den Steps, in denen es am meisten spart; am Anfang jeder Suche, vor `vend` und als eigene Arbeit im `grind`. cmp53: nach 30 s 1.1 % kürzer.
- Denkfehler 39 (p84a, `learns`, `inbulk`): `herbmix` rechnete die zweite Zutat mit der Mastery am Anfang. Body Runes sahen darum viermal zu teuer aus, Elemental Potions (63 XP je Poraxx Herb) galten als teuer, und die Pläne stahlen Lemontyle Herbs für Crafting Potions. Jetzt zählt das Lernen über die ganze Menge. cmp55 (hard7, 8 Läufe je Liste): Herblore 99 + Summoning 99 453 -> 433 h, im Mittel aller sieben Listen -1.0 %.
- Denkfehler 40 (p84e, `risen`): Die Vorhersage, wann Farming 65, 75 und 85 erreicht (Plots 7 bis 9), nahm immer den Herb, der gerade am meisten XP gibt. Lag nach ein paar Ernten ein anderer Herb in der Mastery etwas vorn, blieb sie bei ihm, und Farming 85 kam nach 514 statt 329 h. Jetzt zählt auch "immer derselbe Herb", die frühere Zeit gilt; Levels innerhalb einer Ernterunde werden interpoliert, stehende Ernten bringen ihre XP.
- Denkfehler 41 (p84f, `scraps`): Fehlte beim Brauen ein Material, galt dieselbe Potion einer anderen Stufe als "anderes Rezept", ohne Bear Tablets und mit den Herbs, die eben dafür geholt wurden. Erster neu gerechneter Plan nach einem Schnitt bei 63 h: 351 statt 389 h.
- Denkfehler 42 (p84g, `whilst`, `waits_`): Ein Plan wartete 14 h beim Merchant, bis die Plots genug Poraxx Herbs hatten, braute und trainierte erst danach 12 h Summoning. Jetzt kommt das Training (samt seinen Tablets) vor das Warten, 0.1 bis 0.4 s je Versuch: 343 statt 356 h. Erste Arbeit im `grind`, wenn ein Plan wartet, dazu im `strive`, und bei laufenden Plänen, die länger geworden sind, vor dem ersten Zeigen (pmc182).
- Denkfehler 43 (p84h, `dregs`): Ein Plan wartete am Schluss 2.6 h beim Merchant auf die letzten 270 Poraxx Herbs, während 3'000 Sourweed und 1'600 Pigtayle Herbs in der Bank lagen, die kein Step mehr braucht. Jetzt werden solche Herbs zuerst gebraut (bis zu vier Versuche, wie viel davon, je 0.05 bis 0.25 s), die Plots wachsen dabei weiter, und das Brauen danach braucht weniger Poraxx. Teil von `whilst`, sobald dort nichts anderes mehr hilft.
- Denkfehler 42 in gespeicherten Plänen (p84i): Dort läuft das Warten beim Merchant eine feste ZEIT, nicht bis zu einer Menge, und `whilst` übersah es. "Herblore 99 + Cooking 99 + Runecrafting 80" wartete 54 h und trainierte die letzten 18 h Runecrafting, während die Plots leer standen: 453 statt 459 h in 1.7 s. Solche Warte-Steps gehen beim Umstellen ganz hinaus, die Reparatur setzt ein, was noch fehlt.
- Denkfehler 44 (p84j, `closing`): Fehlen nach dem Umstellen Summoning-XP, setzt die Reparatur das Training nach Preisen ein, in denen die nebenbei gestohlenen Herbs viel wert sind: 8 h Merchant [Leprechaun], obwohl danach niemand mehr Herbs braucht. Jetzt werden für Training über 15 min, das dabei verschoben wurde oder neu ist, die zwei Actions probiert, die ohne Nebenprodukte am schnellsten sind (Raw Whale [Octopus+Pig], doppelt so viel XP).
- Denkfehler 45 (pmc183, `beside`): Was ein fertiger Plan nicht hat, kam immer VOR ihn. Klaut oder fischt dieser Rest für GP (über 5 % seiner Zeit und 1 h), wird er jetzt auch DAHINTER probiert: Summoning 99 bringt das Geld nebenbei. "Herblore 78 + Prayer 60 + Summoning 99 + Smithing 80": 284 statt 298 h vor dem Glätten.
- Denkfehler 46 (p84k): Das Gen `anew` verkauft einen kleinen Bestand, um einen Bank Slot frei zu machen, wenn ein späterer Step ihn schnell wieder holt. Für Herbs von den Plots stimmt das nicht: Im Plan kommen sie erst, wenn ein Step sie verlangt, im Spiel liegt die ganze Ernte in der Bank. Mitten in "Alle Skills 90" waren so 95'000 Pigtayle Herbs weg (Schnitt bei 321 von 351 h: 119 statt 30 h übrig, 21 Schnitte im Mittel 36 % zu lang, jetzt 0.02 %). Mit Plots werden Herbs nie so verkauft, gespeicherte Pläne verlieren solche Gene. Im Spiel verkaufte der Mod die Ernte nie, nur die Rechnung war falsch.
- Denkfehler 47 (p84l, `goldlast`): Steht unter den Zielen ein Betrag an GP, verdiente der Plan ihn oft in einem eigenen Block am Anfang (18.2 h Marauder nach 70 h), obwohl spätere Steps nebenbei weit mehr brachten (27'000'000 GP beim Merchant). `payers`, `vend` und `idle` sahen nur Blöcke mit dem Ende 'gp', nicht 'goal'. Jetzt verdient dieser Block nur noch, was die Käufe danach brauchen, der Rest kommt ganz ans Ende: "Herblore 88 + 10'000'000 GP + Fletching 80 + Attack 70" 202 statt 208 h, nach 100 s in der Cloud (cmp68, 12 Listen, je 3 Läufe) im Mittel gleich gut (-0.16 ± 0.85 %).
- Denkfehler 48 (p84n, `reap` in core.js): Der Kern rechnet Ernten rückwärts, wenn ein Step Herbs verlangt. Kamen die Seeds einer Sorte erst spät (6 Ernten Barrentoe, Seeds nach 587 h), galten ihre Plots für die ganze Zeit davor als besetzt, und alles, was später verlangt wurde, fand keine Plots mehr: 1'374 statt rund 2'000 Ernten Pigtayle, 73 h Merchant. Lücken über 2 h bleiben jetzt als Zeiten stehen (`fm.g`, höchstens 24), in denen spätere Wünsche wachsen dürfen. "Alle Skills 99", Schnitt nach 554 h: 932.2 statt 1'004.8 h, der alte Plan brauchte noch 932.0 h.
- Denkfehler 49 (p84o, `reseed`): Ein paar Seeds weniger als geplant können alles kippen. "Alle Skills 70", Schnitt nach 1.2 h: 10 statt 10.9 Poraxx Seeds. Ohne genug Seeds am Anfang erhält sich die Sorte nicht selbst (netto -2 Seeds je Ernte, erst ab der 50. Ernte 0), die Reparatur stahl darum 30 h lang Herbs beim Merchant und kaufte noch ein Equipment-Set dafür: 270 statt 225 h. Jetzt wird für jeden Herb, den ein Plan über 15 min lang stiehlt, gefragt, wie viele Seeds früh fehlen (`seedling` + `saved`), sie werden an der billigsten frühen Stelle geholt (Gen `sow`, nur während des Versuchs), und der Plan ohne das Stehlen wird neu geflickt: 226 h nach 0.1 bis 1.5 s.
- Denkfehler 50 (p84p, `recover`, dazu pmc188): Wird ein laufender Plan beim Neuplanen über 0.2 % und 30 s länger, laufen jetzt vor dem ersten Zeigen fünf kurze Züge (`whilst`, `attire`, `shed`, `excess`, `vend`, zusammen höchstens 6 s). Beispiel: ein zufällig gefundenes Amulet of Fishing trug der Plan auch bei Raw Whale [Octopus + Pig]. Schneller fischen heisst dort mehr Tablets für kaum mehr Summoning-XP: 230 -> 224 h. Und in `placing` wurde ein Equipment-Set (10'000'000 GP) statt Bank Slots gekauft, wenn die Slots samt Polster mehr kosteten; jetzt zählen nur die Slots, die verlangt sind.
- Denkfehler 51 (p84q, `makeroom`): Fehlt nach einem Schnitt ein Platz in der Bank, wird Kleinkram, der erst viel später gebraucht wird, dort weggelassen und kurz vorher neu gesammelt. Das galt nur für Dinge, die der Plan selbst gesammelt hatte. 7 Coal Ore vom Anfang (6 s) blieben liegen, und der Plan kaufte elf Slots für 7'000'000 GP. Bestand, der in 30 min wieder da ist, zählt jetzt auch (Entscheid 24.12. 9:50 CET): "Alle Skills 60" 86.6 statt 99.0 h (Plan 86.5), "Alle Skills 70" 175.0 statt 189.1 h (Plan 174.4).
- Denkfehler 52 (p84r, `kit`): Fehlten spät im Plan 5'000 GP, war der schnellste Weg ein Kampf von 5 s gegen den Black Dragon. Für diese 5 s behielten fünf Teile Equipment und zwei Sorten Arrows ihren Platz in der Bank, 20 h lang, und wieder wurden elf Slots gekauft. Ein Kampf nur für GP zählt jetzt 5 min mehr (alles umziehen): "Alle Skills 60" 63.5 statt 70.7 h (Plan 63.7).
- Denkfehler 50, zweiter Teil (p84t): `recover` lief mit den Regeln der laufenden Suche, der Plan davor war aber mit denen eines neu gerechneten geflickt (`fresh_`, temp 16: Steps, die nicht mehr gehen, fallen weg, GP kommen aus Wegen ohne Tablets, jede Wahl nimmt das Beste). Mit denselben Regeln findet `attire` das Gear, das den Unterschied macht: "Herblore 99 + Cooking 99" 118.5 statt 124.6 h (Plan 118.5), "Summoning 99 + Smithing 99" 230.4 statt 237.0 h (Plan 229.3). Jetzt laufen die fünf Züge zuerst so und, wenn der Plan noch zu lang ist, noch einmal wie bisher.
- Denkfehler 53 (p84s, `estimate`): Preise von Sachen im Shop zählten auch Bedingungen mit, die schon erfüllt sind (Township 95, 95 Tasks). Das Skiller's Outfit kostete darum 1e18 s. Jetzt zählen nur offene. Als Ziel ging es schon vorher (Skiller's Hat mit Township 95: 44 h). Lohnen tut es sich kaum: die elf einzelnen Outfits geben je Skill denselben Bonus, das Outfit spart nur Bank Slots, in "Alle Skills mit Masteries 99" 17 von 6'108 h, wenn man es nach 2'000 h kauft (playx76.js). Kein eigener Zug.
- Denkfehler 54 (p84u, `without`): Geht in einem Kampf mit zwei Familiars eines aus, trug der Plan danach gar keines mehr. In "Alle Skills 99" (Schnitt bei Step 540) blieben so 51'800 Golbin Thief Tablets liegen, und 2.6 Mio Summoning XP fehlten am Schluss (20.5 h mit Bread). Jetzt bleibt das andere an. Eine Regel des Simulators: alle gespeicherten Pläne neu nachgespielt.
- `siege` (p84v): Welche Ausrüstung und welche Level einem Event noch fehlen, wird je Tabellen, Kampf, eigener Ausrüstung und Level nur einmal gerechnet, und überflüssige Teile fallen in Hälften weg statt einzeln: 9.3 statt 22.7 s beim ersten Mal, danach 0.
- Denkfehler 55 (p84w): Zwei Fehler beim Zählen der Bank, die einen Plan beim letzten Nachspielen vor dem Zeigen länger machten (677 -> 689 h). `carried` bot mit Plots noch Herbs zum Verkaufen an (p84k hatte nur `may` geändert): das Gen `anew` tat beim Spielen nichts, die Zählung nahm den Platz aber als frei. Und 23 Sourweed Herbs belegten 270 h lang einen Platz, weil ein viel späterer Brau-Step wegen Rundung 0.00005 Stück davon brauchte: gezählt wird jetzt erst ab 0.001 Stück.
- `recover` schaut auch die Käufe von Bank Slots an (`banks`, p84x).
- Denkfehler 56 (p84y, `makedo`): Ein Kampf nannte Ammunition, für die man einen Crossbow braucht (Sapphire Bolts), und der Crossbow fällt nur mit Glück. Ohne ihn galt der Kampf als unmöglich, und das Flicken nahm irgendeinen anderen mit derselben Ranged XP. Damit fiel die Slayer XP der Aufgabe weg, die er nebenbei bringt: Rest von "Alle Skills 70" 44.9 statt 36.6 h. Jetzt wird zuerst derselbe Kampf ohne das versucht, was fehlt (Waffe oder Ammunition, Verbrauchsgut, Familiars, Potion, Prayers, Spell), solange er höchstens 1.5-mal so lang braucht wie der beste andere: erster Plan 40.2 statt 44.9 h nach 2.7 s.
- Denkfehler 57 (p85a, `suffice`): Ein Step, der Tablets herstellt, endet im Plan oft bei einem XP-Wert, der weder ein Level noch das Ziel ist (so hat ihn die Suche gelassen). Fehlen bei einem laufenden Plan davor ein paar XP, zum Beispiel weil ein Mole Mark weniger da ist und das Paar Mole + Octopus nicht geht, dann musste dieser Step sie alle nachholen. Er verlangte 24'000 Raw Manta Rays, und das Flicken ersetzte ihn durch Fischen ganz ohne neue Tablets: Rest von "Summoning 99" 209.3 statt 190.6 h. Jetzt stellt er so viel her, wie die Steps dahinter bis zum nächsten Nachschub brauchen, und die XP bringt das Training dahinter: 192.4 h. In "Alle Skills 99" (Schnitt bei Step 180) 1'331.7 statt 1'343.4 h, geplant waren 1'326.9 h. Gilt nur beim Flicken eines laufenden Plans (`fresh_`).
- Denkfehler 58 (pmc191 `whole_`, p85b `pieced`): Nach einem Schnitt fehlten still Tablets, und die Steps dahinter liefen ohne sie. Zwei Ursachen. (a) Ein Step mit fester ZEIT, der etwas herstellt, endete beim Flicken einfach früher, wenn ihm ein Material fehlte. "28 Ziele + Alle Skills 99", Schnitt bei Step 320: Drei Bank Slots mehr kosteten 15 Mio GP, dafür entstanden 11'000 Red D-hide Bodies weniger, der Step "5.7 h Minotaur Tablets" lief nur 2.8 h, zwölf Kämpfe liefen ohne Minotaur, und 1.3 Mio Summoning XP mussten am Schluss mit 17 h Raw Manta Ray nachgeholt werden (+18.8 h). Der Kern kann seit langem nach dem Fehlenden fragen (`whole_`, bisher nur beim Anpassen gespeicherter Pläne); jetzt tut es auch das Flicken eines laufenden Plans: 1'087.1 statt 1'100.2 h, geplant waren 1'081.4 h. (b) Das Gegenstück zu 57: Ein Step, der bei einem XP-Wert endet, stellt WENIGER her, wenn die XP schon etwas weiter sind (Crow Tablets 9'776 statt 18'955, das Kochen dahinter bringt dann 160'000 statt 455'000 Summoning XP). Der Plan, der ans Spiel geht, nennt bei solchen Steps darum die Stückzahl statt der XP, wenn spätere Steps die Ware verbrauchen (nicht verkaufen: was vor dem Schnitt entstand, gilt danach als Bestand und wird nicht verkauft) und die XP weder ein Level noch ein Ziel sind. Er spielt gleich lang (alle Mischungen nachgespielt), 0 bis 6 Steps je Plan ändern sich. 87 Schnitte an den schlimmsten Stellen (o91.sh, cmpo.py), im Mittel länger als der Rest des Plans: vorher 2.1 %, mit `whole_` 1.9 %, mit beidem 1.75 %; "Alle Skills 99" (a1_132) bei Step 480 bis 530 +14 bis +29 h -> +7 bis +8 h, "28 Ziele + Alle Skills 99" bei Step 310 bis 390 +4 bis +19 h -> -1 bis +1 h.
- pmc190: Kurze laufende Pläne (unter 300 Steps), die mit der Essens-Reserve nicht gleich aufgehen, werden sofort ohne sie gerechnet; andere Reihenfolgen bekommen danach höchstens 8 s. Vorher probierte jeder der beiden Durchgänge sie der Reihe nach. "Alle Skills 90" mitten im Spiel: erster Plan nach 52 statt 92 s.
- pmc189: Ist der Rest eines laufenden Plans nach dem Flicken auf Kredit mehr als doppelt so lang wie vorher (plus 2 h), bringen andere Reihenfolgen derselben Steps und der zweite Durchgang ohne Essens-Reserve nichts mehr: sie entfallen (rund 40 s), und wenn bis dahin mehr als 15 s vergangen sind, wird der Plan als vorläufig (`rough`) gezeigt, bevor fertige Pläne und Neustarts probiert werden. Impending Darkness + Crafting 99, ein Viertel der Items weg: 29 statt 127 s.
- Absturz (p84m, `closing`): War der letzte Step ein Training, das auch im Kampf geht, fragte `closing` nach dem Gear eines Kampfes (`a.gear` gibt es dort nicht). In 3 von 150 weitergespielten Spielen brach die Rechnung ab. Kämpfe werden jetzt übersprungen, und in der Vorlage (pmc186) steht `whilst` in try/catch, damit ein Fehler dort nie den ersten Plan kostet.
- Zwei Suchen zugleich mit je einem eigenen gespeicherten Plan (pmc180, `given`): Die mit dem längeren glättete ihren zuerst fertig und liess den besseren der anderen eine Minute liegen ("Alle Skills 99": nach 60 s 1'565 h, jetzt nach 35 s 1'529 h).
- `firsts.json` neu gerechnet (fpipe2.sh, 15 min): die Zahlen darin zählen Steps der gespeicherten Pläne und stimmen nicht mehr, sobald sich ein Plan ändert.
- Speicher (p83z, p84c): siehe unten.
- `sow` ist nur noch die erste Arbeit im `grind`, wenn der Plan mehr als 2 % seiner Zeit Herbs holt (p84d). Sonst kostete es 15 bis 29 s ohne Gewinn.

- Mehr fertige Pläne für mehrere Ziele (`mixes` in js/firsts.json, 45 -> 79, mkr9.py): Summoning 99 und Herblore 99 allein, zusammen und mit einem dritten Skill auf 99 (cmp56, 18 Listen, je 4 Läufe zu 840 s), kkos 28 Ziele plus ein Skill auf 99 (cmp57, 16 Listen; mit Firemaking oder Fishing 99 ändert sich an den 28 Zielen kaum etwas). Gegen das, was bisher nach 100 s dastand: 2 bis 17 % kürzer. Beispiele: Summoning 99 200 h, mit Herblore 99 398 h, 28 Ziele + Mining 99 372 h, + Agility 99 476 h, + Magic 99 581 h. Alle 79 spielen genau (mixchk.sh). Die Genes stehen darin als Text und werden erst gelesen, wenn ein Plan gebraucht wird (pmc178), das spart Speicher.

### Speicher
- Nicht die Pläne füllen den Heap, sondern die Zwischenspeicher: nach 25 s "Alle Skills 99" `fights` 107 MB, `ctxs` 70 MB, `tariffs_` 46 MB, Pläne rund 80 MB (Heap-Snapshots mit snapat.js, Auswertung snapsum2.js).
- `tariffs_`: drei kleine Funktionen entstanden innerhalb von `estimate()` und hielten dessen ganzen Bereich fest (4.4 von 6 MB je Preisliste). Jetzt ausserhalb (`openings`). LEHRE: eine Funktion, die in einer grossen Funktion entsteht und gespeichert wird, hält alles fest, womit diese gearbeitet hat.
- `ctxs` 3'000, `fights` 4'000 statt 12'000 Einträge: Fehlgriffe 31 -> 36 %, kein messbarer Verlust an Tempo.
- Merker der Suche (`S.swept`, `S.lean`, ...) halten nur noch die Genes, nicht den Plan mit allen Zuständen.
- V8 lässt den Heap auf rund das Vierfache des Lebenden wachsen. Ein Block von 70 MB, der bis zum nächsten bleibt (zweimal je Sekunde, `airing` in planner.js, nur im Browser), bringt ihn dazu, früher aufzuräumen, ohne Tempoverlust. Sofort weggeworfen wirkt er nicht; 140 MB zweimal je Sekunde ist langsamer; in Node kostet externer Speicher ein Drittel der Zeit, darum dort nicht.
- Im echten Chromium gemessen (cmem.js, 60 s, grösster Heap): "Alle Skills 99" 1'414 -> 1'012 -> 642 MB, kkos 28 Ziele 791 -> 608 -> 481 MB. Zwei Suchen zugleich für "Alle Skills mit Masteries 99": die ganze Seite 1.84 GB.

- Über längere Zeit (cmem2.js, endless.js, bis 19 min Suche ohne Pause): der kleinste Heap bleibt nach rund 9 min bei 0.4 GB, die Seite mit zwei Suchen bei höchstens 1.4 bis 2.0 GB.

### Wie viele Suchen zugleich (cmp61, cmp62, je 30 Läufe, 10 Ziellisten)
Eine Suche allein gegen zwei und drei: nach 30 s 1.6 bis 3.6 % besser, nach 60 s 0 bis 1.2 %, am Ende gleich (0.1 bis 0.2 %, Streuung 0.3 bis 0.5). Zwei kosten also doppelt so viel Speicher und Prozessor ohne Gewinn. Empfehlung an den Mod: eine.

### Laufende Pläne mit Plots (Denkfehler 40 bis 58)
- Schnitte ohne Zufall (playx42.js, geflickt wie im Worker): Herblore 70, 50 Schnitte: 1.69 -> 0.43 % länger als der Rest des alten Plans; Herblore 99 + Summoning 99, 88 Schnitte: 1.31 -> 0.48 %; Herblore 99, 59 Schnitte: 0.03 %; 28 Ziele + Mining 99, 78 Schnitte: 0.30 %.
- cmp63 (js84n gegen js84j, 93 Fälle zu 100 s): von Grund auf gleich gut (nach 60 s 0.00 ± 0.4 %, am Ende +0.17 ± 0.24 %). Weitergespielte Spiele (hoplong.py): von 145 neu gerechneten Plänen wurden 8 über 1.5 % länger, alle 8 nur wegen der Regel mit den 10 freien Bank Slots; vorher 11 von 133, davon 5 ohne diesen Grund.
- cmp64 (js84r gegen js84n, 33 Fälle zu 100 s, 90 weitergespielte Spiele mit 540 neu gerechneten Plänen): von Grund auf gleich gut (nach 60 s -0.2 %, am Ende +0.3 %), ohne Zufall wird der Rest nach einem Schnitt im Mittel 0.54 bis 0.63 % kürzer, kein Absturz.
- Schnitte ohne Zufall mit p84i und p84j (playx42.js, im Mittel länger als der Rest des Plans): Herblore 99 + Summoning 99 1.28 -> 0.16 %, Herblore 70 1.84 -> 0.52 % (16 Schnitte), Herblore 99 0.03 %, 28 Ziele + Mining 99 0.29 %.
- cmp69 bis cmp71 (js85d und js85h, 126 Fälle von Grund auf, 258 weitergespielte Spiele): von Grund auf gleich gut (am Ende +0.01 ± 0.19 %), ohne Zufall wird der Rest nach einem Schnitt im Mittel 1.0 bis 1.4 % kürzer (240 Schnitte, 3 länger), mit Zufall 0.3 bis 1.0 %, kein Absturz. Alle 79 fertigen Pläne an je drei Stellen geschnitten: im Mittel -0.06 %, 8 von 219 über 1 % länger, im echten Worker noch 7 davon höchstens 0.9 %.
- cmp72 (js85n, 53 Fälle von Grund auf, 114 weitergespielte Spiele): am Ende +0.06 ± 0.32 %, ohne Zufall wird der Rest nach einem Schnitt im Mittel 1.09 % kürzer (141 Schnitte, keiner über 1 % länger), mit Zufall 0.79 % (171, 8 über 1 %, keiner über 5 %), nach anderem Tun des Spielers 5.0 % länger (144). cmp73 (js85q und pmc190, 56 Fälle von Grund auf, 114 weitergespielte Spiele): am Ende -0.57 ± 0.47 %, ohne Zufall 1.12 % kürzer (156 Schnitte, 3 über 1 % länger, keiner über 5 %), mit Zufall 0.91 % (158, 4 über 1 %), nach anderem Tun 4.5 % länger (134). Kein Absturz.
- cmp74 (js85s und pmc190, 228 weitergespielte Spiele): ohne Zufall wird der Rest nach einem Schnitt im Mittel 1.16 % kürzer (277 Schnitte, keiner über 1 % länger), mit Zufall 1.05 % (307, 7 über 1 %, keiner über 5 %), nach anderem Tun des Spielers 3.7 % länger (284). cmp75 (dieselben Spiele mit der ersten Fassung von `pieced`): 1.21 % (286, 3 über 1 %), 1.06 % (296, 7 über 1 %), nach anderem Tun 4.8 % länger (302). cmp76h (114 davon mit dieser Version, js85w und pmc191, 59 von 72 Teilen): 1.04 % (110, 1 über 1 %), 1.12 % (129, 4 über 1 %), nach anderem Tun 3.0 % länger (109). Kein Absturz.
- CUT77 (playx91.js, cmp77.q: dieselben Pläne wieder an jedem 10. Step, jetzt mit `whole_`, `pieced` und `shed` wie im Worker, 1'868 Schnitte): im Mittel 0.24 % kürzer als der Rest des Plans (CUT72: 0.09 %), 30 über 1 % länger (1.6 statt 2.8 %), 2 über 5 %. Die zwei sind Summoning 99 und Summoning 99 + Firemaking 99 am Anfang und kommen vom Test (RES=1 bei kurzen Plänen).
- CUT72 (playx77.js, alle 79 fertigen Pläne an jedem 10. Step geschnitten, 2'935 Schnitte): im Mittel 0.09 % kürzer als der Rest des Plans, 82 über 1 % länger, 10 über 5 %. Davon sind die grössten im echten Worker 0 bis 3 % länger: kurze Pläne rechnet er zuerst mit RES=1.4, der Test nahm RES=1.
- Nach der Regel mit den zwei Familiars (p84v) gingen 16 von 2'298 gespeicherten Plänen nicht mehr genau auf, darunter alle 60, 70, 80 und 99. det_check.js meldet das nicht, weil es Pläne mit anderer Modellnummer überspringt. Nach jeder Regeländerung darum auch replay34c.js laufen lassen, die durchgefallenen mit refit34d.js anpassen (nicht refit34b.js: das setzt bei fehlendem `loot` keine Grenze) und die Schrittzahlen in js/firsts.json mit mkfirsts75.py nachführen.
- Bleibt ein Rest nach einem Schnitt mit Zufall viel länger, fehlt meist ein seltenes Stück, das der Plan schon hatte (playx85.js nennt es): 1x Impending Darkness + Attack 70, 574 -> 648 h, weil noch kein Godsword gefallen war. Das ist Pech und kein Fehler im Plan.
- Das zweite solche Stück ist der Ancient Ring of Skills (8 % XP). Der Plan rechnet mit seiner erwarteten Zahl (zum Beispiel 0.29 Stück), nach dem Schnitt ist er da oder nicht. Rundet ein Test ohne Zufall auf 0 ab, wird der Rest bis 8 h länger ("Summoning 99 + Astrology 99" bei Step 70). Kein Fehler im Plan.

### Geprüft, lohnt nicht
- GP-Ziel ganz aus dem Rest-Plan nehmen (pmc184/pmc185, `alone`): cmp68, 12 Listen, je 3 Läufe: +0.03 ± 1.29 %, einzelne Listen 13 % besser oder 11 % schlechter.
- Zwei Suchen tauschen ihre Pläne von Anfang an in beide Richtungen (mates2.js, ALL=1), auch mit Zusammenführen der Änderungen beider (pmc179, `knitted`): cmp59, 14 Listen, 3 Läufe, am Ende im Mittel 0.2 % und 0.4 % länger, nach 30 s 3.5 % und 2.6 %. Ein einzelner Lauf hatte 482 -> 398 h gezeigt. LEHRE: nie nach einem Lauf entscheiden.
- p84b (jede Wahl grosser Mengen mit Lernen rechnen, `scaled`): im Mittel 1.6 % länger, erster Plan von Herblore 99 + Summoning 99 1'260 statt 622 h.
- p84z (Kämpfe ohne das Essen in der Bank merken): die Hälfte der Kämpfe in Dungeons wird nur neu gefragt, weil anderes Essen das grösste ist, sie sind aber billig, weil die Schläge schon gemerkt sind. 3 % schneller, nicht eingebaut.
- p83v (Gear der letzten Event-Runde für alle Runden), pmc172 (36 Preislisten): kein Gewinn.
- Herbs, die beim Merchant nebenbei liegen bleiben (74'000 Garum, 23'000 Mantalyme im besten Plan für Herblore 99 + Summoning 99), vor dem letzten Brauen verbrauchen (x_leave.js): höchstens 0.2 %, weil derselbe Step auch GP und Summoning-XP bringt.
- Leprechaun + Devil beim Merchant ohne Firemaking im Plan: die 16 Devil-Marks kosten 43 h Teak.
- Zustände als typed arrays: ein Drittel der Zeit ging in volle Sammlungen des Speichers.

- p85c (Denkfehler 59, `idling`: Reste, die kein Step mehr braucht, vor einem späten Kauf von Bank Slots für XP aufbrauchen): an fünf Schnitten von "Alle Skills 99" 0 bis 3 h von rund 690 h, in den fertigen Plänen 0 bis 2 h von 1'470 h. Fehlt einem laufenden Plan ein Slot, kauft er immer 11 oder mehr: das ist die Regel mit dem Polster von +10.

### Bekannt, für die nächste Version
- Denkfehler 60: `reap` setzt Herbs, die erst ein später Step verlangt, auch in frühere Lücken der Plots, rechnet sie dort aber mit der Mastery vom Ende (107 statt 36 Herbs, 4 statt 1.4 Seeds zurück) und mit Seeds, die an dieser Stelle schon gesetzt sind. So kommen Poraxx Herbs in den Plan, die es nicht geben kann: "Herblore 92 + Mining 70 + Fishing 90 + Ranged 70" mit drei Poraxx Seeds zählt 3'700 von 38'000 zu viel, 231 statt 238 h. Ein Schnitt ohne Zufall zeigt es: der Rest wird 3 % länger.

### Prüfprogramme
- logic.js, logic_pb.js, logic_runs.js und playx*.js geben jetzt `found` weiter (welche Tablets je gemacht wurden, im Spiel aus game.stats). Ohne das zählten Marks nach einem Schnitt erst wieder nach einem neuen Tablet, ein Schnitt in "Alle Skills 80" wurde dadurch 10.85 h länger. Jetzt: 159 Schnitte, keiner länger, im Mittel 0.01 %.
- `farmed` (logic*.js, fixidle.py): Plots, die der Plan an einem Schnitt nicht nutzt, standen im Test leer. Jetzt wächst dort, was am meisten XP gibt, wie im Spiel.
- `loot` in Plan-Dateien: fehlt es, gilt die Grenze des Ziels (`T.goals[g].loot`), `null` heisst ohne Grenze. replay34b.js nahm auch bei fehlendem `loot` keine Grenze und meldete darum zu Unrecht Pläne als nicht spielbar; replay34c.js hat die richtige Regel. Alle 2'298 Pläne spielen damit.
- `cut` (logic*.js): ein Schnitt mitten in einem Step mit Tablets konnte das Prüfprogramm abbrechen, jetzt nimmt es dann den Anfang des Steps.
- hoplong.py: welche neu gerechneten Pläne länger werden, und ob nur wegen der Bank Slots. hop2case.py: ein Schnitt von logic.js (SAVE1) als Fall für firstly.js.
- Schnitte: playx42.js (was `whilst` nach jedem Schnitt bringt), playx43.js (Stunden je Action, Plan gegen neu gerechneten Rest), playx44.js/playx45.js (Farming-Level nach Vorhersage und nach den Ernten), playx46.js (Seeds je Step), playx47.js (Genes von Hand verschieben), playx48.js (XP und Herbs je Action). firstly.js: jeder Plan, den der Worker für einen laufenden Plan zeigt.
- FALLE: die Schnitt-Tests vor playx58 setzten `P.tags = {}`. `repair` hält das für eine Preisliste, `close` geht aus, und `makeroom` läuft nie. Und Pläne über 300 Genes brauchen `RES=1` (Reserve beim Essen). Beides liess gesunde Schnitte bis 10 % zu lang aussehen. Richtig: playx70.js (Schnitt, geflickt, `reseed`, `recover`), ganz genau ist nur der echte Worker: playx66.js schreibt einen Schnitt als Dateien, firstly.js rechnet ihn.
- playx71.js, playx74.js: was in der Bank liegt, wo ein Platz fehlt, der Rest gegen den Plan, und welcher spätere Step es braucht (WHO=). playx73.js: was `makeroom` daraus macht. playx69.js: jede Anfrage an `placing`. playx72.js: Steps, die länger dauern, mit Raten und Zustand. playx75.js: kurze Kämpfe eines Plans. p70.sh: viele Schnitte. two.py: zwei Builds Paar für Paar, mit Standardfehler.
- playx76.js bis playx90.js: Preise nach einem Schnitt (76), viele Schnitte mit der Loot-Grenze des Plans (77, ersetzt 70), Zustand und Verkäufe an einem Step (78), jede Antwort des Flickens mit Dauer (79), womit ein Kampf nicht geht (83), geplante gegen neue Stunden Step für Step (84), welches Stück Equipment einen Kampf schneller macht (85), wohin die Zeit der Kämpfe geht (86), eine Zahl (Mark, Item, XP) entlang des Plans und des geflickten Rests (87), Steps mit einem XP-Ende, das kein Level ist (88), geplante gegen neue Stunden und XP nach einem Schnitt (89, SK= Skill, RANGE=/WAS= Steps), was die Plots für wen anbauen (90). cutstat.py fasst viele Schnitte zusammen. rw.sh rechnet Schnitte im echten Worker, pre_*.js (PRE= von firstly.js) schauen dort in einzelne Teile, cmpdump.py vergleicht die Stunden je Action.
- playx91.js: viele Schnitte wie im Worker (WHOLE=1 SHED=2 MOVES=recover; ohne SHED=2 läuft `shed` nicht, und gekaufte Slots sehen unvermeidlich aus), cutjoin.py und cutstat.py werten die Listen aus der Cloud aus. playx92.js: wo ein Bank Slot fehlt und wer ihn belegt. playx93.js: was dort liegt, ohne dass es noch jemand braucht. playx94.js: was auf Kredit fehlt, wenn die Liste eines laufenden Plans auf ihrem Stand gespielt wird. playx95.js: was die Plots für eine Sorte Herb vor und nach einem Schnitt anbauen (HERB=). topiece.js: ein Plan mit `pieced`, nachgespielt.
- mates2.js, mates4.js (mehrere Suchen wie im Mod, eine zählt nur als Last), matesum.py; cmem2.js (Speicher über längere Zeit, die Suche läuft weiter); mkr9.py, bestof.py, longsum.py (fertige Pläne auswählen).

### Streuung (spread.py, alle Vergleichsläufe des Tages, 124 Fälle)
Nach 100 s im Mittel 2.0 % hinter dem besten bekannten Plan, 16 Fälle über 5 %, fast alle mit Herblore oder Summoning 99. Bei diesen bringt im `grind` vor allem `tabs` (harness) etwas: 158 s für 44 bzw. 26 h; `sow`, `renounce`, `line`, `bide` nichts.


## 0.5.39 (Rechenkern js86A, Vorlage pmc196): Ziele nacheinander, Denkfehler 60 bis 73

### Endziele nacheinander (Wunsch kko 31.12. 19:31 CET)
Bei mehreren Zielen zählt weiter nur die ganze Dauer. Unter gleich langen Reihenfolgen gewinnt die, die ein Ziel nach dem anderen fertig macht.
- `lineage(p)` (search.js): für jeden Step, welchen Zielen er dient. Rückwärts gerechnet: ein Step dient einem Ziel, wenn ein späterer Step dieses Ziels ihn braucht (XP, Mastery, Items, Marks, Käufe, GP).
- `attained(p)`: nach wie vielen Sekunden jedes Ziel für immer erreicht ist.
- `serial(p, secs)`: verschiebt Steps und ganze Gruppen so, dass die Ziele in der Reihenfolge fertig werden, in der sie am schnellsten erreicht sind. Jede Änderung wird mit dem ganzen Plan gespielt und nur behalten, wenn er höchstens 0.5 s länger wird. Läuft vor jedem Anzeigen (0.5 s beim ersten Plan, 0.6 s dazwischen, am Schluss 3 bis 8 s je nach Länge). Mit 16 Zielen kostete jedes Anzeigen vorher 2.1 s, und die Suche war dadurch 4 s im Rückstand.
- `headed` (Vorlage): die Nachricht an den Mod trägt `plan.ends` = [[Nummer des Ziels in `aims` oder `goals`, Sekunden], ..] in der Reihenfolge, in der sie erreicht werden, und je Block `aims` (bis zu drei Ziele, das zuerst erreichte vorn), `hold` (GP, die am Anfang des Blocks da sein müssen, damit der Rest aufgeht), `why` (Nummer des späteren Blocks, für den er da ist) und `whyby` ([Art, Name], Art: xp, mxp, item, marks, own, gp).
- Vergleich im ganzen Worker gegen den ausgelieferten Kern 0.5.34 (cmp82o: 57 Listen mit 2 bis 29 Zielen, je 4 Startzahlen, 40 s, ordrun.sh und ordsum.py): Dauer 588.9 -> 586.4 h (-0.49 % ± 0.22), Rücksprünge zu einem schon begonnenen Ziel 12.8 -> 7.1 (nur Steps ab einer Minute 8.4 -> 5.6), mittlere Zeit bis zu einem Ziel 403.2 -> 393.5 h, der erste Plan nach 12.5 -> 9.8 s, immer ein Plan. Nur das Ordnen allein (cmp80, 55 Listen): Dauer +0.16 % ± 0.33, Rücksprünge 12.5 -> 8.1. kkos 28 Ziele: 311.0 h wie vorher, 33.5 -> 17.2 Rücksprünge.
- Was übrig bleibt, spart Zeit: Astrology 99 vor Summoning 99 kostet 5.6 h (der Ancient Ring of Skills kommt aus dem Summoning-Teil), die Rune Axe wird 1.8 h vor dem ersten Ziel gekauft, das sie nicht braucht.

### Kleine Steps
`lazy` (ein kleiner Step fällt weg, wenn ein späterer dasselbe tut, sonst rückt er direkt vor den Step, der ihn braucht) galt nicht für GP-Steps: "MARAUDER bis 26'839 GP" (43 s), "Iridan bis Astrology 20", "MARAUDER bis 35'435 GP" .. Jetzt schon, und `herd` geht damit vor dem Anzeigen über den ganzen Plan (vorher nur die ersten 24 h). "28 Ziele + Alle Skills 99": 1'051 -> 1'025 Steps und 409 s kürzer, "Alle Skills mit Masteries 99" 2 h kürzer. Klein heisst bis 30 min (vorher 15): die Kette Iron Ore, Bars, 590 Iron Throwing Knives, Cow bis Ranged 14 im Fall mit 16 Zielen hing an einem Step von 17 min und diente nur dem Tree Hop (Agility, Ranged 20) 200 h später. Was nicht wegfallen konnte, weil ein anderer Step es gleich dort brauchte, wird nochmals versucht, sobald der weg oder verschoben ist. Der Plan wird dabei nie mehr als 5 s länger. Fall mit 16 Zielen: 408 -> 372 Steps und 2.4 h kürzer. `herd` ist auch eine Arbeit der Suche (4 s).

### Denkfehler
- 60 `reap` (core.js): Herbs, die erst ein später Step verlangt, wurden auch in frühere Lücken der Plots gesetzt, aber mit der Mastery vom Ende gerechnet und mit Seeds, die an dieser Stelle schon gesetzt sind. Mit drei Poraxx Seeds zählte der Plan 40'242 Herbs, möglich sind 32'000, jetzt 31'893. Betroffen sind 8 der 79 gespeicherten Mischungen ("Alle Skills 70" bis 3 % zu optimistisch).
- 61 bis 65 (nach einem Schnitt mitten im Spiel): Training, das ein späterer Step ohnehin bringt, wurde vor einen Kauf gestellt (`holdoff_`), Reste kurzer Steps wurden zu ganzen, ein Kampf ohne sein Familiar galt als verloren.
- 66 `recast`: fehlten 10 % der Herbs eines langen Herblore-Steps, wurde der ganze Step durch eine schlechtere Potion ersetzt. Die 88'000 Herbs, die bis dahin auf den Plots wachsen, zählten nicht mit. Jetzt zählen sie, und geteilt wird nur, wo etwas fehlt (`halved`, `partway`).
- 67 `sated`: fehlte Food für ein Event, das der Kampf davor liefert, wurde ein neuer Kampf eingesetzt statt der vorhandene verlängert (505 statt 583 h).
- 68 `round`: nach dem ersten Sieg gegen Impending Darkness gibt es ein Shield of Magic Power. Die Suche nach dem besten Equipment nahm es, und mit der Waffe in einer Hand ging der Kampf verloren. Jetzt wird er ohne das nachgerechnet, was das Event selbst bringt.
- 69 `asprice`: was am Anfang niemand holen kann, hat keinen Preis (Water Shards aus dem Water God Dungeon). Ein Water Chest (100 Shards = 35 Ancient Runes) galt darum als unendlich teuer, und für 28 fehlende Runes wurde Runecrafting auf 85 trainiert (17 bis 27 h).
- 70 `weeded`: einem Herblore-Step gingen ein paar Sekunden vor seinem Ende die Herbs aus, und dafür wurde ein Feld einer Sorte gesetzt, die kaum etwas bringt. Es verdrängte 850 Poraxx Herbs für den nächsten Step, und die kamen dann 2 bis 3 h lang vom Merchant. Jetzt endet der Step dort, wo seine Herbs aufgebraucht sind.
- 71 `makeup` (planner.js): fehlten einem Step Herbs, zählte er den Bestand gegen alles, was die Steps danach brauchen, aber nicht, was die Plots bis dahin bringen. Folge: 3 h Master Farmer für Herbs, die schon standen (herbfarm3_3 an 10 von 10 Stellen 1.5 bis 3 h länger).
- 72 `slowed` und `what`: der letzte Step endet, wenn das ganze Ziel erreicht ist (Summoning 99). Fehlten ihm 4 bis 12 Octopus Tablets, wählte er seine Variante nach den XP des eigenen Skills und lief ohne Octopus: halb so viel Summoning-XP. Jetzt zählt, wie lange er bis zum Ziel braucht (kk1_17 an 3 Stellen 3.6 bis 4.7 h kürzer).
- 73 `coined`: fehlten Slayer Coins, wurde ein neuer Slayer-Step mit den meisten Coins je Stunde eingesetzt. Jetzt schaut er zuerst, ob ein früherer Slayer-Step andere Monster nehmen kann, die bei fast gleicher Zeit mehr Coins bringen, samt Food, Pfeilen und Bones, die dann fehlen (kk1_17 K 88: 333.6 -> 328.8 h).

### Kämpfe ohne Food gemerkt (`bout`, core.js)
Food und Bones sind für einen Kampf erst wichtig, wenn feststeht, wie viel geheilt werden muss. Gerechnet wurde er trotzdem für jede Sorte neu, Schlag für Schlag. Impending Darkness isst eine Sorte nach der andern auf: von 21'229 Kämpfen waren 7'992 nur solche Wiederholungen. Jetzt steht das Ergebnis unter einem Schlüssel ohne Food und Bones, und die Kämpfe des Events haben einen eigenen Speicher. Einen Plan nach einem Schnitt anpassen dauert 11 statt 24 s (gleiches Ergebnis), der erste Plan im Worker kommt nach 51 statt 92 s und ist mit 794 statt 813 h so lang wie der alte.

### Prüfung nach Schnitten (cmp84, 218 Listen, 3'541 Schnitte, Stand Denkfehler 72)
Im Mittel 0.64 % kürzer als geplant, 32 über 1 % (am 31.12. morgens 114), 4 über 5 % (15), immer ein Plan. Übrig: Listen mit "Alle Skills mit Masteries 99" (bis 1.7 %) und fehlende Bank Slots: ein einziger kostet mitten im Spiel 12 bis 15 h GP-Steps, weil mit dem Polster gleich 11 gekauft werden (Denkfehler 74 und 75, nächster Kern).

### Der Fall mit 16 Zielen (Vollversion, mod/test/data/goals16.json)
msgrun.js, 40 s, je 7 bis 8 Startzahlen, alt = Kern 0.5.34: von Grund auf 362.3 ± 0.8 -> 359.3 ± 0.8 h (426 -> 378 Steps), mitten im Plan 380.9 -> 379.5 ± 0.6 h (380 -> 352 Steps). Frühe kleine Steps wie "Bronze Throwing Knives, Chicken bis Ranged 4" braucht vor dem späteren Kauf niemand: sie laufen nur mit, `herd` rückt sie jetzt vor den Step, der sie braucht, oder lässt sie weg.

### Prüfprogramme
- cutg2.sh, kall.sh, ks.sh: Schnitte wie im Worker (Kredit, `whole_`), cutstat2.py vergleicht mit dem längeren von Rest und Kredit (ein längerer Kredit fällt dabei nicht auf: playx122.js zeigt, wo er länger ist als der Rest).
- playx110.js (x110.sh, immer mit T0=1): jede Reparatur nach einem Schnitt, CHO= und WHY= zeigen, warum ein Weg gewählt wurde. playx111.js: ein verlorener Kampf. playx113.js: Quellen und Preise eines Items an einer Stelle des Plans, playx115.js: was es in Packs gibt.
- ordrun.sh, ordsum.py, series0.js bis series2.js, playx106.js bis playx109.js: Rücksprünge. playx112.js, playx114.js: kleine Steps.
- msgrun.js: eine aufgenommene Nachricht des Mods an den Worker (mod/test/data/goals16.json). playx116.js: wo die Zeit eines Events hingeht. playx117.js: welches Food ein laufender Plan isst und was ihm fehlt. playx118.js bis playx121.js: Blöcke von Plan, Kredit und repariertem Plan nebeneinander, mit dem Bestand eines Items. playx123.js: welche Sorten nach einem Schnitt einen Bank Slot brauchen, die vorher keinen brauchten.
- FALLE: playx98.js rechnet mit t0 = 0, der Worker mit der Uhrzeit des Plans. Das ändert die Länge der Zeitschritte und manchmal das Ergebnis.
