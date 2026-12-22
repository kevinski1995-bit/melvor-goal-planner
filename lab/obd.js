// worth of each single obstacle: same static program, courses of different hours
const R='/home/user/gpd/js/',fs=require('fs'),T=JSON.parse(fs.readFileSync(R+'tables.json'));
const {Search}=require(R+'search.js'),{Conv}=require(R+'convert.js'),C=new Conv(T),d=JSON.parse(fs.readFileSync('/home/user/gpn/runs/plans/all99m.json')),P=new Search(T,T.goals.all99m,1);let p=P.plan(d.genes.map(x=>C.from(x)));P.start_=P.root();P.repair(p,Infinity,0,60);
const at=h=>p.snap[h?p.snap.findIndex(z=>z[0]>=h*3600):p.snap.length-1][1];
for(const h of [3500,4500,5500,6500,0]){const m=at(h);console.log('---',h||'end');for(const [b,g] of T.boosts.map((b,g)=>[b,g]))if(b.kind==='agility'&&m.own[g])console.log(b.group,b.key.slice(12),JSON.stringify(b.cm).slice(0,230))}
