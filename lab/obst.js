const R='/home/user/gpd/js/',fs=require('fs'),{Search}=require(R+'search.js'),{Conv}=require(R+'convert.js'),T=JSON.parse(fs.readFileSync(R+'tables.json')),C=new Conv(T);
const d=JSON.parse(fs.readFileSync('/home/user/gpn/runs/plans/all99m.json')),P=new Search(T,T.goals.all99m,1);let p=P.plan(d.genes.map(x=>C.from(x)));P.start_=P.root();P.repair(p,Infinity,0,60);
console.log('h',(p.T/3600).toFixed(1));
const ag=T.boosts.map((b,g)=>[b,g]).filter(z=>z[0].kind==='agility');console.log('sample',JSON.stringify(ag[0][0]).slice(0,400));
let prev=null;for(let k=0;k<p.snap.length;k++){const o=ag.filter(z=>p.snap[k][1].own[z[1]]).map(z=>z[1]);const s=o.join();if(prev!==null&&s!==prev.join()){const add=o.filter(g=>!prev.includes(g)),del=prev.filter(g=>!o.includes(g));if(p.snap[k][0]>3270*3600)console.log((p.snap[k][0]/3600).toFixed(0)+' h','+',add.map(g=>T.boosts[g].name||T.boosts[g].key||g).join(', '),'-',del.map(g=>T.boosts[g].name||T.boosts[g].key||g).join(', '))}prev=o}
