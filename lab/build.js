// static program of the long grind: from the state at hour H of the plan on, with the upgrades of the end
const R='/home/user/gpd/js/',fs=require('fs'),{Search}=require(R+'search.js'),{Conv}=require(R+'convert.js'),T=JSON.parse(fs.readFileSync(R+'tables.json')),C=new Conv(T);const g='all99m',H=+process.argv[2]*3600,file=process.argv[3]||'/home/user/gpn/runs/plans/all99m.json',out=process.argv[4]||'/tmp/lp/p',d=JSON.parse(fs.readFileSync(file)),P=new Search(T,T.goals[g],1);let p=P.plan(d.genes.map(x=>C.from(x)));P.start_=P.root();P.repair(p,Infinity,0,60);
const N=p.genes.length,k0=p.snap.findIndex(z=>z[0]>=H),st0=p.snap[k0][1],E=p.snap[N][1],X99=13034431;
// ideal state: all upgrades of the end, levels of the end
const st=P.copy(E);{const h=+process.env.OBST||0;if(h){const m=p.snap[p.snap.findIndex(z=>z[0]>=h*3600)][1];T.boosts.forEach((b,g)=>{if(b.kind==='agility')st.own[g]=m.own[g]})}st.cm=undefined}for(let s=0;s<T.skills.length;s++)if(P.cap[s])st.pool[s]=0.96*P.cap[s];const cols=[],rows=new Map(),row=(n,lo)=>{if(!rows.has(n))rows.set(n,[rows.size,lo]);return rows.get(n)[0]};
const col=(name,t,ent)=>{cols.push({n:name,t,e:ent})};
const addItems=(ent,r)=>{for(let n=0;n<r.n;n++){const i=r.it[n],q=r.iq[n];if(P.mat[i]&&q<0)ent.set('gp',(ent.get('gp')||0)+q*P.mat[i]);else ent.set('i'+i,(ent.get('i'+i)||0)+q)}ent.set('gp',(ent.get('gp')||0)+r.gp)};
const mOf=new Map();for(const a of T.acts)if(a.m>=0&&a.kind!=='combat'&&a.kind!=='agility'){if(!mOf.has(a.m))mOf.set(a.m,[]);mOf.get(a.m).push(a)}
const seg=[0,0.04,0.12,0.3,1],need=new Map();
// average total mastery level of the skill while it is trained: half way between now and the end
const half=T.skills.map((_,s)=>{const l=P.mOf[s].map(m=>P.level(st0.mxp[m]));return l.length?l.reduce((a,b)=>a+b,0)/l.length:0});
const w0=Date.now();let nc=0;
for(const a of T.acts){if(a.kind==='combat'||a.kind==='agility')continue;if(!a.reqs.every(q=>P.has(E,q)||q[0]===3))continue;const s=a.skill,combos=a.combos||[{name:'',tabs:[],cons:[],use:[],reqs:[]}];
 combos.forEach((c,ci)=>{if(c.use.length||!c.reqs.every(q=>P.has(E,q)||q[0]===3))return;
  const gear=P.gearFor(st,a,a.combos?ci:0,a.m>=0?['mxp',a.m]:['xp',s]);
  const at=x=>{const sv=[];const set=(m,v)=>{sv.push([m,st.mxp[m]]);st.mxp[m]=v};if(a.m>=0&&!a.two){for(const m of P.mOf[s])if(m!==a.m)set(m,P.X(Math.max(1,Math.round((half[s]+99)/2)))+1);set(a.m,x)}const r=P.at(P.ctx(st,a,a.combos?ci:0,gear),st),o={...r,mxp:r.mxp,pool:r.pool,per:r.per&&r.per.map(z=>z.slice())};for(const [m,v] of sv.reverse())st.mxp[m]=v;return o};
  // finished action
  {const r=at(X99+1),ent=new Map();addItems(ent,r);if(a.m>=0)ent.set('p'+s,r.pool);col(`P|${a.key}|${ci}`,1,ent)}
  if(a.m>=0&&!a.two&&st0.mxp[a.m]<X99-1){const x0=st0.mxp[a.m];for(let j=0;j+1<seg.length;j++){const lo=Math.max(x0,seg[j]*X99),hi=seg[j+1]*X99;if(hi<=lo+1)continue;const ent=new Map();let t=0;const S=4;for(let y=0;y<S;y++){const x=lo+(hi-lo)*(y+.5)/S,r=at(x),dt=(hi-lo)/S/r.mxp;t+=dt;const e=new Map();addItems(e,r);for(const [k,q] of e)ent.set(k,(ent.get(k)||0)+q*dt);ent.set('p'+s,(ent.get('p'+s)||0)+r.pool*dt)}for(const [k,q] of ent)ent.set(k,q/t);ent.set(`m${a.m}.${j}`,(hi-lo)/t);need.set(`m${a.m}.${j}`,hi-lo);col(`D|${a.key}|${ci}|${j}`,1,ent)}}
  if(a.two&&a.two.some(b=>st0.mxp[b.m]<X99-1)){const ent=new Map(),r=(()=>{const sv=a.two.map(b=>[b.m,st.mxp[b.m]]);for(const b of a.two)if(st0.mxp[b.m]<X99-1)st.mxp[b.m]=0.5*X99;const r=P.at(P.ctx(st,a,ci,gear),st),o={...r,per:r.per.map(z=>z.slice()),pool:r.pool};for(const [m,v] of sv)st.mxp[m]=v;return o})();addItems(ent,r);ent.set('p'+s,r.pool);for(const [m,x] of r.per)if(st0.mxp[m]<X99-1)ent.set(`w${m}`,x);col(`W|${a.key}|${ci}`,1,ent)}
 });nc++}
// pool pays for mastery
for(const [k,q] of need){const m=+k.slice(1).split('.')[0];col('pay|'+k,0,new Map([[k,1],['p'+T.mskill[m],-1]]))}
// two trees: their mastery counts for any part
for(const [k] of need){const m=+k.slice(1).split('.')[0];if(T.mskill[m]===T.skills.indexOf('melvorD:Woodcutting'))col('w|'+k,0,new Map([[k,1],['w'+m,-1]]))}
// money from things: only what is made for it (all of it here)
const used=new Set();for(const c of cols)for(const [k,q] of c.e)if(k[0]==='i'&&q<0)used.add(+k.slice(1));
const base=cols.slice();for(const c of base){const k=c.n.split('|');if(k[0]!=='P')continue;let v=0;const e=new Map(c.e);for(const [q,x] of [...e])if(q[0]==='i'&&x>0){v+=x*P.sell[+q.slice(1)];e.delete(q)}if(v>0){e.set('gp',(e.get('gp')||0)+v);if(e.get('gp')>500)col('G|'+k[1]+'|'+k[2],1,e)}}
for(const c of cols){for(const k of [...c.e.keys()]){if(k[0]==='i'&&!used.has(+k.slice(1))){const i=+k.slice(1);if(P.enough[i]<1e12)c.e.set('gp',(c.e.get('gp')||0)+c.e.get(k)*P.sell[i]);c.e.delete(k)}}}
for(const i of used)if(P.sell[i]>0&&P.enough[i]<1e12)col('sell|'+T.items[i],0,new Map([['i'+i,-1],['gp',P.sell[i]]]));
// shop
for(const [i,[,gp,q,rq,cost]] of P.shop)if(used.has(i)&&!P.mat[i]){const e=new Map([['i'+i,q],['gp',-gp]]);for(const [j,x] of cost)if(P.mat[j])e.set('gp',e.get('gp')-x*P.mat[j]);else{e.set('i'+j,(e.get('i'+j)||0)-x)}col('shop|'+T.items[i],0,e)}
// from fights
P.estimate(E);const made=new Set();for(const c of cols)for(const [k,q] of c.e)if(k[0]==='i'&&q>0)made.add(+k.slice(1));let nf=0;for(const i of used){const l=P.sources(P.live(E),'item',i);if(!l.length)continue;let b=null;for(const z of l)if(!b||z[1]<b[1])b=z;if(b&&b[1]<1e6){col('fight|'+b[0].key+'|'+T.items[i],b[1],new Map([['i'+i,1]]));nf++}}
// other needs of the plan from there on: purchases
let gpNeed=0;for(let k=k0;k<N;k++)for(const [w,i,x] of p.logs[k]){if(w==='buy')gpNeed+=T.boosts[i].gp;else if(w==='item')gpNeed+=P.shop.get(i)[1]}
for(const [k,q] of need)row(k,q);for(let s=0;s<T.skills.length;s++)row('p'+s,-Math.max(0,st0.pool[s]));row('gp',-(st0.gp)+gpNeed);for(const c of cols)for(const k of c.e.keys())if(!rows.has(k))row(k,k[0]==='i'?-st0.items[+k.slice(1)]:0);
const I=[],J=[],V=[];cols.forEach((c,j)=>{for(const [k,q] of c.e)if(q){I.push(rows.get(k)[0]);J.push(j);V.push(q)}});
fs.writeFileSync(out+'.json',JSON.stringify({n:cols.length,m:rows.size,names:cols.map(c=>c.n),t:cols.map(c=>c.t),lo:[...rows.values()].map(z=>z[1]),rows:[...rows.keys()].map(k=>k[0]==='i'?T.items[+k.slice(1)]:k[0]==='m'?T.mids[+k.slice(1).split('.')[0]]+k.slice(k.indexOf('.')):k[0]==='p'&&k!=='gp'?'pool '+T.skills[+k.slice(1)]:k)}));
fs.writeFileSync(out+'.bin',Buffer.concat([Buffer.from(Int32Array.from(I).buffer),Buffer.from(Int32Array.from(J).buffer),Buffer.from(Float64Array.from(V).buffer)]));
const m99=T.mids.reduce((s,_,m)=>s+(st0.mxp[m]>=X99-1),0);
// what the plan needs from there on, by skill
const by={};for(let k=k0;k<N;k++){const x=p.genes[k],t=(p.snap[k+1][0]-p.snap[k][0])/3600,s=x.k!=='do'?'buy':x.a==='AGI'?'Agility':P.act(x.a).kind==='combat'?'Fight':T.skills[P.act(x.a).skill].slice(8);by[s]=(by[s]||0)+t}
console.log('columns',cols.length,'rows',rows.size,'nonzeros',V.length,'fights',nf,(Date.now()-w0),'ms; from',(p.snap[k0][0]/3600).toFixed(0),'h with',m99,'masteries at 99; the plan needs',((p.T-p.snap[k0][0])/3600).toFixed(0),'h more; purchases',(gpNeed/1e6).toFixed(0),'M GP');fs.writeFileSync(out+'.plan.json',JSON.stringify(by));
