"""End to end test of the search program: t_end.py [goal] [seconds]
Runs t_psearch.py with tolerance 0, so the search has to go on after the first plan (plan phase and proof phase), and checks
that it expanded states, printed a result, wrote the blocks and that these replay. Run before every push (reference.py check does)."""
import os, re, subprocess, sys, time
D=os.path.dirname(os.path.abspath(__file__))
def end_to_end(goal='wc10',seconds=30,workers=8):
    t0=time.time(); r=subprocess.run([sys.executable,os.path.join(D,'t_psearch.py'),goal,str(seconds),str(workers),'--eps','0'],capture_output=True,text=True,errors='replace'); o=r.stdout
    bad=[]
    if r.returncode or 'Traceback' in r.stderr: bad.append('program failed: '+(r.stderr.strip().splitlines() or ['?'])[-1])
    for w in ('start plan','phase plan','phase proof','STAGE 5.0%','RESULT','replay ok'):
        if w not in o: bad.append(f'"{w}" missing')
    if not sum(int(x) for x in re.findall(r"'expanded': (\d+)",o)): bad.append('no state expanded after the first plan')
    print(f"end to end {goal}: {'OK' if not bad else 'FAILED: '+'; '.join(bad)} ({time.time()-t0:.0f} s)",flush=True)
    return bad
if __name__=='__main__': sys.exit(1 if end_to_end(*sys.argv[1:2],*map(int,sys.argv[2:3])) else 0)
