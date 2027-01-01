# the comparison of the candidate at 40 s with the same seeds as the lists 84 and 85
import json
D='dist_685'; q=[]
def add(case,idx,seed,tag,secs=40):
    for i in idx: q.append(f"cd /tmp/m17; EVD=dist_663 EVJ=js90t bash ordrun.sh {D} {case} {i} {secs} {seed} {tag}")
pr=[133,134,136,137,138,139,140,141,142,195,197,199,200,201,203,204,206,207,208,209,210,211,212,213,214,215]
add('mix40',range(40),291,'mix685'); add('groups',range(14),421,'gr685'); add('mix60b',range(60),291,'m60_685'); add('few2',range(36),270,'new685'); add('hard7',range(7),270,'new685'); add('s99',range(16),270,'new685'); add('nf31',range(31),301,'nf685'); add('pair99',range(216),301,'pa685'); add('lateB',range(60),601,'LB685')
add('mix40',range(40),292,'mix685'); add('hard7',range(7),271,'new685'); add('few2',range(36),271,'new685')
open('/tmp/m17/cmp122.q','w').write('\n'.join(q)+'\n'); print(len(q),q[0])
