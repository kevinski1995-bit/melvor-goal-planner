import sys
d={}; A,B=sys.argv[2:4]
for l in open(sys.argv[1]):
    w=l.split()
    if len(w)>4 and w[2]=='mended': d.setdefault(w[0],{})[w[1]]=(float(w[3]),float(w[5]))
    elif len(w)>2 and 'NOT' in l: print(l[:150].strip())
n=0; s=[0,0]
for g,z in sorted(d.items()):
    if len(z)==2:
        n+=1; a,b=z[A][0],z[B][0]; s[0]+=a; s[1]+=b
        if abs(a-b)>0.01*a: print(g,z[A][1],a,b)
print(n,'pairs',s)
