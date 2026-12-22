for (const __n of ['GUID', 'IAPTimer', 'agilityBreakdownMenu', 'altMagicItemMenu', 'altMagicMenu', 'altMagicSelection', 'ancientRelicsMenu', 'archaeologyMenus', 'archaeologyUI', 'astrologyMenus', 'bankItemSettingsMenu', 'bankMoveModeMenu', 'bankOptionsMenu', 'bankSellModeMenu', 'bankSideBarMenu', 'bankTabMenu', 'browseCorruptionMenu', 'cartographyMap', 'cartographyMapCreateMenu', 'cartographyMapMasteryMenu', 'combatMenus', 'combatSkillProgressTable', 'craftingArtisanMenu', 'craftingCategoryMenu', 'enemyHTMLElements', 'englishLangJson', 'eventManager', 'farmingMenus', 'firemakingMenu', 'fletchingArtisanMenu', 'fletchingCategoryMenu', 'herbloreArtisanMenu', 'herbloreCategoryMenu', 'itemUpgradeMenu', 'levelCapIncreaseModal', 'loadedLangJson', 'monsterStatsModal', 'offlineLoading', 'offlineProgressCache', 'playerHTMLElements', 'potionSelectMenu', 'runecraftingArtisanMenu', 'runecraftingCategoryMenu', 'shopMenu', 'skillMilestoneDisplay', 'skillNav', 'skillProgressDisplay', 'skillTreeMenu', 'smithingArtisanMenu', 'smithingCategoryMenu', 'spendMasteryMenu', 'statCategoryMenu', 'summoningArtisanMenu', 'summoningCategoryMenu', 'summoningMarkMenu', 'summoningSearchMenu', 'thievingMenu', 'townshipUI', 'tutorialMenus', 'woodcuttingMenu']){try{if(eval(__n)===undefined)eval(__n+'=__any()')}catch(e){}}
// runs inside game context
game.notifications=__any();
Object.defineProperty(game.tutorial,'complete',{get:()=>true});
game.currentGamemode=game.gamemodes.getObjectByID('melvorD:Standard');
var P=game.combat.player; P.hitpoints=100; P.setDefaultEquipmentSets();P.setDefaultAttackStyles();P.setDefaultSpells();
try{game.combat.initialize()}catch(e){console.log('init err',e.message,e.stack.split('\n').slice(1,4).join(' | '))}
game.telemetry=__any();
deleteScheduledPushNotification=()=>{};
