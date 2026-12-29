// x_slotp.js: price of the next bank slots for a number of bought ones
const js='/tmp/m17/js59q/',fs=require('fs');const {Search}=require(js+'search.js'),{Conv}=require(js+'convert.js');const T=JSON.parse(fs.readFileSync(js+'tables.json','utf8'));T.loot=T.stock=1800;const C=new Conv(T);const P=new Search(T,T.goals.wc20,1);const pr=P.slotp;
for(const n of [40,48,55,60,65,67,68,70,75,80,87,100])console.log(n,'bought: next 1',Math.round(pr[n+1]-pr[n]),'next 3',Math.round(pr[n+3]-pr[n]),'next 5',Math.round(pr[n+5]-pr[n]),'next 10',Math.round(pr[n+10]-pr[n]))
