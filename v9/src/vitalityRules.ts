import {clamp,maxHealth,type Character} from './rules';
import {endConcentration,takeDamage} from './concentration';

export type DamageResponse='normal'|'resistance'|'immunity'|'vulnerability';

export function modifiedDamage(raw:number,response:DamageResponse){
  const value=Number.isFinite(raw)?Math.max(0,Math.floor(raw)):0;
  if(response==='immunity')return 0;
  if(response==='resistance')return Math.floor(value/2);
  if(response==='vulnerability')return value*2;
  return value;
}

export function hurt(character:Character,amount:number,response:DamageResponse,critical=false):Character{
  const damage=modifiedDamage(amount,response);
  if(!damage||character.death.dead)return character;
  const result=takeDamage(character,damage);
  const remaining=Math.max(0,damage-character.tempHp-character.hp);
  const maximum=character.maxhp+(character.vampiricBlood&&character.concentration==='Vampiric Blood'?10:0);
  if(result.hp===0&&remaining>=maximum)return {...result,death:{successes:0,failures:3,stable:false,dead:true}};
  if(character.hp>0)return result;
  const failures=Math.min(3,character.death.failures+(critical?2:1));
  return {...result,death:{...character.death,stable:false,failures,dead:failures===3}};
}

export function deathSave(character:Character,total:number):Character{
  const {death}=character;
  if(character.hp!==0||death.stable||death.dead||!Number.isInteger(total)||total<1||total>20)return character;
  const successes=death.successes+Number(total>=10);
  const failures=death.failures+(total===1?2:Number(total<10));
  if(total===20)return {...character,hp:1,death:{successes:0,failures:0,stable:false,dead:false}};
  if(successes>=3)return {...character,death:{successes:0,failures:0,stable:true,dead:false}};
  return {...character,death:{successes,failures:Math.min(3,failures),stable:false,dead:failures>=3}};
}

export function adjustCurrentHealth(character:Character,value:number):Character{
  if(!Number.isInteger(value))return character;
  const hp=clamp(value,0,maxHealth(character));
  if(hp===character.hp)return character;
  if(hp===0)return endConcentration({...character,hp});
  return {...character,hp,death:{successes:0,failures:0,stable:false,dead:false}};
}
