import json,subprocess
S=[('real29b','r30cases'),('real29','r29cases'),('st29','k29cases'),('full29','f29cases')]
more=json.load(open('ev/real29b_farm2.json'))['state']['farm']['more']
out=[]
for n,c in S:
    f='/tmp/m17/ev/%s_fk.json'%n
    print(subprocess.run(['node','mkfarm.js','/tmp/m17/ev/%s.json'%n,f,'6','1','64'],capture_output=True,text=True).stdout.strip()[:300])
    s=json.load(open(f)); st=s.get('state',s); st['farm']['more']=more; json.dump(s,open(f,'w'))
    g=json.load(open('ev/%s.json'%c))[0]; out.append([f]+g[1:])
json.dump(out,open('ev/farmkko.json','w')); print(len(out),[len(z) for z in out])
