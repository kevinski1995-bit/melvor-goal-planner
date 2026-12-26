# fixsum.py <log of trace1.js with FIXLOG>: per repair the number of fixes, seconds of play and fix, and what was lacking
import re,sys,collections
R=collections.OrderedDict()
for l in open(sys.argv[1],errors='ignore'):
    m=re.match(r'FIX (\d+)/(\d+) play (\d+) fix (\d+) ms ([\d.]+) h, block (\d+)/(\d+) \[(.*?)\] lacks (\S+) ?(\S*) ?([\d.e+-]*)',l)
    if not m: continue
    r=R.setdefault(int(m[1]),[0,0,0,collections.Counter(),collections.Counter(),0,0]); r[0]+=1; r[1]+=int(m[3]); r[2]+=int(m[4]); k=m[9]; r[3][k]+=1; r[4][k]+=int(m[4]); r[5]=float(m[5]); r[6]=int(m[7])
for n,r in sorted(R.items(),key=lambda z:-(z[1][1]+z[1][2]))[:int(sys.argv[2]) if len(sys.argv)>2 else 6]: print('repair',n,'fixes',r[0],'play',r[1],'ms fix',r[2],'ms at',r[5],'h blocks',r[6],dict(r[3].most_common(6)),dict(r[4].most_common(6)))
