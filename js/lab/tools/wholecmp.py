import sys,re
n=0; ch=[]; no=[]
for f in sys.argv[1:]:
    for l in open(f):
        w=l.split()
        if not w: continue
        if w[0]=='OK' and len(w)>=4:
            n+=1; a,b=float(w[2]),float(w[3])
            if abs(a-b)>0.0005*max(a,b)+0.001: ch.append((abs(a-b)/max(a,b),w[1],a,b))
        elif w[0]=='NO': no.append(' '.join(w[1:4]))
ch.sort(reverse=True); print(n,'play,',len(ch),'other time,',len(no),'do not play:',', '.join(no)[:600]); print(' '.join('%s %.3f/%.3f'%(g,a,b) for _,g,a,b in ch[:12]))
