# vdiff.py <playx232 output a> <b>: the steps of two plans side by side
import re,sys,difflib
def rd(f):
    L=[]
    for l in open(f):
        m=re.match(r'U (\d+) ([\d.]+) ([\d.]+) (\S+) (.*?) \|',l)
        if m: L.append((int(m[1]),float(m[2]),float(m[3]),m[4],m[5][:46]))
    return L
a=rd(sys.argv[1]); b=rd(sys.argv[2]); print(len(a),len(b)); D=float(sys.argv[3]) if len(sys.argv)>3 else 0.7
s=difflib.SequenceMatcher(None,[x[3] for x in a],[x[3] for x in b],False)
for op,i1,i2,j1,j2 in s.get_opcodes():
    if op=='equal':
        for x,y in zip(a[i1:i2],b[j1:j2]):
            if abs(x[2]-y[2])>D: print('~ %-28s %6.2f %6.2f  %+6.2f at %.0f | %s || %s'%(x[3][:28],x[2],y[2],x[2]-y[2],x[1],x[4],y[4]))
    else:
        for x in a[i1:i2]: print('S %-28s %6.2f         at %.1f | %s'%(x[3][:28],x[2],x[1],x[4]))
        for y in b[j1:j2]: print('R %-28s        %6.2f at %.1f | %s'%(y[3][:28],y[2],y[1],y[4]))
