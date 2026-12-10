import {clearConcentration,health,mod,roll,type Character} from './rules';

export function runeStrike(
  character:Character,
  {slot,celestial,critical}:{slot:number;celestial:boolean;critical:boolean},
  random=Math.random,
):Character{
  if(character.level<2||character.bonus||!Number.isInteger(slot)||slot<0||slot>5)return character;
  if(slot===0?character.freeRuneUsed:character.spellSlotSpent||!(character.slots[slot-1]>0))return character;
  const count=(2+Number(celestial)+Math.max(slot-1,0))*(critical?2:1);
  const result=roll(count,8,0,random);
  return {
    ...character,
    bonus:true,
    freeRuneUsed:character.freeRuneUsed||slot===0,
    runicPowerReady:true,
    spellSlotSpent:character.spellSlotSpent||slot>0,
    slots:character.slots.map((value,index)=>index+1===slot?value-1:value),
    rolls:[{label:'Rune Strike',...result},...character.rolls].slice(0,50),
  };
}

export function deathCoilPool(character:Character){
  const charisma=mod(character.abilities.CHA);
  const remaining=Math.max(0,Math.max(1,1+charisma)-character.deathCoilSpent);
  return {remaining,perCast:Math.min(remaining,Math.max(1,charisma))};
}

export type CoilTarget='failed'|'saved'|'self'|'undead';

export function deathCoil(character:Character,count:number,target:CoilTarget,random=Math.random):Character{
  const {perCast}=deathCoilPool(character);
  if(character.bonus||!Number.isInteger(count)||count<1||count>perCast)return character;
  const result=roll(count,8,0,random);
  const healing=target==='self'||target==='undead';
  const improved=character.level>=14?(healing?character.level:Math.max(1,mod(character.abilities.CHA))):0;
  const total=(target==='saved'?Math.floor(result.total/2):result.total)+improved;
  const next=target==='self'?health(character,total):character;
  const label=healing?'Death Coil / Soin':'Death Coil / Dégâts nécrotiques';
  return {
    ...next,
    deathCoilSpent:character.deathCoilSpent+count,
    bonus:true,
    rolls:[{label,dice:result.dice,modifier:total-result.total,total},...next.rolls].slice(0,50),
  };
}

export type SpellCast={name:string;level:number;action:string;concentration:boolean;summary:string};

export function spendSpell(character:Character,spell:SpellCast,slot:number):Character{
  const bonus=spell.action==='Bonus';
  if(!Number.isInteger(slot)||slot<spell.level||!(character.slots[slot-1]>0)
    ||character.spellSlotSpent||(bonus?character.bonus:character.action))return character;
  const current=spell.concentration?clearConcentration(character):character;
  return {
    ...current,
    spellSlotSpent:true,
    runicPowerReady:false,
    slots:character.slots.map((value,index)=>index+1===slot?value-1:value),
    action:character.action||!bonus,
    bonus:character.bonus||bonus,
    concentration:spell.concentration?spell.name:character.concentration,
    vampiricBlood:spell.name==='Vampiric Blood'?{slot,untilRound:character.round+10}:current.vampiricBlood,
  };
}

export function runicPower(character:Character,damage:number,random=Math.random):Character{
  if(character.level<3||!character.runicPowerReady||character.rolls[0]?.label!=='Rune Strike'||character.channel<1)return character;
  const next={...character,channel:character.channel-1,runicPowerReady:false};
  if(character.spec==='Blood'){
    if(!Number.isFinite(damage)||damage<0||damage>(character.rolls[0]?.total??0))return character;
    return health(next,damage,random);
  }
  if(character.spec==='Frost'){
    return {...next,rolls:[{label:'Runic Power / Dégâts de froid',...roll(2,6,0,random)},...next.rolls].slice(0,50)};
  }
  return {...next,effects:[...next.effects,{name:'Runic Power / Malédiction',value:2,detail:'La cible retranche 1d6 à sa prochaine sauvegarde avant la fin de ton prochain tour. Termine l’effet après ce jet.'}]};
}
