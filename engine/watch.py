"""Live-Anzeige der Suchen (runs/status_*.json): python engine/watch.py [--once]"""
import glob, json, os, sys, time
R=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'runs')
def hms(s): s=max(0,int(s)); return f"{s//3600}:{s//60%60:02d}:{s%60:02d}"
def clock(t): return time.strftime('%H:%M',time.localtime(t))
def show(d,now):
    end=d['start']+d['limit']; live=d['state'] in ('starting','running'); lost=live and now-d['updated']>60
    t=(d['updated'] if lost or not live else now)-d['start']; lb,ub=d['LB_h'],d['UB_h']
    out=[f"{d['name']}  ({d['workers']} Prozesse, Start {clock(d['start'])})"]
    if lost: out.append(f"  Keine Rueckmeldung seit {hms(now-d['updated'])}: vermutlich abgebrochen (Laufzeit {hms(t)})")
    elif live:
        p=min(1,t/d['limit']); n=int(30*p)
        out.append(f"  [{'#'*n}{'.'*(30-n)}] {p:4.0%} der Hoechstzeit")
        out.append(f"  laeuft seit {hms(t)}   noch hoechstens {hms(end-now)}   Ende spaetestens {clock(end)} (frueher, falls vollstaendig)")
    else: out.append(f"  {({'proved':'FERTIG, Suche vollstaendig','time limit':'FERTIG, Hoechstzeit erreicht, Suche nicht vollstaendig'}).get(d['state'],'ABGEBROCHEN')} um {clock(d['updated'])} nach {hms(t)}")
    if ub: out.append(f"  bester Plan {ub:.4f} h   Untergrenze {lb:.4f} h   Luecke {(ub-lb)/ub:.1%}   geprueft {d['lps']}")
    if not d.get('proof'): out.append('  (Planungsphase: Untergrenze gilt nur fuer die vorausgewaehlten Aktionen, kein Beweis)')
    return '\n'.join(out)
def main():
    once='--once' in sys.argv
    while True:
        ds=[]
        for f in glob.glob(os.path.join(R,'status_*.json')):
            try: ds.append(json.load(open(f)))
            except (OSError,ValueError): pass
        ds.sort(key=lambda d:-d['start']); now=time.time()
        if not once: os.system('cls' if os.name=='nt' else 'clear')
        print(f"Melvor-Suchen, {time.strftime('%H:%M:%S')}\n"); print('\n\n'.join(show(d,now) for d in ds) or 'Keine Suche gefunden.',flush=True)
        if once: return
        time.sleep(2)
if __name__=='__main__':
    try: main()
    except KeyboardInterrupt: pass
