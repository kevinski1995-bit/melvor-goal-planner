import re
p = '/tmp/m17/NOTES30.md'; s = open(p).read()
head = '# Stand 1.1.2027, 09:45 CET: nächster Kern (Arbeitsname 0.5.44) = js90b + pmc203 + pl78 + lab/firsts78i.json = dist_631, zuerst lesen\n'
assert s.startswith(head)
new = '''# Stand 1.1.2027, 10:30 CET: nächster Kern (0.5.44) = js90c + pmc203 + pl79 + lab/firsts79i.json = dist_633, zuerst lesen
- NEU SEIT 9:45 CET: p89f (127) auf js90b = js90c, pl79 (pl78 mit 84 besseren Einzelplänen aus np80), firsts79i. Alle Prüfungen hier bestanden (lint, over, playx201/202, zweiter Build gleich, drymod2 dry_mod_23, Nachricht des Mods Nr. 0 und 1). Ausliefern mit PLANSNEW=/tmp/m17/plansnew44 bash rel44.sh js90c pmc203.py firsts79i.json, sobald die Cloud-Befehle 48 bis 50 gut sind.
- 127 (p89f): Ein langer Kampf für Prayer XP wurde nie mit anderen Monstern verglichen. Die grobe Liste `top` in `rival` und `campaign` rechnete mit Variante 0 (ohne Prayers = keine Prayer XP = leere Liste), `zeal` mass solche Steps an der XP ihres Attack Styles. Neu: Liste mit den Prayers des Steps, Monster aller Nahkampf-Styles (`kindred`), die drei besten Paare nach Punkten (`hymns`). Attack 99 mit Prayer 99 300.9 h: mit denselben fünf Zügen 261.0 statt 281.6 h. Von Grund auf, 40 s: Ranged mit Prayer 99 343.0 statt 372.7 h, Hitpoints mit Prayer 332.3 statt 347.5 h.
- 128 (p89h, js90e = dist_636) VERWORFEN: dieselbe Öffnung für Hitpoints und Slayer (jeder Style gibt diese XP) bringt nichts (Hitpoints 335.5 gegen 335.4, Slayer 301.5 gegen 301.2, Prayer 207.2 gegen 207.2, Hitpoints mit Prayer 328.6 gegen 329.1 h) und kostet rund 20 % mehr Zeit je Zug. Ebenso verworfen p89g (grobe Liste mit der Variante des Steps für jeden Skill).
- PLÄNE GEGENEINANDER (pre2.js): Pläne anderer Ziele dort abgeschnitten, wo dieses Ziel erreicht ist, geflickt und behalten, wenn kürzer: 84 von 225 Zielen, zusammen 328.6 h. Nach jeder neuen Runde von Einzelplänen wiederholen.
- PAARE (Befehl 46, 500 s gegen 40 s): im Mittel 6.6 % kürzer, am meisten mit Magic (bis 32 %), Ranged mit Prayer 31 %, Attack mit Prayer 26 %. Die besten rund 30 als fertige Pläne in den Mod (0.5.45), aber erst mit dem neuen Kern nachsuchen (126 und 127 fehlten dort).
- EINZELNE SKILLS SIND SCHLECHTER ALS IHR ANTEIL IN EINEM PAAR: Magic 294.9/250.2, Hitpoints 347.7/315.0, Smithing 102.7/95.3, Prayer 207.8/193.6, Ranged 179.1/168.5, Slayer 302.6/287.2, Defence 184.8/176.8 h. Dafür rechnet Befehl 52 (polish38 mit pr99 als zweitem Anfang).
- SPEICHER VON 125 (premem2.js mit node --expose-gc): Heap vor dem ersten neuen Anfang 333 MB, danach 544 MB. Längerer Lauf in /tmp/hp29/mem633c.txt, zeigt, ob es mit jedem Anfang mehr wird.
- CLOUD (flags_p50.json, 54 Befehle 0 bis 53, Branch lab 42c389acd8): 47 Paare 500 s zweite Runde, 48 = 58 Listen mit je vier Startzahlen (new631 gegen new621 aus Befehl 41), 49 = 68 laufende Pläne 600 s im Hintergrund mit und ohne 125 (onsum.py), 50 = 221 Pläne mitten im Spiel (CUTG99), 51 = 22 Paare mit Magic und Magic 99 allein mit js90b, 52 = Einzelpläne (take36.py), 53 = bases.js über alle Pläne (join/try).
- FALLE: playx-Werkzeuge (logic_pb.js) nehmen ohne RES=1 in der Umgebung eine andere Reserve an Essen, dann "geht" ein guter langer Plan nicht.
- FALLE: die Zeiten innerhalb eines laufenden Steps (PRE-Zeilen von replay34d.js) sind geradlinig geschätzt, für Agility und Masteries oft viel zu kurz. Es zählt nur, was nachgespielt wurde.

'''
s = new + '# Stand 1.1.2027, 09:45 CET: js90b (Zwischenstand, Zahlen und Herleitung zu 121 bis 126)\n' + s[len(head):]
open(p, 'w').write(s)
b = open('/tmp/m17/bk56.sh').read(); old = 'flags_p51.json bk56.sh; do'
assert b.count(old) == 1
b = b.replace(old, 'flags_p51.json bk56.sh p89g.py p89h.py playx210.js playx211.js ev/pt8.json doc_0544.md rel44.sh; do')
open('/tmp/m17/bk56.sh', 'w').write(b)
