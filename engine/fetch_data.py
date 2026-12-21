"""Download the Melvor Idle game data (base game) next to this file into ./gamedata/."""
import os, urllib.request
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'gamedata')
os.makedirs(D,exist_ok=True)
for f in ('melvorDemo.json','melvorFull.json'):
    p=os.path.join(D,f)
    if not os.path.exists(p):
        print('download',f); urllib.request.urlretrieve('https://melvoridle.com/assets/data/'+f,p)
print('ok',D)
