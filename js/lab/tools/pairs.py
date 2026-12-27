import re,sys
"""pairs.py <list of recheck LIST=1>: the same action in two steps with nothing in between"""
last=None; n=0; m=0
for l in open(sys.argv[1],errors='replace'):
    z=re.match(r'(\d+) ([\d.]+) ([\d.]+)m (\S+) (\{.*?\}) ?(.*)',l)
    if not z:
        if re.match(r'\d+ [\d.]+ [\d.]+m BUY',l): last=None; m+=1
        elif not re.match(r'\d+ ',l): last=None
        continue
    k=(z[4],z[6].replace(' easy','').strip())
    if last and last[0][0]==k[0]: n+=1; print(last[1].strip()[:110],' || ',l.strip()[:120])
    last=(k,l)
print(n)
