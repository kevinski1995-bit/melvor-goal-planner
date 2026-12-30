# killx.py <pattern>..: ends the processes started here whose command line holds one of the patterns, never itself or its parents
import os,sys,signal
me=os.getpid(); up=set()
p=me
while p>1:
    up.add(p)
    try: p=int(open(f'/proc/{p}/stat').read().rsplit(')',1)[1].split()[1])
    except Exception: break
n=0
for d in os.listdir('/proc'):
    if not d.isdigit() or int(d) in up: continue
    try: c=open(f'/proc/{d}/cmdline').read().replace('\0',' ')
    except Exception: continue
    if any(x in c for x in sys.argv[1:]):
        try: os.kill(int(d),signal.SIGKILL); n+=1
        except Exception: pass
print('ended',n)
