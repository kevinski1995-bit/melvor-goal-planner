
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

### Die ersten zwei Tage aufräumen (`clearing`, p31a)

Der gespeicherte Plan "+ Masteries 99" begann im laufenden Spiel mit 15 kleinen Sammelschritten (Shrimps, Kupfer, Zinn, Bronze, 359 Wurfmesser, Kühe für 84 Fleisch). Jeder hängt am nächsten, darum fand das Verschieben einzelner Schritte (`defer`) nichts. `clearing` nimmt alle auf einmal heraus, spielt den Rest auf Kredit und repariert. Was wirklich nötig ist, kommt dort wieder, wo es gebraucht wird. Kosten in diesem Fall: 22 min auf 6'167 h. Ein weggefallener Schritt darf höchstens 0.0025 % der Plandauer kosten. Nur im laufenden Spiel (`T.step`), einmal am Anfang der langen Suche.

## Prüfstand für laufende Pläne (js/lab/tools)

- `roll.sh`: spielt einen Plan einige Stunden, plant im echten Worker neu, spielt weiter. Mit `mid16.js` und `LUCK=<Zahl>` fallen Drops und Marks zufällig statt im Mittel. Mit `mid17.js` und `PART=1` wird mitten in einem Schritt neu geplant, wie es das Spiel alle 10 min tut. Was ein Schritt ausdrücklich gesucht hat, ist danach sicher da, nur Nebenbei-Funde würfelt das Programm.
- `idle1.js`: was ein Plan herstellt und nie braucht, Block für Block mit der Zeit dafür. `cmp2.js`: derselbe Plan mit zwei Fassungen des Kerns. `diffat.js` und `diffit.js`: welche Bestände an einem Block bzw. entlang des Plans abweichen.
- Springt das Ende: `exact.js` (Rest gegen ganzen Plan, Block für Block), `agg.py` (Zeit je Aktion in zwei Plänen), `itm3.js` und `xps.js` (Stückzahl und XP entlang eines Plans), `kindsm.js` (welche Sorten am vollsten Punkt einen Platz brauchen).
