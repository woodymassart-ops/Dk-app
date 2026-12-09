import type {Character} from './rules';

export function trackOneMinuteEffect(character:Character,source:string,target:string,detail:string):Character{
  const spellEffect=source+' / '+target.trim().toLowerCase();
  const entry={name:source+' · '+target,detail,value:10,spellEffect};
  return {...character,effects:[...character.effects.filter(effect=>effect.spellEffect!==spellEffect),entry]};
}
