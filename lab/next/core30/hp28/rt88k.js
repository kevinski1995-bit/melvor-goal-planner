
const fs=require('fs'),J='/tmp/m17/js88k/';const {Search}=require(J+'search.js'),{Conv}=require(J+'convert.js'),T=JSON.parse(fs.readFileSync(J+'tables.json'));
const C=new Conv(T);let bad=0,n=0,ev=0;
for(const f of ['dung_Impending_Darkness','item_Adamant_Boots','level_Attack_99','item_Glacia_Godsword','level_Slayer_99']){let d;try{d=JSON.parse(fs.readFileSync('/tmp/m17/pl77/'+f+'.json'))}catch(e){console.log('no',f);continue}
 for(const g of d.genes){const a=C.from(g),b=C.to(a),c=C.from(b);n++;if(JSON.stringify(a)!==JSON.stringify(c)){bad++;if(bad<4)console.log(JSON.stringify(g).slice(0,160),'|',JSON.stringify(b).slice(0,160))}if(JSON.stringify(b).includes('#even'))ev++}
 const h={};for(const g of d.genes){if(g[0]!=='do'||g[1]==='AGI')continue;const a=C.from(g),A=T.acts[T.tiers[g[1]][0]];if(A&&A.kind==='combat'){const k=(C.core().vars[g[2]?C.core().variantOf(g[2].replace('#even','')):0].lam)+'>'+C.core().vars[a.c].lam+' '+a.u[0];h[k]=(h[k]||0)+1}}console.log(f,JSON.stringify(h))}
console.log('genes',n,'bad',bad,'even',ev);
// names with #even
const v=C.core().vars;let m=0;for(const q of [0,1,2,3,4,5,6,7,8,9,10]){const c=C.core().vary(v[0],{lam:q});for(const u of [['xp',16,1000],['have',100,5],['have',880,5],['gp',0,5],['sec',0,50],['sec',1,50,'have',100],['sec',1,50,'xp',16]]){const g={k:'do',a:'combat:melvorD:Cow:Slash',c,u,p:0};const b=C.to(g),z=C.from(b);if(z.c!==c){m++;console.log('NAME',q,JSON.stringify(u),JSON.stringify(b),C.core().vars[z.c].lam)}}}console.log('names wrong',m)
