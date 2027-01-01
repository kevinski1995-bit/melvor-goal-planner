const T=JSON.parse(require('fs').readFileSync('/tmp/m17/dist_682/tables.json','utf8'));
for (const z of T.shop) if (z[4] && z[4].some(x=>x[0]===T.coins)) console.log(T.items[z[0]], 'gp', z[1], 'q', z[2], 'req', JSON.stringify(z[3]), 'cost', JSON.stringify(z[4]));
console.log('packs', JSON.stringify(T.packs || null).slice(0,300));
console.log('food', T.food.map(([i,h])=>T.items[i]+':'+h).join(' ').slice(0,900)); console.log('bones', T.bonepts.map(([i,h])=>T.items[i]+':'+h).join(' ').slice(0,300));
