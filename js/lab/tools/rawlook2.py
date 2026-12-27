import json
D=json.load(open('/tmp/melvor_game/melvorDemo.json')); F=json.load(open('/tmp/melvor_game/melvorFull.json'))
for n,X in (('demo',D),('full',F)):
    for s in X['data']['skillData']:
        if s['skillID'] in('melvorD:Thieving','melvorD:Fishing'):
            d=s['data']; print(n,s['skillID'],list(d.keys()))
            if 'npcs' in d and d['npcs']: print(json.dumps(d['npcs'][min(5,len(d['npcs'])-1)])[:900])
            if 'areas' in d and d['areas']: print(json.dumps(d['areas'][-1])[:500])
            if 'generalRareItems' in d: print(json.dumps(d['generalRareItems'])[:400])
            if 'specialItems' in d: print(json.dumps(d['specialItems'])[:600])
    print(n,'dungeon',json.dumps(X['data']['dungeons'][0])[:700])
    if 'strongholds' in X['data']: print(json.dumps(X['data']['strongholds'][0])[:1500])
    print(n,'mods',list(X['modifications'].keys()))
