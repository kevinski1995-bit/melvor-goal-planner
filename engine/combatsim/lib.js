for(const s of game.skills.allObjects) s.setUnlock(true);
// the raid is not simulated: its player has no equipment set, and a pet that is found would compute its stats
if(game.golbinRaid) { game.golbinRaid.computeAllStats=()=>{}; if(game.golbinRaid.player) for(const k of ['computeAllStats','computePreConditionalStats']) game.golbinRaid.player[k]=()=>{}; }
var __sim=function(cfg){
  const C=game.combat;
  const lv=cfg.levels||{};
  for(const s of game.skills.allObjects){const L=lv[s.localID]??(s.localID==='Hitpoints'?10:1); s.setXP(exp.levelToXP(L)+1);}
  if(cfg.others) for(const s of game.skills.allObjects) if(!(s.localID in lv)) s.setXP(exp.levelToXP(cfg.others)+1);
  // shop upgrades (auto eat etc.)
  game.shop.upgradesPurchased.clear();
  for(const id of (cfg.purchases||[])) game.shop.upgradesPurchased.set(game.shop.purchases.getObjectByID(id),1);
  game.shop.computeProvidedStats(false);
  // reset equipment
  try{C.stop(true,true)}catch(e){} P.equipment.unequipAll(); P.unequipFoodAll?.(); P.food.slots?.forEach(s=>{s.item=game.emptyFoodItem;s.quantity=0;});
  game.bank.items.clear?.();
  const many=id=>game.items.getObjectByID(id)?.validSlots.length>1&&/Enhancement/.test(id), wear=(list,passive)=>{ for(const id of [...list.filter(i=>!many(i)),...list.filter(many)]){const it=game.items.getObjectByID(id); if(!it)throw new Error('item '+id); const q=it.validSlots[0].allowQuantity?1e7:1; game.bank.addItem(it,q,false,false,true,false); P.equipItem(it,0,many(id)?it.validSlots.find(s=>P.equipment.getItemInSlot(s.id)===game.emptyEquipmentItem)??it.validSlots[0]:it.validSlots[0],q);}
    if(passive){const it=game.items.getObjectByID(passive),sl=game.equipmentSlots.getObjectByID('melvorD:Passive'); sl.requirements=[]; game.bank.addItem(it,1,false,false,true,false); P.equipItem(it,0,sl,1); if(!P.equipment.equippedArray.some(e=>e.slot===sl&&e.item===it))throw new Error('passive '+passive);} };
  wear(cfg.equip||[],cfg.passive);
  // cfg.outs: other equipment for some monsters of a dungeon, put on before each of them (the plan has bought the change of equipment inside)
  const outs=new Map((cfg.outs||[]).map(o=>[o.mon,o])), oNew=C.createNewEnemy; let dressed=null; if(outs.size) game.bank.baseSlots=Math.max(game.bank.baseSlots,1000);      // a full bank takes nothing back, and the piece would stay on
   if(outs.size) C.createNewEnemy=function(){ const o=outs.get(this.selectedMonster.id); if(o&&o!==dressed){ dressed=o; P.checkIfCantEquip=()=>false; try{ for(const e of [...P.equipment.equippedArray]) if(!/Summon/.test(e.slot.localID)&&e.item!==game.emptyEquipmentItem) P.unequipItem(0,e.slot); wear(o.equip,o.passive); }finally{ delete P.checkIfCantEquip; } const on=new Set(P.equipment.equippedArray.map(e=>e.item.id)); for(const i of o.equip) if(!on.has(i)) throw new Error('not worn '+i); } return oNew.apply(this,arguments); };
  game.summoning.actions.forEach(r=>game.summoning.marksUnlocked.set(r,cfg.marks??61));      // familiars worn, every synergy unlocked
  (cfg.familiars||[]).forEach((id,n)=>{const it=game.items.getObjectByID(id); game.bank.addItem(it,1e7,false,false,true,false); P.equipItem(it,0,it.validSlots[n],1e7);});
  if(cfg.food){const f=game.items.getObjectByID(cfg.food); game.bank.addItem(f,1e7,false,false,true,false); P.equipFood(f,1e7);}
  for(const r of (cfg.runes||[])) game.bank.addItem(game.items.getObjectByID(r),1e8,false,false,true,false);
  game.settings.boolData.useCombinationRunes.currentValue=!!cfg.combo;
  if(cfg.spell){P.selectAttackSpell(game.attackSpells.getObjectByID(cfg.spell),false);}
  P.spellSelection.aurora=undefined; P.spellSelection.curse=undefined;
  if(cfg.style){const st=game.attackStyles.getObjectByID(cfg.style); P.setAttackStyle(st.attackType,st);}
  P.activePrayers?.clear?.();
  P.prayerPoints=1e9; P.addPrayerPoints?.(1e9);
  for(const pr of (cfg.prayers||[])) P.togglePrayer(game.prayers.getObjectByID(pr),false);
  // agility course, constellations (upgrades bought), potion
  const crs=game.agility.courses.get(game.defaultRealm); if(crs){crs.builtObstacles.clear(); crs.builtPillars.clear(); for(const id of (cfg.obstacles||[])){const o=game.agility.actions.getObjectByID(id); crs.builtObstacles.set(o.category,o);} if(cfg.pillar){const o=game.agility.pillars.getObjectByID(cfg.pillar); if(!o)throw new Error('pillar '+cfg.pillar); crs.builtPillars.set(o.category,o);} game.agility.computeProvidedStats(false);}
  game.petManager.unlocked.clear(); for(const id of (cfg.pets||[])){const o=game.pets.getObjectByID(id); if(!o)throw new Error('pet '+id); game.petManager.unlocked.add(o);} game.petManager.computeProvidedStats(false);
  for(const r of game.astrology.actions.allObjects){r.standardModifiers.forEach(x=>x.timesBought=0);r.uniqueModifiers.forEach(x=>x.timesBought=0);}
  for(const [id,t,n,q] of (cfg.astro||[])){const r=game.astrology.actions.getObjectByID(id); r[t==='s'?'standardModifiers':'uniqueModifiers'][n].timesBought=q;} game.astrology.computeProvidedStats(false);
  for(const p of game.potions.activePotions.values()) game.events.unassignMatchers(p.unassigners); game.potions.activePotions.clear(); game.potions.computeProvidedStats(false); game.potions.autoReuseActions?.clear?.();
  if(cfg.potion){const it=game.items.getObjectByID(cfg.potion); game.bank.addItem(it,1e7,false,false,true,false); game.potions.usePotion(it,false); game.potions.autoReuseActions.add(it.action); game.potions.computeProvidedStats(false);}
  if(cfg.aurora)P.toggleAurora(game.auroraSpells.getObjectByID('melvorF:'+cfg.aurora),false); if(cfg.curse)P.toggleCurse(game.curseSpells.getObjectByID('melvorF:'+cfg.curse),false);
  const tab0=game.stats.Summoning.get(SummoningStats.TabletsUsed);
  C.computeAllStats();
  P.hitpoints=P.stats.maxHitpoints;
  // counters
  let kills=0,deaths=0; const loot={};
  const oE=C.onEnemyDeath; const by={}; let tick0=0,tickN=0; C.onEnemyDeath=function(){kills++; const b=by[C.enemy.monster.id]??=[0,0]; b[0]++; b[1]+=(tickN-tick0)*TICK_INTERVAL/1000; tick0=tickN;return oE.call(C);};
  const oP=C.onPlayerDeath; C.onPlayerDeath=function(){deaths++;P.hitpoints=P.stats.maxHitpoints;};
  const oL=C.loot.add; C.loot.add=function(item,q){loot[item.id]=(loot[item.id]||0)+q;return true;};
  const mk={}; game.summoning.rollForMark=function(mark,skill,iv){if(mark.skills.includes(skill))mk[mark.id]=(mk[mark.id]||0)+Math.min(100,this.getChanceForMark(mark,skill,iv))/100;};      // summoning marks: the chances are added up, not drawn
  let dmgIn=0,healed=0; const oD=P.damage; P.damage=function(a,src,t){dmgIn+=a; if(cfg.eatmod&&a>=P.hitpoints){healed+=P.stats.maxHitpoints-P.hitpoints;P.hitpoints=P.stats.maxHitpoints;}return oD.call(P,a,src,t);}; let inEat=false,regenHP=0; const oEat=P.eatFood; P.eatFood=function(...a){inEat=true;try{return oEat.apply(P,a)}finally{inEat=false}}; const oH=P.heal; P.heal=function(a){const b=P.hitpoints;const r=oH.call(P,a);const d=P.hitpoints-b; if(inEat)healed+=d; else regenHP+=d; return r;};
  const pc0=game.stats.Herblore.get(HerbloreStats.ChargesUsed),pu0=game.stats.Herblore.get(HerbloreStats.PotionsUsed); let pp=0; const oPP=P.consumePrayerPoints; P.consumePrayerPoints=function(a,u){const b=P.prayerPoints;const r=oPP.call(P,a,u);pp+=b-P.prayerPoints;return r;}; const runes0=(cfg.runes||[]).map(r=>game.bank.getQty(game.items.getObjectByID(r))); const pot0=cfg.potion?game.bank.getQty(game.items.getObjectByID(cfg.potion)):0; const ammo0=P.equipment.getQuantityOfItem?0:0; const quiver=()=>P.equipment.equippedArray.find(e=>e.slot.id==='melvorD:Quiver')?.quantity??0; const q0=quiver(); const cons=()=>P.equipment.equippedArray.find(e=>e.slot.id==='melvorD:Consumable')?.quantity??0, u0=cons();
  const xp0={}; for(const s of game.skills.allObjects) xp0[s.localID]=s.xp;
  const gp0=game.gp.amount, sc0=game.slayerCoins.amount, food0=P.food.currentSlot.quantity;
  const m=game.monsters.getObjectByID(cfg.monster); const area=cfg.area?game.combatAreas.getObjectByID(cfg.area)??game.slayerAreas.getObjectByID(cfg.area):game.getMonsterArea(m);
  if(!cfg.dungeon){ const mist=game.dungeons.getObjectByID('melvorF:Into_the_Mist'); C.dungeonCompletion.set(mist,Math.max(1,C.getDungeonCompleteCount(mist))); game.shop.upgradesPurchased.set(game.shop.purchases.getObjectByID('melvorF:Map_To_The_Unhallowed_Wasteland'),1); }
  if(cfg.task){C.slayerTask.monster=m; C.slayerTask.category=C.slayerTask.categories.getObjectByID('melvorF:Easy'); C.slayerTask.active=true; C.slayerTask.killsLeft=1e9;} else C.slayerTask.active=false;
  const hold=cfg.tier?game.strongholds.getObjectByID(cfg.dungeon):null, dun=hold||(cfg.dungeon?game.dungeons.getObjectByID(cfg.dungeon):null), count=()=>hold?hold.timesCompleted:C.getDungeonCompleteCount(dun), go=()=>hold?C.selectStronghold(hold,cfg.tier):dun?C.selectDungeon(dun):C.selectMonster(m,area), done0=dun?count():0; if(dun)game.settings.boolData.autoRestartDungeon.currentValue=true;
  if(dun) for(const d of game.dungeons.allObjects) if(d!==dun) C.dungeonCompletion.set(d,Math.max(hold?100:1,C.getDungeonCompleteCount(d)));
  const ph=cfg.phase, oS=C.onSelection; if(ph) C.onSelection=function(){C.areaProgress=ph[0];return oS.call(C);};      // phase: only the monsters [from, to) of the dungeon, again and again
  go(); if(dun)for(let i=0;i<200&&!C.selectedMonster;i++)game.tick(); var __selOK=!!C.selectedMonster;
  const __lu=new Map(); for(const s of game.skills.allObjects){__lu.set(s,s.levelUp); s.levelUp=function(){};}
  let eAtt=0,eHit=0; const E0=C.enemy, oC=E0.clampDamageValue, oA=E0.attack; if(cfg.eatmod) E0.clampDamageValue=d=>d; E0.attack=function(...z){eAtt++; const r=oA.apply(E0,z); if(r>0)eHit++; return r;};
  const pets0=game.petManager.rollForPet; game.petManager.rollForPet=()=>{}; for(const s of game.skills.allObjects) s.rollForPets=()=>{};
  const N=cfg.ticks||360000; let err=null, fled=0; const full=P.stats.maxHitpoints;      // cfg.flee: the fight is left and starts anew once more than so many percent of the maximum hitpoints are gone
 
  try{for(let i=0;i<N;i++){tickN=i; game.tick(); if(cfg.flee&&C.fightInProgress&&P.stats.maxHitpoints<full*(1-(cfg.flee+0.5)/100)){fled++;C.stop(true,true);go();} if(ph&&(C.areaProgress>=ph[1]||C.areaProgress<ph[0]))C.stop(true,true); if(C.paused)C.resumeDungeon?.(); if(!C.isActive){go();} }}catch(e){err=e.message+' @ '+e.stack.split('\n').slice(1,7).map(s=>s.trim()).join(' < ');}
  for(const [s,f] of __lu) s.levelUp=f;
  for(let i=0;i<400&&!(C.fightInProgress&&C.isActive);i++)game.tick(); C.computeAllStats(); const mm={}; for(const k of (cfg.mods||[])){try{const v=P.modifiers[k]; if(v)mm[k]=v}catch(e){}} const st2={mods:mm,maxHit:P.stats.maxHit,minHit:P.stats.minHit,accuracy:P.stats.accuracy,interval:P.stats.attackInterval,maxHP:P.stats.maxHitpoints,hit:P.stats.hitChance,evasion:{...P.stats.evasion},res:P.stats.getResistance(game.normalDamage)};
  P.consumePrayerPoints=oPP; E0.clampDamageValue=oC; E0.attack=oA; const used={cons:(u0-cons())/(N*TICK_INTERVAL/3.6e6),tabs:(game.stats.Summoning.get(SummoningStats.TabletsUsed)-tab0)/(N*TICK_INTERVAL/3.6e6),eAtt:eAtt/(N*TICK_INTERVAL/3.6e6),eHit:eHit/(N*TICK_INTERVAL/3.6e6),charges:(game.stats.Herblore.get(HerbloreStats.ChargesUsed)-pc0)/(N*TICK_INTERVAL/3.6e6),pu:game.stats.Herblore.get(HerbloreStats.PotionsUsed)-pu0,reuse:game.potions.autoReuseActions.size,pp:pp/(N*TICK_INTERVAL/3.6e6),potions:cfg.potion?(pot0-game.bank.getQty(game.items.getObjectByID(cfg.potion)))/(N*TICK_INTERVAL/3.6e6):0,ammo:(q0-quiver())/(N*TICK_INTERVAL/3.6e6),runes:(cfg.runes||[]).map((r,i)=>(runes0[i]-game.bank.getQty(game.items.getObjectByID(r)))/(N*TICK_INTERVAL/3.6e6))};
  P.damage=oD;P.heal=oH;P.eatFood=oEat;
  if(outs.size)delete C.createNewEnemy; C.onEnemyDeath=oE;C.onSelection=oS;C.onPlayerDeath=oP;C.loot.add=oL; delete game.summoning.rollForMark;
  try{C.stop(true,true)}catch(e){}
  const h=N*TICK_INTERVAL/3.6e6, xp={};
  for(const s of game.skills.allObjects){const d=s.xp-xp0[s.localID]; if(d>0.001)xp[s.localID]=+(d/h).toFixed(1);}
  for(const k in loot) loot[k]=+(loot[k]/h).toFixed(3);
  return {by,fledPerHour:fled/h,runsPerHour:dun?(count()-done0)/h:undefined,err,hours:h,killsPerHour:+(kills/h).toFixed(2),deathsPerHour:+(deaths/h).toFixed(3),xpPerHour:xp,gpPerHour:+((game.gp.amount-gp0)/h).toFixed(1),slayerCoinsPerHour:+((game.slayerCoins.amount-sc0)/h).toFixed(1),damageInPerHour:+(dmgIn/h).toFixed(0),foodHealPerHour:+(healed/h).toFixed(0),regenPerHour:+(regenHP/h).toFixed(0),selected:__selOK,foodPerHour:+((food0-P.food.currentSlot.quantity)/h).toFixed(2),lootPerHour:loot,marksPerHour:Object.fromEntries(Object.entries(mk).map(([k,x])=>[k,x/h])),used,stats:st2};
};
