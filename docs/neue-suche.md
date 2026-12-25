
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
- **Erste Suchzüge direkt nach dem Aufräumen (p36f):** Bei Plänen über 100 Schritten laufen die Züge, die fast immer etwas bringen, einmal gleich nach `forgo`.

## Prüfstand für laufende Pläne (js/lab/tools)

- `roll.sh`: spielt einen Plan einige Stunden, plant im echten Worker neu, spielt weiter. Mit `mid16.js` und `LUCK=<Zahl>` fallen Drops und Marks zufällig statt im Mittel. Mit `mid17.js` und `PART=1` wird mitten in einem Schritt neu geplant, wie es das Spiel alle 10 min tut. Was ein Schritt ausdrücklich gesucht hat, ist danach sicher da, nur Nebenbei-Funde würfelt das Programm.
- `idle1.js`: was ein Plan herstellt und nie braucht, Block für Block mit der Zeit dafür. `cmp2.js`: derselbe Plan mit zwei Fassungen des Kerns. `diffat.js` und `diffit.js`: welche Bestände an einem Block bzw. entlang des Plans abweichen.
- Springt das Ende: `exact.js` (Rest gegen ganzen Plan, Block für Block), `agg.py` (Zeit je Aktion in zwei Plänen), `itm3.js` und `xps.js` (Stückzahl und XP entlang eines Plans), `kindsm.js` (welche Sorten am vollsten Punkt einen Platz brauchen).
