---
name: Goal-Planner, Endziele nacheinander (Wunsch kko 31.12.)
description: Lesen vor Arbeit an der Reihenfolge der Steps bei mehreren Zielen
---
- WUNSCH kko 31.12. 19:31 CET: "bei mehreren zielen (End goals) von mir gesetzt, arbeitet er ja querbeet was manchmal sinnvoll ist manchmal weniger. Kannst du versuchen den algorithmus ohne zeitverlust so anzupassen dass er versucht die endgoals nacheinander zumachen. Natürlich nur insofern möglich und mit der schnellsten methode"
- LESART (Coordinator): Gesamtdauer bleibt der Massstab und darf nicht länger werden; bei praktisch gleich langen Plänen gewinnt der, der Ziele nacheinander abschliesst. Vorziehen nur, was wirklich Zeit spart. Berichten, wie viel weniger gesprungen wird.
- WER: Rechenkern "Goal-Planner-Mod bauen", Anzeige mit Zwischenzielen "Goal-Planner im Spiel anzeigen" (mod/src/aim.mjs).
- ERSTER TEIL AUSGELIEFERT mit 0.5.39 (31.12., kko gemeldet 22:05 CET): `serial` in search.js ordnet den fertigen Plan um und behält nur, was höchstens 0.5 s kostet. 58 Listen: Rücksprünge zu einem begonnenen Ziel 12.8 -> 7.1, Dauer 0.49 % kürzer.
- ZWEITER TEIL im Kern für 0.5.43 (Commit 629a0e4597): "Alle Skills" zählt als ein Ziel je Skill ([Nummer, Skill-ID]), Vorbereitungen rücken als Gruppe vor den Step, der sie braucht. Gegen 0.5.39, gleich gezählt: "Alle Skills 75" 37 -> 15 Rücksprünge, kkos 28 Ziele 17 bis 19 -> 15 bis 17 (ohne jedes Ordnen 34), auf einem anderen Spielstand 8 bis 14 -> 0. Kleine Ziele neben "Alle Skills 75" sind nach 250 statt 327 h fertig.
- WARUM NICHT MEHR: was einen Skill nebenbei oder für ein späteres Ziel trainiert, steht dort, wo es am meisten spart (Tablets, Boni, Geld). Diese Sprünge kosten Zeit, wenn man sie wegnimmt.
- FELDER IM PLAN: `plan.ends` (wann welches Ziel fertig ist), je Block `aims` (bis 3), `hold`, `why`, `whyby` (xp, mxp, item, marks, own, gp, bank).
- MESSEN: ordsum.py (Rücksprünge, mittlere Zeit bis zu einem Ziel) auf Läufe von ordrun.sh; Werkzeuge in lab/next/core30.
