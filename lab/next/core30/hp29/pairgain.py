# pairgain.py <folder> <cmd> [limit]: pairs whose own best plan is clearly shorter than the two single plans one behind the other (both orders, mended, half a second of polishing)
import sys,importlib.util
A=sys.argv[1:]; sp=importlib.util.spec_from_file_location('op','/tmp/hp29/ordpairs.py'); m=importlib.util.module_from_spec(sp); sys.argv=['x',A[0],A[1]]; sp.loader.exec_module(m); L=float(A[2]) if len(A)>2 else 0.95
l=sorted((w/min(min(v[0]),min(v[1])),a,b,w,min(min(v[0]),min(v[1]))) for (a,b),(s,w,v) in m.R.items())
n=sum(x[0]<L for x in l); print(len(l),'pairs,',n,'with an own plan under',L,'of the joined ones;', sum(x[0]>1 for x in l),'joined better than the own best')
print(' | '.join(f'{a}+{b} {w:.0f}/{j:.0f}={r:.2f}' for r,a,b,w,j in l[:40]))
print('... | '+' | '.join(f'{a}+{b} {w:.0f}/{j:.0f}={r:.2f}' for r,a,b,w,j in l[-12:]))
