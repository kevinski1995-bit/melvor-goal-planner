# Stand der Suchläufe (21.12.2026, 22:15)

Code: Branch `native-engine`. Alle Läufe mit Toleranz 5 % (`--eps 0.05`), alle Kerne, Kampf eingerechnet
(Essen wie Auto-Eat-Mod: Essen = Schaden minus Regeneration, kein Tod).

## Großer Lauf seit 21:51 (Windows-PC, runs/kette.cmd)

Je Ziel 300 s nach dem ersten Plan, Reihenfolge:
att30 herb20 gp100k mine40 fire30 cook30 smith30 fletch30 craft20 rune30 agi30 astro30 summ20 magic30 thiev50

Ausgaben: `runs/<ziel>.out` während des Laufs, fertige Ziele in `runs/messreihe/<ziel>_0.05.out`,
Pläne als `runs/blocks_<ziel>.txt` / `.json`. Ältere Ergebnisse ohne Kampf: `runs/messreihe/alt_ohne_kampf/`.

| Ziel | Stand | Plan | Untergrenze | bewiesen |
|---|---|---|---|---|
| att30 | fertig (mit Kampf) | 3 h 11 min | 48 min | nein |
| herb20 | um 22:16 abgebrochen (Cloud übernimmt), Teilstand messreihe/herb20_0.05_abgebrochen.out | | | |
| gp100k … thiev50 | offen, Cloud übernimmt | | | |
| fish60 (ohne Kampf, früher) | fertig | 7 h 48 min | | ja, 5 % |
| wc40 (ohne Kampf, früher) | fertig | 1 h 59 min | | ja, 5 % |

Der Lauf auf dem PC wurde um 22:16 beendet, die Cloud (Branch cloud-runs) rechnet die offenen Ziele.

## Unter Linux starten (Cloud)

    python3 -m venv .venv && . .venv/bin/activate
    pip install -r requirements.txt
    python engine/fetch_data.py          # Spieldaten nach engine/gamedata/
    python engine/build_native.py        # fast.c -> libfastcore.so (über ziglang)
    sh runs/kette.sh                     # alle 15 Ziele wie oben, je 300 s
    python engine/watch.py               # Live-Ansicht (watch.cmd)

Ein einzelnes Ziel (entspricht `suche.cmd <ziel> <sekunden> <eps>`):

    OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 PYTHONUNBUFFERED=1 \
      python engine/t_psearch.py <ziel> <sekunden> $(nproc) --eps 0.05 > runs/<ziel>.out 2>&1

Pflicht-Prüfung vor jedem Hochladen: `python engine/reference.py check`, `python engine/t_end.py wc10`,
`python engine/t_dominance.py`, `python engine/t_bound.py <ziel> <seed> 1 8`.

## Offen

- Untergrenze für Kämpfe schärfen (Ausrüstung kostet Zeit), dann Kampfziele neu rechnen.
- Fehlt noch: Gebete, Kampftränke, Slayer, Dungeons, Spezialangriffe außer Frostbrand.
