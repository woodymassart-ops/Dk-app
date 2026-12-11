import type {Character} from './rules';
import type {Entry} from './Collections';

function track(character:Character,source:string,target:string,detail:string,value:number,turnOwner?:Entry['turnOwner']):Character{
  const spellEffect=source+' / '+target.trim().toLowerCase();
  const entry={name:source+' · '+target,detail,value,spellEffect,turnOwner};
  return {...character,effects:[...character.effects.filter(effect=>effect.spellEffect!==spellEffect),entry]};
}

export function trackOneMinuteEffect(character:Character,source:string,target:string,detail:string):Character{
  return track(character,source,target,detail,10);
}

export function trackNextTargetTurn(character:Character,source:string,target:string,detail:string):Character{
  return track(character,source,target,detail,1,{kind:'target',name:target.trim().toLowerCase()});
}

export function trackNextCasterTurn(character:Character,source:string,target:string,detail:string):Character{
  return track(character,source,target,detail,2,{kind:'caster'});
}

export function endEffectTurn(character:Character,player:boolean,name?:string):Character{
  const effects=character.effects.flatMap(effect=>{
    const owner=effect.turnOwner;
    const matches=owner?.kind==='caster'?player:owner?.kind==='target'&&owner.name===name;
    if(!matches)return [effect];
    return effect.value>1?[{...effect,value:effect.value-1}]:[];
  });
  return {...character,effects};
}
