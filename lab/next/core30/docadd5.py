#!/usr/bin/env python3
"""docadd5.py: rest of the notes for 0.5.33"""
f='/tmp/m17/doc_0533.md'; s=open(f).read()
a="### Potion-Zug auf den gespeicherten Plänen (rn17, gild10.js): pl73\n"; i=s.index(a)+len(a); j=s.index("\n",i)
s=s[:i]+"Zuerst der Potion-Zug, dann 100 s Suche, dann `honest`. 1'159 von 2'298 Plänen geändert, zusammen 222'373 -> 221'309 h (-0.48 %). Von 1'202 Plänen über 10 h wurden 904 kürzer, 162'718 -> 161'654 h (-0.65 %), 140 davon um über 1 %, 19 um über 5 %: Damage Reduction Potion Mastery 99 324.6 -> 289.1 h, Stronghold of the Gods 20x 649.3 -> 595.4 h, Staff of Earth Mastery 99 128.2 -> 111.6 h, Dungeon Equipment Swapping 77.9 -> 67.1 h. Mit Potion laufen 456 statt 436 dieser Pläne, 10'053 statt 9'626 h. Nachgespielt mit js83h und in Stichproben mit js83k: alle spielen, 1'144 genau gleich, 15 auf 0.2 %. Werkzeuge: mkrn17.py, take4.py, gst.py."+s[j:]
a="### Geprüft, lohnt nicht\n"; assert s.count(a)==1
new="""### Ideen für später
- Weird Gloop auf den Herb-Plots (+20 % Ernte, 2 Compost + 10 Rune Essence je Stück, im Shop) und Generous Harvest Potion (Farming_Potion, Herblore 74, 10 Ernten je Potion, 10 bis 30 % Chance auf die doppelte Ernte). Mit 20 % mehr Ernte braucht Herblore 99 rund 321 statt 343 h. Beides muss der Mod tun, während SEMI Auto Farming erntet. Für kkos 28 Ziele ohne Wirkung.
- Schluss eines laufenden Plans: fehlen nach Pech ein paar Summoning-XP, hängt die Reparatur sie an den bisher letzten Step (Magic Logs mit Pig) statt an Bob the Farmer mit Leprechaun + Devil. Von Hand umgestellt 272.2 -> 254.3 h; die Suche findet das in 15 s bis auf 6 h selbst.
- Plots merken sich nur, ab wann jeder wieder frei ist, keine Lücken davor: wartet eine Herb auf Seeds, zählt die Zeit bis dahin für keine andere.

### Prüfprogramm
- logic.js, Fehler bis 31.12. 6:45 CET: nach einem Hop galt der ganze eigene Bestand als neu beschafft (`gath`), Steps für GP zählten ihn dann mit (800 Silver Bars) und der Rest sah länger aus. Der Mod führt `gath` selbst und war nie betroffen.
- fin84 (352 Zufallsspiele, 697 neue Pläne nach Hops): kein Absturz, kein Plan fehlt ausser für ein unmögliches Ziel (Raft Drifting ohne das Farming-Level). Sechs Spiele mit Mischungen aus "alle Skills 60 bis 80" eines neuen Charakters zeigten den ersten Plan erst nach 30 bis 46 s.

"""
s=s.replace(a,new+a); open(f,'w').write(s)
