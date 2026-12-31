import json
d=json.load(open('/tmp/m17/flags_lg46.json')); c=d['check']['cmds']; new='89e1885'
import subprocess; h=subprocess.run(['git','-C','/tmp/lab','rev-parse','HEAD'],capture_output=True,text=True).stdout.strip()
i=next(k for k,x in enumerate(c) if x[-1]=='rn16_2.q'); c[i:i]=[["js/lab/far.js","$p/$n",h,"lg47a.q"],["js/lab/far.js","$p/$n",h,"lg47b.q"]]
json.dump(d,open('/tmp/m17/flags_lg47.json','w')); print(len(c)); [print(k,x[-1],x[-2][:8]) for k,x in enumerate(c) if k>15]
