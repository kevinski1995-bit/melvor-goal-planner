"""unpl2.py <folder of status files> <cmd> <out folder> [name ..]: the plans that pl2.js printed (PLAN <name> <hours> <gz>), one file each in the form the playx tools take"""
import sys,glob,gzip,base64,json,os
D,c,O=sys.argv[1:4]; want=set(sys.argv[4:]); os.makedirs(O,exist_ok=True); n=0
for f in sorted(glob.glob(f'{D}/check-*-{c}-*.txt')):
    for l in open(f,errors='replace'):
        if not l.startswith('PLAN '): continue
        p=l.split()
        if len(p)!=4 or want and p[1] not in want: continue
        try: d=json.loads(gzip.decompress(base64.b64decode(p[3])))
        except Exception as e: print('broken',f,p[1],str(e)[:60]); continue
        s=d.pop('state'); g=d.pop('goals'); q=d.pop('pools',None); d['seconds']=d.get('seconds') or d.get('T')
        z={'state':s,'goals':g,'plan':d}
        if q: z['pools']=q
        json.dump(z,open(f'{O}/{p[1]}.json','w')); n+=1
        if want: print(p[1],p[2],len(d['genes']),sorted(d)[:12])
print(n,'plans')
