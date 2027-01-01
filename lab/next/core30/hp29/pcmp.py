# pcmp.py <cmd a> <cmd b> [n]: the lists of pair99 after 40 s with two cores (STAGES lines)
import sys,statistics as S; sys.argv,a=[sys.argv[0]],sys.argv[1:]; sys.path.insert(0,'/tmp/hp29')
from ratio import rd,L,nm
A,B=rd(a[0]),rd(a[1]); n=int(a[2]) if len(a)>2 else 8; q=[]
for i in sorted(set(A)&set(B)): q.append((100*(B[i]/A[i]-1),i,' '.join(nm(g) for g in L[i][1]) if len(L[i][1])<4 else '28 goals+',A[i],B[i]))
def m(l): return '%d mean %+.2f ± %.2f, longer by 1 %%: %d, shorter: %d'%(len(l),S.mean(l),S.stdev(l)/len(l)**.5,sum(x>1 for x in l),sum(x<-1 for x in l)) if len(l)>1 else str(l)
print('all',m([x[0] for x in q])); print('with Magic',m([x[0] for x in q if 'Magic' in x[2]])); print('without Magic',m([x[0] for x in q if 'Magic' not in x[2]]))
for s in 'Summoning Prayer Ranged Defence Attack Strength Hitpoints Slayer Smithing Thieving Firemaking Crafting'.split(): print('  ',s,m([x[0] for x in q if s in x[2] and 'Magic' not in x[2]]))
q.sort(reverse=True)
for x in q[:n]+q[-n:]: print('%+.1f %% %d %s %.1f -> %.1f'%x)
