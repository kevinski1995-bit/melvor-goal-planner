const T=JSON.parse(require('fs').readFileSync(process.argv[2]+'tables.json'));
const nm=i=>T.items[i];
console.log(Object.keys(T).join(' '));
const I=n=>T.items.indexOf(n);
const em=I('melvorD:Emerald');
const mons=Array.isArray(T.mon)?T.mon:Object.values(T.mon);
console.log('mon is array',Array.isArray(T.mon),mons.length, Object.keys(T.mon).slice(0,3));
const l=mons.find(m=>/Leech/.test(m.name||m.id||''))||mons[0]; console.log(JSON.stringify(l).slice(0,900));
console.log(l.loot.map(z=>nm(z[0])+' '+z[1]).join(', '));
console.log('dung',JSON.stringify(T.dung[0]).slice(0,500), T.dung[0].loot.map(z=>nm(z[0])+' '+z[1]).join(', '));
const th=T.acts.filter(a=>a.kind==='thieving'||a.kind==='thief'); console.log('kinds',[...new Set(T.acts.map(a=>a.kind))].join(' '), th.length);
const a=th[3]||T.acts.find(a=>/Thieving/.test(a.key)); if(a){ const {combos,gear,...b}=a; console.log(JSON.stringify(b).slice(0,1500)) }
console.log('open',T.open.length, T.open.slice(0,60).map(z=>nm(z[0]).split(':').pop()).join(' '));
