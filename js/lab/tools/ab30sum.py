import re,sys,glob,os
A,B=sys.argv[1:3]; tot=[]
def rd(f):
    try: s=open(f).read()
    except Exception: return None
    z=re.findall(r'([\d.]+) s (first|better|done) ([\d.]+)',s); m=re.search(r'first slots (\S+)',s)
    return (float(z[0][0]),float(z[0][2]),float(z[-1][2]),m.group(1) if m else '-','BAD' if 'BAD' in s else '') if z and z[-1][1]=='done' else None
for f in sorted(glob.glob(A+'/*.txt')):
    a,b=rd(f),rd(B+'/'+os.path.basename(f))
    if a and b: d=(b[2]/a[2]-1)*100; tot.append(d); print(f"{os.path.basename(f)[:-4]:14s} first {a[0]:5.1f}>{b[0]:5.1f} s {a[1]:7.1f}>{b[1]:7.1f} h | end {a[2]:7.1f}>{b[2]:7.1f} {d:+5.1f} % | {a[3]} > {b[3]} {a[4]} {b[4]}")
print('mean %+.2f %% of %d'%(sum(tot)/max(1,len(tot)),len(tot)))
