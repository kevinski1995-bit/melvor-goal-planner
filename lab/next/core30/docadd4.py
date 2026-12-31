#!/usr/bin/env python3
"""docadd4.py: Denkfehler 33 and what belongs to it into doc_0533.md"""
f='/tmp/m17/doc_0533.md'; s=open(f).read()
a="- Prüfung: logic.js hat dafür EACH=1"; assert s.count(a)==1
new="""- Denkfehler 33, Seeds aus der Zukunft (`sprout`, `reap`, p83i bis p83k): der Plan merkte sich nur, seit wann es die ersten zwei Seeds einer Herb gab, und rechnete ab da mit allen Seeds, die beim Ernten in der Bank lagen. Neun Lemontyle Seeds zu Beginn und 180 weitere nach 151 h ergaben so 449 Ernten "seit Stunde 0". Nach den ersten Steps rechnete der Mod ab dem wirklichen Stand, und Alle Skills 90 wurde 45 bis 80 h länger.
  Jetzt führt der Zustand je Herb eine Liste [Zeit, Seeds, Zeit, Seeds, ..] (nur Stufen, die ein Fünftel mehr sind; was ein langer Step bringt, kommt nach und nach). `reap` pflanzt Plot für Plot mit den Seeds, die in dem Moment in der Hand sind; die in der Erde kommen erst mit der Ernte zurück. Gegenprobe reaptest.js (Zufallsfälle gegen eine Simulation Seed für Seed): nie mehr Ernten als möglich, 0.5 % weniger Herbs.
  Dazu weiss die Suche (p83j), dass Seeds zuerst da sein müssen: `herbmix` lässt die Plots einer Herb erst ab da wachsen, `sow` holt Seeds so früh, dass alles bis zum Brauen reif wird.
  Nach dem Beheben (100 s Suche, 2 Steps weitergespielt): Alle Skills 90 941.8 h, danach -0.3 % je Step, Alle Skills 99 1'518 h, danach +0.03 %, Herblore 99 340 h, danach -0.02 %. Teuer geworden ist nur, was vorher geschenkt war: 26'000 Fletching Potions für Mastery 90 mitten im Plan.
"""
s=s.replace(a,new+a)
a="- LEHRE: ein Plan aus einer sehr langen Suche passt in 8 bis 26 s"; assert s.count(a)==1
s=s.replace(a,"@@MX8@@"+a)
open(f,'w').write(s)
