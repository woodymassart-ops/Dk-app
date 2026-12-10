import {endEffectTurn} from './spellEffects';
import {mod,nextTurn,type Character} from './rules';

export function initiativeOrder(character:Character){
  if(!character.fighters.length)return [];
  const own=character.fighters.findIndex(fighter=>fighter.name.trim().toLowerCase()===character.name.trim().toLowerCase());
  const order=character.fighters.map((fighter,index)=>({...fighter,player:index===own}));
  if(own===-1)order.push({name:character.name,value:mod(character.abilities.DEX),detail:'',player:true});
  return order.sort((a,b)=>b.value-a.value);
}

export const initiativePosition=(character:Character,size:number)=>Math.max(0,Math.min(character.initiativeCursor,size-1));

export function advanceCombat(character:Character):Character{
  const order=initiativeOrder(character);
  if(!order.length)return nextTurn(endEffectTurn(character,true));
  const position=initiativePosition(character,order.length);
  const active=order[position];
  const name=active.name.trim().toLowerCase();
  const unique=order.filter(fighter=>fighter.name.trim().toLowerCase()===name).length===1;
  const initiativeCursor=(position+1)%order.length;
  const updated={...endEffectTurn(character,active.player,unique?name:undefined),initiativeCursor};
  return order[initiativeCursor].player?nextTurn(updated):updated;
}
