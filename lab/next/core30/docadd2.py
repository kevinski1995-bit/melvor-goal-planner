import sys
p='/tmp/m17/doc_0533.md'; s=open(p).read()
if 'Denkfehler 30' in s: sys.exit('already')
h='### Potions und Familiars, die es nicht gibt, Denkfehler 29'; assert s.count(h)==1; i=s.index(h); j=s.find('\n### ',i+5)+1
s=s[:j]+'''### Laufende Pläne mit Plots, Denkfehler 30 bis 32 (p83f, p83g, Vorlage pmc148): js83g
Gefunden mit Zufallsspielen, die nach einem Step weitergehen (fin83, HOPS): Pläne mit Plots wurden nach einem erledigten Step oft 12 bis 25 % länger, einer liess sich gar nicht nachspielen.
- Denkfehler 30, gekürzte Zeit-Steps (`trimmed`): gespeichert wird ein Zeit-Step mit seiner wirklichen Dauer + 10 % (`short` in der Vorlage). Mit Plots hängt aber von der Länge ab, wie viele Herbs er am Anfang anfordert; der gespeicherte Plan erntete darum anders als der gerechnete, und jede kleine Lücke wurde mit gestohlenen Herbs gefüllt: 106.9 h wurden beim nächsten Rechnen 149.3 h, ein Plan für Alle Skills 80 418.9 -> 465.3 h. Jetzt kürzt `trimmed` nur, wo der ganze Rest gleich weiterspielt (Halbierungssuche, höchstens 0.6 s); `short` gilt nur noch ohne Plots.
- Denkfehler 31, Seeds der stehenden Herbs (`reap`, `fields`): beim Ernten kommen (Mastery / 30) Seeds je Plot zurück. Für die Herbs, die beim Rechnen schon in den Plots stehen, fehlte das. Im laufenden Spiel stehen IMMER welche dort, also hatte jeder neue Plan keine Seeds mehr davon und stahl die Herbs: Herblore 99 nach 58 Steps 378 -> 1'107 h nach der Reparatur, jetzt 369 h.
- Denkfehler 32, wenige Seeds (`reap`, `tilled`, `seedling`): mit 3 Seeds wächst nur in einem Plot etwas, nicht in sechs zugleich. Jetzt laufen so viele Plots, wie Seeds da sind; ab Mastery 60 werden es mit jeder Ernte mehr. `seedling` holt darum Seeds für alle Plots, der Preis einer Herb (`tilled`) zählt nur die Plots, die laufen können.
- Prüfung: logic.js hat dafür EACH=1 (jeder gezeigte Plan wird mit einem frischen Planer nachgespielt, nicht nur der letzte); mit EACH=<Pfad> werden die schlechten gespeichert, logic_pb.js + playb.js / playx1.js / playx4.js zeigen, wo ein Plan abweicht und was die Reparatur tut; undumpb.js holt Fälle aus DUMP-Zeilen.

'''+s[j:]
open(p,'w').write(s)
