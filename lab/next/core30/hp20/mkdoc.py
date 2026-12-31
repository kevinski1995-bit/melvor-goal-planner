"""mkdoc.py: fits doc_0539.md to the final core (js86A or js86B); numbers of the last lists come from the command line as key=value"""
import sys
K=dict(a.split('=',1) for a in sys.argv[1:]); J=K.get('js','js86A')
p='/tmp/m17/doc_0539.md'; s=open('/tmp/hp20/doc_0539_base.md').read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
sub('(Rechenkern js86t, Vorlage pmc195): Ziele nacheinander, Denkfehler 60 bis 69',f'(Rechenkern {J}, Vorlage pmc196): Ziele nacheinander, Denkfehler 60 bis 73')
i=s.index('- Vergleich im ganzen Worker (55 Listen'); j=s.index('- Was übrig bleibt, spart Zeit'); s=s[:i]+'''- Vergleich im ganzen Worker gegen den ausgelieferten Kern 0.5.34 (cmp82o: 57 Listen mit 2 bis 29 Zielen, je 4 Startzahlen, 40 s, ordrun.sh und ordsum.py): Dauer 588.9 -> 586.4 h (-0.49 % ± 0.22), Rücksprünge zu einem schon begonnenen Ziel 12.8 -> 7.1 (nur Steps ab einer Minute 8.4 -> 5.6), mittlere Zeit bis zu einem Ziel 403.2 -> 393.5 h, der erste Plan nach 12.5 -> 9.8 s, immer ein Plan. Nur das Ordnen allein (cmp80, 55 Listen): Dauer +0.16 % ± 0.33, Rücksprünge 12.5 -> 8.1. kkos 28 Ziele: 311.0 h wie vorher, 33.5 -> 17.2 Rücksprünge.
'''+s[j:]
sub('"28 Ziele + Alle Skills 99": 1\'051 -> 1\'025 Steps und 409 s kürzer, "Alle Skills mit Masteries 99" 2 h kürzer.','"28 Ziele + Alle Skills 99": 1\'051 -> 1\'025 Steps und 409 s kürzer, "Alle Skills mit Masteries 99" 2 h kürzer. Klein heisst bis 30 min (vorher 15): die Kette Iron Ore, Bars, 590 Iron Throwing Knives, Cow bis Ranged 14 im Fall mit 16 Zielen hing an einem Step von 17 min und diente nur dem Tree Hop (Agility, Ranged 20) 200 h später. Was nicht wegfallen konnte, weil ein anderer Step es gleich dort brauchte, wird nochmals versucht, sobald der weg oder verschoben ist. Der Plan wird dabei nie mehr als 5 s länger. Fall mit 16 Zielen: 408 -> 372 Steps und 2.4 h kürzer.'+(' `herd` ist auch eine Arbeit der Suche (4 s).' if J=='js86A' else ' `herd` als Arbeit der Suche brachte nichts (cmp86o).'))
sub('\n### Kämpfe ohne Food gemerkt','''- 70 `weeded`: einem Herblore-Step gingen ein paar Sekunden vor seinem Ende die Herbs aus, und dafür wurde ein Feld einer Sorte gesetzt, die kaum etwas bringt. Es verdrängte 850 Poraxx Herbs für den nächsten Step, und die kamen dann 2 bis 3 h lang vom Merchant. Jetzt endet der Step dort, wo seine Herbs aufgebraucht sind.
- 71 `makeup` (planner.js): fehlten einem Step Herbs, zählte er den Bestand gegen alles, was die Steps danach brauchen, aber nicht, was die Plots bis dahin bringen. Folge: 3 h Master Farmer für Herbs, die schon standen (herbfarm3_3 an 10 von 10 Stellen 1.5 bis 3 h länger).
- 72 `slowed` und `what`: der letzte Step endet, wenn das ganze Ziel erreicht ist (Summoning 99). Fehlten ihm 4 bis 12 Octopus Tablets, wählte er seine Variante nach den XP des eigenen Skills und lief ohne Octopus: halb so viel Summoning-XP. Jetzt zählt, wie lange er bis zum Ziel braucht (kk1_17 an 3 Stellen 3.6 bis 4.7 h kürzer).
- 73 `coined`: fehlten Slayer Coins, wurde ein neuer Slayer-Step mit den meisten Coins je Stunde eingesetzt. Jetzt schaut er zuerst, ob ein früherer Slayer-Step andere Monster nehmen kann, die bei fast gleicher Zeit mehr Coins bringen, samt Food, Pfeilen und Bones, die dann fehlen (kk1_17 K 88: 333.6 -> 328.8 h).

### Kämpfe ohne Food gemerkt''')
i=s.index('### Prüfung nach Schnitten'); j=s.index('### Der Fall mit 16 Zielen'); s=s[:i]+K.get('cuts','''### Prüfung nach Schnitten
CUTS
''').replace('\\n','\n')+'\n'+s[j:]
i=s.index('msgrun.js, 30 s, je 4 Startzahlen, alt'); j=s.index('Frühe kleine Steps wie'); s=s[:i]+K.get('g16','G16 ')+' '+s[j:]
sub('mit dem längeren von Rest und Kredit.','mit dem längeren von Rest und Kredit (ein längerer Kredit fällt dabei nicht auf: playx122.js zeigt, wo er länger ist als der Rest).')
sub('playx117.js: welches Food ein laufender Plan isst und was ihm fehlt.','playx117.js: welches Food ein laufender Plan isst und was ihm fehlt. playx118.js bis playx121.js: Blöcke von Plan, Kredit und repariertem Plan nebeneinander, mit dem Bestand eines Items. playx123.js: welche Sorten nach einem Schnitt einen Bank Slot brauchen, die vorher keinen brauchten.')
open(p,'w').write(s); print(len(s),'chars; CUTS' if 'CUTS' in s else 'chars')
