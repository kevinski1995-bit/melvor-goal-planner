import sys,re
f,pat,w,n=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
c=0
for i,l in enumerate(open(f),1):
    for m in re.finditer(pat,l):
        print(i,m.start(),'>>',l[max(0,m.start()-w):m.end()+w].rstrip()); print(); c+=1
        if c>=n: sys.exit()
