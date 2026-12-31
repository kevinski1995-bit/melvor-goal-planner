p='/tmp/m17/doc_0533.md'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b)
r('- Prüfung: logic.js hat dafür EACH=1 (jeder gezeigte Plan','''- Denkfehler 35, Seeds als Nebenprodukt (`seeded`, p83n, js83r): in Herblore 99 kommen 743 Ernten aus 47 Poraxx Seeds, und die bringt ein Fight mit einem ganz anderen Ende ("Fierce Devil bis Attack-XP 135'183"). Kein Step nannte die Seeds. Sobald der Spieler zwischendurch etwas anderes machte (Attack trainiert, Essen fehlt),
  fiel der Fight weg oder wurde kürzer, und mit ihm alle Ernten: 335.6 -> 966 h. `seeded` (am Anfang von `honest` und in `avow`) sucht Steps, deren Seeds mindestens die Hälfte der Dauer des Steps wert sind, ohne die der Bestand vor den späteren Herbs nicht reicht und auf die viele Ernten folgen (Ernten x Anteil > 5),
  und gibt ihnen dieses Ende: "bis 47 Poraxx Seeds". Ein `have`-Ziel nimmt einen Kill mehr als nötig; darum wird das neue Ende einmal allein gespielt und um den Überschuss gesenkt, und übernommen wird nur, womit der ganze Plan auf die Sekunde gleich weiterspielt. Derselbe Fall danach: 344.7 h sofort.
  Betroffen sind 6 der 20 fertigen Pläne mit Plots (je ein bis zwei Steps, Poraxx oder Lemontyle Seeds).
  Für den Mod: SEMI Auto Farming pflanzt diese Seeds sofort. Ein Step "bis N Seeds" muss darum die seit seinem Beginn gepflanzten mitzählen (Bank + 2 je bepflanztem Plot), sonst dauert er länger als geplant.
- Vorlage pmc151: der fertige Plan für mehrere Ziele wird auch probiert, wenn der laufende Plan gar nicht mehr passt (über 6 % + 5 min länger als vorher).@@XM0@@
- Prüfung: logic.js hat dafür EACH=1 (jeder gezeigte Plan''')
r('### Prüfprogramm\n','''### Prüfprogramm
- logic.js, zweiter Fehler, bis 31.12. 8:25 CET (`farmed`, mkfarmed.py): beim Schnitt mitten im Plan rechnete das Prüfprogramm die Ernten als geraden Anteil jeder Zeile (also auch in den ersten 3.5 h, bevor überhaupt etwas reif ist) und verlor die Herbs, die beim Start schon auf den Plots standen, samt ihren Seeds und ihrer Mastery-XP.
  Mit wenigen Seeds entscheidet genau das, ob sie sich vermehren oder ausgehen: 54 Schnitte ohne Zufall durch einen Plan für Herblore 80 + Thieving 80 wurden im Schnitt 16.4 % länger, mit den wirklichen Pflanz- und Erntezeiten 0.55 %. Jetzt merkt sich das Prüfprogramm jede einzelne Ernte (in `reap` eingehängt, nur im Test).
  LEHRE: wird ein Plan ohne Zufall nach einem Step länger, zuerst den Zustand nach dem Schnitt gegen den im Plan halten (playx22.js: was ist verschieden?), dann erst am Rechenkern suchen. Die Zahlen "länger nach einem Step" für Ziele mit Plots in fin83 bis fin85 sind darum zu schlecht.
  Was bleibt: ein seltener Fund, auf den der Plan zählt (Boots of Stealth), ist nach dem Schnitt noch nicht da, das Essen für den Dieb reicht nicht, GP fehlen, und die Reparatur verkauft dafür Herbs, die sie später wieder braucht (+8 von 89 h). Das ist Pech plus eine einzelne schnelle Reparatur; die Suche danach holt es meist wieder auf.
''')
open(p,'w').write(s)
