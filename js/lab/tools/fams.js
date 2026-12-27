'use strict'
const fs=require('fs'), js=process.argv[2]; const {Conv}=require(js+'convert.js'); 
let T; try { T=require(js+'load.js') } catch(e) { }
const raw=JSON.parse(fs.readFileSync(js+'tables.json')); const sh=s=>String(s).split(':').pop()
console.log(Object.keys(raw).join(' '))
console.log(JSON.stringify(raw.marks).slice(0,1500))
if (raw.fam) console.log(JSON.stringify(raw.fam).slice(0,1500))
