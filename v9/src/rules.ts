export type Spec='Blood'|'Frost'|'Unholy';
export type Ability='FOR'|'DEX'|'CON'|'INT'|'SAG'|'CHA';
import type {Entry} from './Collections';
import type {EquipmentEffects,EquipmentSlot} from './equipment';
export type Item=Entry&{rarity?:string;attuned?:boolean;bonus?:string;slot?:EquipmentSlot;equippedSlot?:EquipmentSlot;effects?:EquipmentEffects;requiresAttunement?:boolean};
export type Identity={ancestry:string;background:string;faction:string;fightingStyle:string;skills:string;feats:string};
export type SessionZero={decisions:string;gear:string;relic:string;roleplay:string;notes:string};
export type Character={relicName:string;relicAppearance:string;relicFragments:Entry[];relicPowers:Entry[];effects:Entry[];fighters:Entry[];initiativeCursor:number;items:Item[];quests:Entry[];npcs:Entry[];factions:Entry[];places:Entry[];abilitiesCustom:Entry[];name:string;identity:Identity;sessionZero:SessionZero;level:number;spec:Spec;hp:number;maxhp:number;tempHp:number;death:{successes:number;failures:number;stable:boolean;dead:boolean};ac:number;abilities:Record<Ability,number>;weapon:string;round:number;action:boolean;bonus:boolean;reaction:boolean;movement:number;speed:number;slots:number[];maxSlots:number[];prepared:string[];favoriteSpells:string[];concentration:string;concentrationChecks:number[];combatLog:{round:number;text:string}[];vampiricBlood:{slot:number;untilRound:number}|null;hitDice:number;channel:number;channelMax:number;freeRuneUsed:boolean;runicPowerReady:boolean;deathCoilSpent:number;spellSlotSpent:boolean;notes:string;equipment:Record<string,string>;journal:{title:string;text:string;date:string;kind?:string}[];summons:{name:string;hp:number;max:number;ac:number}[];rolls:{label:string;dice:number[];modifier:number;total:number}[];sound:boolean;motion:boolean;vibration:boolean;diceMaterial:string};
export const initial=():Character=>({relicName:'Auréombre, le Vœu Éternel',relicAppearance:'',relicFragments:[],relicPowers:[],effects:[],fighters:[],initiativeCursor:0,items:[],quests:[],npcs:[],factions:[],places:[],abilitiesCustom:[],name:'Mordrim',identity:{ancestry:'Humain',background:'',faction:'',fightingStyle:'',skills:'',feats:''},sessionZero:{decisions:'',gear:'',relic:'',roleplay:'',notes:''},level:3,spec:'Blood',hp:34,maxhp:34,tempHp:0,death:{successes:0,failures:0,stable:false,dead:false},ac:18,abilities:{FOR:16,DEX:10,CON:16,INT:8,SAG:10,CHA:14},weapon:'Auréombre',round:1,action:false,bonus:false,reaction:false,movement:30,speed:30,slots:[3,0,0,0,0],maxSlots:[3,0,0,0,0],prepared:['Bless','Command','Shield of Faith','Divine Favor'],favoriteSpells:[],concentration:'',concentrationChecks:[],combatLog:[],vampiricBlood:null,hitDice:3,channel:2,channelMax:2,freeRuneUsed:false,runicPowerReady:false,deathCoilSpent:0,spellSlotSpent:false,notes:'',equipment:{Casque:'',Armure:'Armure de plates',Gants:'',Bottes:'',Arme:'Auréombre',Secondaire:'',Anneau:'',Relique:''},journal:[],summons:[],rolls:[],sound:false,motion:true,vibration:false,diceMaterial:'Auréombre'});
export const mod=(score:number)=>Math.floor((score-10)/2);
export const proficiency=(level:number)=>2+Math.floor((Math.min(20,Math.max(1,level))-1)/4);
export const clamp=(n:number,min:number,max:number)=>Math.min(max,Math.max(min,n));
export function maxHealth(c:Character){
  return c.maxhp+(c.vampiricBlood&&c.concentration==='Vampiric Blood'?10:0);
}
export function clearConcentration(c:Character):Character{
  return {...c,concentration:'',concentrationChecks:[],vampiricBlood:null,hp:Math.min(c.hp,c.maxhp)};
}
export function health(c:Character,delta:number,random=Math.random):Character{
  if(c.death.dead&&delta>0)return c;
  const death=delta>0&&c.hp===0?{successes:0,failures:0,stable:false,dead:false}:c.death;
  const maximum=maxHealth(c);
  if(delta>0&&c.hp<maximum&&c.vampiricBlood&&c.concentration==='Vampiric Blood'){
    const extra=roll(c.vampiricBlood.slot,6,0,random);
    return {...c,death,hp:clamp(c.hp+delta+extra.total,0,maximum),rolls:[{label:'Vampiric Blood / Soin',...extra},...c.rolls].slice(0,50)};
  }
  return {...c,death,hp:clamp(c.hp+delta,0,maximum)};
}
export function nextTurn(c:Character):Character{
  const next={...c,round:c.round+1,runicPowerReady:false,spellSlotSpent:false,effects:c.effects.map(e=>e.turnOwner?e:{...e,value:Math.max(0,e.value-1)}).filter(e=>!e.spellEffect||e.value>0),action:false,bonus:false,reaction:false,movement:c.speed};
  return c.vampiricBlood&&next.round>=c.vampiricBlood.untilRound?clearConcentration(next):next;
}
export const completeShortRest=(c:Character):Character=>({...c,channel:Math.min(c.channelMax,c.channel+1)});
export const longRest=(c:Character):Character=>c.death.dead?c:({...clearConcentration(c),effects:c.effects.filter(effect=>!effect.spellEffect),hp:c.maxhp,tempHp:0,death:initial().death,slots:[...c.maxSlots],hitDice:c.level,channel:c.channelMax,freeRuneUsed:false,runicPowerReady:false,deathCoilSpent:0,spellSlotSpent:false,action:false,bonus:false,reaction:false,movement:c.speed});
export function roll(n:number,sides:number,modifier=0,random=Math.random){const dice=Array.from({length:clamp(Math.floor(n),1,100)},()=>1+Math.floor(random()*sides));return{dice,modifier,total:dice.reduce((a,b)=>a+b,0)+modifier}}
export type RollMode='normal'|'adv'|'dis';

export function rollWithMode(count:number,sides:number,modifier:number,mode:RollMode,random=Math.random){
  const first=roll(count,sides,modifier,random);
  if(count!==1||sides!==20||mode==='normal')return first;

  const second=roll(count,sides,modifier,random);
  const keepSecond=mode==='adv'?second.total>first.total:second.total<first.total;
  return keepSecond?second:first;
}
export const signed=(n:number)=>n>=0?'+'+n:String(n);
export const spells=[{name:'Bless',level:1,action:'Action',concentration:true,summary:'Bonus de 1d4 aux attaques et sauvegardes des cibles désignées.'},{name:'Command',level:1,action:'Action',concentration:false,summary:'Ordre bref à une cible ; sauvegarde de Sagesse.'},{name:'Shield of Faith',level:1,action:'Bonus',concentration:true,summary:'Bonus de +2 à la CA de la cible.'},{name:'Divine Favor',level:1,action:'Bonus',concentration:false,summary:'Dégâts radiants supplémentaires sur les attaques avec une arme.'}];
