import sys,re,glob,json
n=p=0; L=[]
for f in sorted(glob.glob(sys.argv[1]+'/*.txt')):
    l=open(f).read().strip()
    if not l: continue
    n+=1
    if ' PLAYS ' in l: p+=1; continue
    m=re.search(r'^(\S+) (\d+) MISSING (\{.*?\}) stored ([\d.]+) mended (\S+)',l)
    if m:
        d=json.loads(m[3]); s=float(m[4]); e=m[5]; L.append((100*(float(e)/s-1) if e!='no' else 999,m[1],s,e,str(d.get('what')).split(':')[-1],d.get('amt') or 0,d['at']))
    else: print('??',l[:200])
print(n,'plans',p,'play')
for x in sorted(L,reverse=True): print('%+.1f %% %s stored %.1f mended %s missing %s %s at %s h'%x)
