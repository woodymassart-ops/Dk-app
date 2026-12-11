import {equipmentSlots} from './equipment';
import {initial,maxHealth,type Character} from './rules';

export const characterKey='ebon-runeforged-v9';

const record=(value:unknown):value is Record<string,unknown>=>typeof value==='object'&&value!==null&&!Array.isArray(value);
const finite=(value:unknown):value is number=>typeof value==='number'&&Number.isFinite(value);
const strings=(value:unknown):value is string=>typeof value==='string';
const rows=(value:unknown,test:(row:Record<string,unknown>)=>boolean)=>Array.isArray(value)&&value.every(row=>record(row)&&test(row));

export function parseCharacter(raw:string):Character {
  const data:unknown=JSON.parse(raw);
  if(!record(data)||!strings(data.name)||!finite(data.hp)||!Array.isArray(data.slots)){
    throw new Error('Format de fiche incompatible.');
  }

  const defaults=initial();
  const c={...defaults,freeRuneUsed:true,...data};
  for(const key of Object.keys(defaults) as (keyof Character)[]){
    if(typeof c[key]!==typeof defaults[key]||(typeof defaults[key]==='number'&&!finite(c[key]))){
      throw new Error('Champ invalide : '+key);
    }
  }

  const entry=(row:Record<string,unknown>)=>strings(row.name)&&strings(row.detail)&&finite(row.value)&&(row.image===undefined||typeof row.image==='string'&&row.image.startsWith('data:image/jpeg;base64,'));
  const itemSlot=(value:unknown)=>value===undefined||equipmentSlots.some(slot=>slot===value);
  const itemEffects=(value:unknown)=>value===undefined||record(value)&&
    (value.physicalArmor===undefined||typeof value.physicalArmor==='boolean')&&
    ['armor','attack','dc','baseArmor','dexLimit'].every(key=>value[key]===undefined||finite(value[key]));
  const collections=[c.effects,c.fighters,c.items,c.quests,c.relicFragments,c.relicPowers,c.npcs,c.factions,c.places,c.abilitiesCustom];
  const slots=[c.slots,c.maxSlots];
  if(
    !['Blood','Frost','Unholy'].includes(c.spec)||
    c.level<1||c.level>20||c.deathCoilSpent<0||!Number.isInteger(c.initiativeCursor)||c.initiativeCursor<0||c.tempHp<0||c.hp<0||c.maxhp<1||c.hp>maxHealth(c)||
    !record(c.abilities)||!Object.keys(defaults.abilities).every(key=>finite(c.abilities[key as keyof Character['abilities']]))||
    !record(c.death)||![c.death.successes,c.death.failures].every(value=>Number.isInteger(value)&&value>=0&&value<=3)||
    typeof c.death.dead!=='boolean'||typeof c.death.stable!=='boolean'||
    !record(c.identity)||!Object.keys(defaults.identity).every(key=>strings(c.identity[key as keyof Character['identity']]))||
    !record(c.sessionZero)||!Object.keys(defaults.sessionZero).every(key=>strings(c.sessionZero[key as keyof Character['sessionZero']]))||
    !record(c.equipment)||!Object.values(c.equipment).every(strings)||
    !slots.every(list=>Array.isArray(list)&&list.length===5&&list.every(n=>finite(n)&&n>=0))||
    !Array.isArray(c.concentrationChecks)||!c.concentrationChecks.every(dc=>Number.isInteger(dc)&&dc>=10&&dc<=30)||
    !Array.isArray(c.prepared)||!c.prepared.every(strings)||!Array.isArray(c.favoriteSpells)||!c.favoriteSpells.every(strings)||
    !collections.every(list=>rows(list,entry))||
    !rows(c.items,row=>itemSlot(row.slot)&&itemSlot(row.equippedSlot)&&itemEffects(row.effects)&&
      (row.requiresAttunement===undefined||typeof row.requiresAttunement==='boolean'))||
    !rows(c.combatLog,row=>finite(row.round)&&strings(row.text))||
    !rows(c.journal,row=>strings(row.title)&&strings(row.text)&&strings(row.date))||
    !rows(c.summons,row=>strings(row.name)&&finite(row.hp)&&finite(row.max)&&finite(row.ac))||
    !rows(c.rolls,row=>strings(row.label)&&Array.isArray(row.dice)&&row.dice.every(finite)&&finite(row.modifier)&&finite(row.total))
  ){
    throw new Error('Données de fiche invalides.');
  }
  const effect=c.vampiricBlood;
  if(effect!==null&&(!record(effect)||!Number.isInteger(effect.slot)||effect.slot<1||effect.slot>5
    ||!Number.isInteger(effect.untilRound)||effect.untilRound<=c.round||c.concentration!=='Vampiric Blood')){
    throw new Error('Effet temporaire invalide.');
  }
  return c;
}

export function readCharacter(storage:Storage):{character:Character;protectedSave:boolean} {
  try{
    const raw=storage.getItem(characterKey);
    return {character:raw===null?initial():parseCharacter(raw),protectedSave:false};
  }catch{
    return {character:initial(),protectedSave:true};
  }
}

export function restoreCharacter(storage:Storage,character:Character,source?:string){
  const previous=storage.getItem(characterKey);
  if(previous!==null){
    const timestamp=new Date().toISOString();
    let revision=0;
    while(storage.getItem(characterKey+'-backup-'+timestamp+'-'+revision)!==null)revision++;
    storage.setItem(characterKey+'-backup-'+timestamp+'-'+revision,previous);
  }
  if(source!==undefined){
    const timestamp=new Date().toISOString();
    let revision=0;
    while(storage.getItem(characterKey+'-legacy-'+timestamp+'-'+revision)!==null)revision++;
    storage.setItem(characterKey+'-legacy-'+timestamp+'-'+revision,source);
  }
  storage.setItem(characterKey,JSON.stringify(character));
}
