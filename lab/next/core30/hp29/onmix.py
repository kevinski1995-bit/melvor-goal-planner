# onmix.py <folder> <cmd> <dist a> <dist b>: onsum by what stored mixture a list has (none, part, full)
import sys, subprocess, re, statistics as S
M={}
for l in open('/tmp/hp29/mix3.txt'):
    w=l.split(); M[w[0]+'_'+w[1]]=(int(w[2]), int(w[3]), w[4] if len(w)>4 else '')
o=subprocess.run(['python3','/tmp/hp29/onsum.py',*sys.argv[1:5],'v'],capture_output=True,text=True).stdout
G={}
for l in o.splitlines():
    m=re.match(r'(\w+)_(\d+)_(\d+)\s+first\s+([\d.]+) end\s+([\d.]+) ->\s+([\d.]+)\s+([-+][\d.]+) %\s+starts (\d+) taken (\d+)', l)
    if not m: continue
    k=m.group(1)+'_'+m.group(2); g=M.get(k,(0,0,'?')); kind='none' if not g[1] else ('part' if g[2].startswith('part') else 'full')
    G.setdefault(kind,[]).append((float(m.group(7)), k, g, int(m.group(9))))
for k,v in G.items():
    d=[x[0] for x in v]; print(k, len(d), 'mean %+.2f'%S.mean(d), '±', '%.2f'%(S.stdev(d)/len(d)**.5 if len(d)>1 else 0), 'taken', sum(1 for x in v if x[3]), ' '.join('%s:%+.1f'%(x[1],x[0]) for x in sorted(v))[:900])
