"""kdiff.py <dist a> <dist b> <plan..>: cut by cut mended and end of two cores (files of cocmp.sh)"""
import sys,re
A,B,*N=sys.argv[1:]
def rd(f):
    o={}
    try: L=open(f).read().split('\n')
    except OSError: return o
    for l in L:
        m=re.match(r'K (\d+) rest ([\d.]+) loan (\S+) mended (\S+) reseed (\S+) .*?whilst (\S+) shed (\S+)',l)
        if m: e=re.search(r'recover ([\d.]+)',l); o[int(m[1])]=[float(m[2]),float(m[3]),float(m[4]),float(e[1]) if e else float(m[7])]
    return o
for n in N:
    a,b=rd(f'/tmp/hp28/co/{n}_{A}.txt'),rd(f'/tmp/hp28/co/{n}_{B}.txt'); print(n)
    for k in sorted(a):
        if k in b and (abs(a[k][2]-b[k][2])>0.3 or abs(a[k][3]-b[k][3])>0.3): print('  K',k,'rest',a[k][0],'loan',a[k][1],b[k][1],'mended',a[k][2],'->',b[k][2],'end',a[k][3],'->',b[k][3])
