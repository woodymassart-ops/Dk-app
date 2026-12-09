import {clamp,clearConcentration,type Character} from './rules';

export const endConcentration=clearConcentration;

export function takeDamage(character:Character,amount:number):Character{
  const damage=Number.isFinite(amount)?Math.max(0,Math.floor(amount)):0;
  if(!damage)return character;
  const tempHp=Math.max(0,character.tempHp-damage);
  const hp=Math.max(0,character.hp-Math.max(0,damage-character.tempHp));
  const result={...character,tempHp,hp};
  if(!character.concentration)return result;
  if(hp===0)return endConcentration(result);
  return {...result,concentrationChecks:[...character.concentrationChecks,clamp(Math.floor(damage/2),10,30)]};
}

export function concentrationSave(character:Character,result:number):Character{
  const [dc,...remaining]=character.concentrationChecks;
  if(dc===undefined||!Number.isFinite(result))return character;
  return result>=dc?{...character,concentrationChecks:remaining}:endConcentration(character);
}
