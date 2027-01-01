import glob,sys
t=sys.argv[1]; L=[]; no=0
for f in glob.glob(f'/tmp/hp29/cf/{t}_*.txt'):
    for l in open(f):
        w=l.split()
        try: x,y=float(w[3]),float(w[4])
        except Exception: no+=1; continue
        L.append(((y/x-1)*100,w[1],w[2],x,y,w[5],w[6],w[7],w[8],w[9]))
L.sort(); print(len(L),'no',no,'mean %.2f %%'%(sum(z[0] for z in L)/max(1,len(L))),'time %.1f s'%(sum(int(z[7]) for z in L)/1000/max(1,len(L))))
for s in sorted({z[2] for z in L}):
    M=[z for z in L if z[2]==s]; print(s,len(M),'mean %.2f %%'%(sum(z[0] for z in M)/len(M)),'over own length before %.1f %% after %.1f %%'%(sum(z[3]/float(z[8])-1 for z in M)/len(M)*100,sum(z[4]/float(z[8])-1 for z in M)/len(M)*100),'better by 1 %%: %d'%sum(z[0]<-1 for z in M))
for z in L[:int(sys.argv[2]) if len(sys.argv)>2 else 12]: print('%.1f %%'%z[0],*z[1:])
