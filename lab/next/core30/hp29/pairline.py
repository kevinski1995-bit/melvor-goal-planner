# pairline.py <i..>: what the lists 66 (no single plans) and 70 (one order) found for a pair after 40 s
import sys,re,glob
W=[int(x) for x in sys.argv[1:]]
for c in (66,70,78):
    R={}
    for f in glob.glob(f'/tmp/lg34/check-lg34-{c}-*.txt'):
        i=None
        for l in open(f,errors='ignore'):
            m=re.match(r'CMP58 pair99 (\d+) (\d+)',l)
            if m: i=int(m.group(1)); continue
            m=re.search(r'STAGES.*',l)
            if m and i in W: R[i]=l.strip()[:200]; i=None
    for i in W: print(c,i,R.get(i,'-'))
