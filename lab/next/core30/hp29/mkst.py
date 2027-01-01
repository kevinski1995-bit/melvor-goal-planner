# mkst.py <firsts> <index> <state> <out>: a stored plan of the table as a plan file on another state
import json,sys
T=json.load(open('/tmp/m17/dist_690/tables.json'))['xpt']
m=json.load(open(sys.argv[1]))['mixes'][int(sys.argv[2])]; g=json.loads(m['genes']) if isinstance(m['genes'],str) else m['genes']
f=m['for'] if not isinstance(m['for'],str) else json.loads(m['for'])
def lev(x):
    l=1
    while l<99 and T[l-1]<x-0.5: l+=1
    return l
G=[{'t':'all','level':int(q[0][4:])} if q[0].startswith('all:') else {'t':'level','skill':q[0][6:],'level':lev(q[1])} for q in f]
s=json.load(open(f'/tmp/m17/ev/{sys.argv[3]}.json')); s=s.get('state',s)
json.dump({'state':s,'goals':G,'plan':{'genes':g,'seconds':m['secs'],'loot':None}},open(sys.argv[4],'w')); print(sys.argv[2],[(x.get('skill','all')[8:] or 'all',x['level']) for x in G],round(m['secs']/3600,1))
