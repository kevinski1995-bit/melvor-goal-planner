"""fillchecks.py <text of the last comparison>: checks43.txt with the numbers -> checks43f.txt"""
import sys
t=open('/tmp/hp28/checks43.txt').read()
old=[l for l in t.split('\n') if l.startswith('- MITTEN IM SPIEL')][0]
new="- MITTEN IM SPIEL (Cloud, cmp95, 217 Pläne an 3'572 neuen Stellen, Stand bis 111): im Mittel 0.86 % kürzer als der alte Rest (cmp94 mit dem Stand bis 103: 0.60 %), 44 Stellen über 1 % länger, 2 über 5 %. An 5 Stellen einer einzigen Liste kein Plan: das war 112. "+sys.argv[1]
t=t.replace(old,new)
old=[l for l in t.split('\n') if l.startswith('- DURCHGESPIELT')][0]
t=t.replace(old,"- DURCHGESPIELT (Cloud, cmp95h, 112 Fälle, Stand bis 111, nach jedem Teil neu geplant): 163 Stellen ohne Zufall im Mittel 0.92 % kürzer als geplant (2 über 1 %, keine über 2.1 %), 157 mit Zufall 1.18 % kürzer.")
for a,b in {'@M0@':'348.6','@M1@':'367.5','@M0F@':'8.2','@M1F@':'4.9','@REPLAY@':"2'258 spielen wie gespeichert, 2 etwas kürzer, 38 brauchen in einem neuen Prozess einen Bank Slot früher und sind danach gleich lang."}.items(): t=t.replace(a,b)
t=t.replace("@LAST@","(Vergleich läuft)")
open('/tmp/hp28/checks43f.txt','w').write(t); print(len(t))
