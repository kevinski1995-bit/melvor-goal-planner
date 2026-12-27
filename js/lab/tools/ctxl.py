import sys,re
f,pat,w=sys.argv[1],sys.argv[2],int(sys.argv[3]); lines=set(int(x) for x in sys.argv[4].split(',')) if len(sys.argv)>4 else None
for n,l in enumerate(open(f,encoding='utf8'),1):
    if lines and n not in lines: continue
    last=-10**9
    for m in re.finditer(pat,l):
        if m.start()-last<w: continue
        last=m.start(); print(f"{n}@{m.start()}: …{l[max(0,m.start()-w):m.end()+w].strip()}…")
