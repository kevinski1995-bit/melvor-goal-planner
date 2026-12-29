# jtsum.py <letters>: the DUMP cases planned anew (jt.sh): expected rest, first plan, last plan, hours that early slots cost, slots bought
import json,glob,re,sys
L=sys.argv[1].split(','); K=sorted({re.sub(r'.*/jt_\w_(\d+_\d+)_1\.json',r'\1',f) for l in L for f in glob.glob(f'/tmp/m17/ev/jt_{l}_*_1.json')},key=lambda s:[int(x) for x in s.split('_')])
S={l:[0,0,0] for l in L}
for k in K:
    o=[k.rjust(6)]
    for l in L:
        try: d=json.load(open(f'/tmp/m17/ev/jt_{l}_{k}_1.json'))
        except Exception: o.append(f'{l}: -'); continue
        w=(d.get('was') or 0)/3600; st=d.get('stages') or []; f=st[0][2]/3600 if st else 0; e=d['seconds']/3600; sl=[b['slots'] for b in d['blocks'] if b.get('slots')]
        o.append(f"{l}: was {w:.2f} first {f:.2f} ({st[0][0] if st else 0} s) end {e:.2f} early {(d.get('early') or 0)/3600:.2f} h slots {len(sl)}"); S[l][0]+=w; S[l][1]+=f; S[l][2]+=e
    print(' | '.join(o))
print({l:[round(x,1) for x in v] for l,v in S.items()})
