import {roll,type Character} from './rules';

export function runeStrike(
  character:Character,
  {slot,celestial,critical}:{slot:number;celestial:boolean;critical:boolean},
  random=Math.random,
):Character{
  if(character.level<2||character.bonus||!Number.isInteger(slot)||slot<0||slot>5)return character;
  if(slot===0?character.freeRuneUsed:!(character.slots[slot-1]>0))return character;
  const count=(2+Number(celestial)+Math.max(slot-1,0))*(critical?2:1);
  const result=roll(count,8,0,random);
  return {
    ...character,
    bonus:true,
    freeRuneUsed:character.freeRuneUsed||slot===0,
    slots:character.slots.map((value,index)=>index+1===slot?value-1:value),
    rolls:[{label:'Rune Strike',...result},...character.rolls].slice(0,50),
  };
}
