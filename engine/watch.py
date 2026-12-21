"""Live-Anzeige der Suchen (runs/status_*.json): python engine/watch.py [--once]"""
import glob, json, os, sys, time
R=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'runs')
def hms(s): s=max(0,int(s)); return f"{s//3600}:{s//60%60:02d}:{s%60:02d}"
def dur(h):
    """game time h as '2 h 01 min', below one hour as '19 min 02 s'"""
    s=round(h*3600)
    if s<3600: return f"{s//60} min {s%60:02d} s"
    m=round(s/60); return f"{m//60} h {m%60:02d} min"
def num(n): return f"{n:,}".replace(',',"'")
def clock(t): return time.strftime('%H:%M',time.localtime(t))
def estimate(hist,eps=0):
    """total run time in s until the lower bound is within the tolerance eps of the best plan, None = no basis yet, inf = no progress.
    The bound rises ever more slowly, close to a + b*log(time); fitted to the last 60 % of the run."""
    if len(hist)<4 or hist[-1][0]<40: return None
    import math
    ub=hist[-1][2]/(1+eps); p=[(math.log(t),lb) for t,lb,_ in hist if t>=0.4*hist[-1][0]]
    if len(p)<4: return None
    mx=sum(x for x,_ in p)/len(p); my=sum(y for _,y in p)/len(p); b=sum((x-mx)*(y-my) for x,y in p)/sum((x-mx)**2 for x,_ in p)
    if b<=1e-12: return math.inf
    e=math.log(hist[-1][0])+(ub-hist[-1][1])/b
    return math.exp(e) if e<30 else math.inf
def show(d,now):
    end=d['start']+d['limit']; live=d['state'] in ('starting','running'); lost=live and now-d['updated']>60
    eps=d.get('eps',0); t=(d['updated'] if lost or not live else now)-d['start']; lb,ub=d['LB_h'],d['UB_h']
    out=[f"{d['name']}  ({d['workers']} Prozesse, Start {clock(d['start'])})"]
    if lost: out.append(f"  Keine Rueckmeldung seit {hms(now-d['updated'])}: vermutlich abgebrochen (Laufzeit {hms(t)})")
    elif live:
        p=min(1,t/d['limit']); n=int(30*p)
        out.append(f"  [{'#'*n}{'.'*(30-n)}] {p:4.0%} der Hoechstzeit")
        out.append(f"  laeuft seit {hms(t)}   noch hoechstens {hms(end-now)}   Ende spaetestens {clock(end)} (frueher, falls vollstaendig)")
    else: out.append(f"  {({'proved':f'FERTIG, hoechstens {eps:.1%} langsamer als der schnellstmoegliche' if eps else 'FERTIG, Suche vollstaendig','time limit':'FERTIG, Hoechstzeit erreicht, Suche nicht vollstaendig'}).get(d['state'],'ABGEBROCHEN')} um {clock(d['updated'])} nach {hms(t)}")
    if ub: out.append(f"  bester Plan {dur(ub)}   Untergrenze {dur(lb)}   Luecke {ub/lb-1 if lb else 1:.1%}   Ziel-Luecke {eps:.1%}   geprueft {num(d['lps'])}")
    if d.get('stages') is not None:
        got={round(x[0],4):x for x in d['stages']}; todo=[e for e in sorted({.05,.02,.01,eps},reverse=True) if e>=eps]
        for e in todo:
            x=got.get(round(e,4))
            out.append(f"  Stufe {e:.1%}: "+(f"erreicht um {clock(d['begin']+x[1])} nach {hms(x[1])}, Plan {dur(x[2])}" if x else 'laeuft' if live and not lost and e==next(t for t in todo if round(t,4) not in got) else 'offen'))
        if ub and d.get('root_h'): out.append(f"  bewiesen fuer alle bekannten Aktionen (Untergrenze vom Start): hoechstens {ub/d['root_h']-1:.1%} langsamer als der schnellstmoegliche")
        if ub and d.get('proven_h',0)>d.get('root_h',0): out.append(f"  bewiesen fuer Wechsel an den Haltepunkten der Suche: hoechstens {ub/d['proven_h']-1:.1%} langsamer")
    if live and not lost:
        e=estimate(d.get('hist',[]),eps)
        if e is None: s='noch zu frueh'
        elif e<=d['limit']: s=f"fertig ca. {clock(d['start']+e)} (nach {hms(e)}), grob hochgerechnet"
        else: s=f"wird bis {clock(end)} nicht vollstaendig"+(f", braeuchte etwa {e/3600:.0f} h" if 3600<=e<100*3600 else ', braeuchte weit ueber 100 h' if e>=100*3600 else '')
        out.append('  Schaetzung: '+s)
    if not d.get('proof'): out.append('  (Planungsphase: Untergrenze gilt nur fuer die vorausgewaehlten Aktionen, kein Beweis)')
    f=os.path.join(R,f"blocks_{d['name'].split()[0]}.txt")
    if os.path.exists(f) and os.path.getmtime(f)>=d['start']: out.append(f'  Plan als Bloecke: {f}')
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
