for(const s of game.skills.allObjects) s.setUnlock(true);
var __sim=function(cfg){
  const C=game.combat;
  const lv=cfg.levels||{};
  for(const s of game.skills.allObjects){const L=lv[s.localID]??(s.localID==='Hitpoints'?10:1); s.setXP(exp.levelToXP(L)+1);}
  // shop upgrades (auto eat etc.)
  game.shop.upgradesPurchased.clear();
  for(const id of (cfg.purchases||[])) game.shop.upgradesPurchased.set(game.shop.purchases.getObjectByID(id),1);
  game.shop.computeProvidedStats(false);
  // reset equipment
  try{C.stop(true,true)}catch(e){} P.equipment.unequipAll(); P.unequipFoodAll?.(); P.food.slots?.forEach(s=>{s.item=game.emptyFoodItem;s.quantity=0;});
  game.bank.items.clear?.();
  for(const id of (cfg.equip||[])){const it=game.items.getObjectByID(id); if(!it)throw new Error('item '+id); const q=it.validSlots[0].allowQuantity?1e7:1; game.bank.addItem(it,q,false,false,true,false); P.equipItem(it,0,it.validSlots[0],q);}
  if(cfg.food){const f=game.items.getObjectByID(cfg.food); game.bank.addItem(f,1e7,false,false,true,false); P.equipFood(f,1e7);}
  for(const r of (cfg.runes||[])) game.bank.addItem(game.items.getObjectByID(r),1e8,false,false,true,false);
  if(cfg.spell){P.selectAttackSpell(game.attackSpells.getObjectByID(cfg.spell),false);}
  if(cfg.style){const st=game.attackStyles.getObjectByID(cfg.style); P.setAttackStyle(st.attackType,st);}
  P.activePrayers?.clear?.();
  for(const pr of (cfg.prayers||[])) P.togglePrayer(game.prayers.getObjectByID(pr),false);
  C.computeAllStats();
  P.hitpoints=P.stats.maxHitpoints;
  // counters
  let kills=0,deaths=0; const loot={};
  const oE=C.onEnemyDeath; C.onEnemyDeath=function(){kills++;return oE.call(C);};
  const oP=C.onPlayerDeath; C.onPlayerDeath=function(){deaths++;P.hitpoints=P.stats.maxHitpoints;};
  const oL=C.loot.add; C.loot.add=function(item,q){loot[item.id]=(loot[item.id]||0)+q;return true;};
  let dmgIn=0,healed=0; const oD=P.damage; P.damage=function(a,src,t){dmgIn+=a;return oD.call(P,a,src,t);}; let inEat=false,regenHP=0; const oEat=P.eatFood; P.eatFood=function(...a){inEat=true;try{return oEat.apply(P,a)}finally{inEat=false}}; const oH=P.heal; P.heal=function(a){const b=P.hitpoints;const r=oH.call(P,a);const d=P.hitpoints-b; if(inEat)healed+=d; else regenHP+=d; return r;};
  const xp0={}; for(const s of game.skills.allObjects) xp0[s.localID]=s.xp;
  const gp0=game.gp.amount, sc0=game.slayerCoins.amount, food0=P.food.currentSlot.quantity;
  const m=game.monsters.getObjectByID(cfg.monster); const area=cfg.area?game.combatAreas.getObjectByID(cfg.area)??game.slayerAreas.getObjectByID(cfg.area):game.getMonsterArea(m);
  C.selectMonster(m,area); var __selOK=!!C.selectedMonster;
  const __lu=new Map(); for(const s of game.skills.allObjects){__lu.set(s,s.levelUp); s.levelUp=function(){};}
  const N=cfg.ticks||360000; let err=null;
  try{for(let i=0;i<N;i++){game.tick(); if(!C.isActive){C.selectMonster(m,area);} }}catch(e){err=e.message+' @ '+e.stack.split('\n').slice(1,7).map(s=>s.trim()).join(' < ');}
  for(const [s,f] of __lu) s.levelUp=f;
  P.damage=oD;P.heal=oH;P.eatFood=oEat;
  C.onEnemyDeath=oE;C.onPlayerDeath=oP;C.loot.add=oL;
  try{C.stop(true,true)}catch(e){}
  const h=N*TICK_INTERVAL/3.6e6, xp={};
  for(const s of game.skills.allObjects){const d=s.xp-xp0[s.localID]; if(d>0.001)xp[s.localID]=+(d/h).toFixed(1);}
  for(const k in loot) loot[k]=+(loot[k]/h).toFixed(3);
  return {err,hours:h,killsPerHour:+(kills/h).toFixed(2),deathsPerHour:+(deaths/h).toFixed(3),xpPerHour:xp,gpPerHour:+((game.gp.amount-gp0)/h).toFixed(1),slayerCoinsPerHour:+((game.slayerCoins.amount-sc0)/h).toFixed(1),damageInPerHour:+(dmgIn/h).toFixed(0),foodHealPerHour:+(healed/h).toFixed(0),regenPerHour:+(regenHP/h).toFixed(0),selected:__selOK,foodPerHour:+((food0-P.food.currentSlot.quantity)/h).toFixed(2),lootPerHour:loot,stats:{maxHit:P.stats.maxHit,accuracy:P.stats.accuracy,interval:P.stats.attackInterval,maxHP:P.stats.maxHitpoints}};
};
