# putin.py <folder> <target>: puts the plans of the folder into the target that are shorter (or of a higher model) than the ones there
import json,sys,os,shutil
A,B=sys.argv[1:3]; n=0; same=0; longer=0
for f in sorted(os.listdir(A)):
    if not f.endswith('.json'): continue
    p=B+'/'+f; a=json.load(open(A+'/'+f))
    if os.path.exists(p):
        b=json.load(open(p)); ka=(a.get('model') or 0,-a['seconds']); kb=(b.get('model') or 0,-b['seconds'])
        if ka==kb: same+=1; continue
        if ka<kb: longer+=1; continue
    shutil.copyfile(A+'/'+f,p+'.tmpk'); os.replace(p+'.tmpk',p); n+=1
print(n,'plans put in,',same,'the same,',longer,'longer than those there')
