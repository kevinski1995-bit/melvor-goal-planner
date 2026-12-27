'use strict'
const fs=require('fs'), js=process.argv[2]; const T=JSON.parse(fs.readFileSync(js+'tables.json')); const sh=s=>String(s).split(':').pop().replace('Summoning_Familiar_','')
const by={}; for (const a of T.acts) { if (!a.combos||a.combat) continue; const s=sh(T.skills[a.skill]); by[s]||={}; for (const c of a.combos) if (c.tabs.length) { const k=c.tabs.map(z=>sh(T.items[z[0]])+'('+z[2]+')').join('+'); by[s][k]||=[0,JSON.stringify(c.mods||c.m||'').slice(0,200)]; by[s][k][0]++ } }
for (const s in by) console.log(s, Object.entries(by[s]).map(([k,v])=>k).join(' | '))
const a=T.acts.find(a=>a.id&&a.id.endsWith('FISHERMAN')); console.log(JSON.stringify(a.combos[7]).slice(0,600)); console.log(JSON.stringify(a.combos[19]).slice(0,600)); console.log(JSON.stringify(a.combos[0]).slice(0,300))
