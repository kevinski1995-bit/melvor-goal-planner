"""undump3.py <folder of status files> <cmd> <out folder>: the plans that cutg3.sh printed (PLANGZ lines), one file each, with the places where they go wrong"""
import sys,glob,gzip,base64,json,os
D,c,O=sys.argv[1:4]; os.makedirs(O,exist_ok=True)
for f in sorted(glob.glob(f'{D}/check-*-{c}-*.txt')):
    for l in open(f,errors='replace'):
        if l.startswith('PLANGZ '):
            try: _,n,k,b=l.split(); d=json.loads(gzip.decompress(base64.b64decode(b)))
            except Exception as e: print('broken',f,e); continue
            json.dump(d,open(f'{O}/{n}.json','w')); print(n,k,round(d['plan']['seconds']/3600,2),len(d['plan']['genes']))
