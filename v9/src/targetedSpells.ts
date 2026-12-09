import {roll,type Character} from './rules';
import {spendSpell,type SpellCast} from './runicCombat';

export type SpellTarget={name:string;saved:boolean};
export const resolvedSpells=new Set(['Death Grip','Chains of Ice','Death and Decay']);

export function resolveTargetedSpell(character:Character,spell:SpellCast,slot:number,target:SpellTarget,random=Math.random):Character{
  const name=target.name.trim();
  if(!name||!resolvedSpells.has(spell.name))return character;
  const spent=spendSpell(character,spell,slot);
  if(spent===character)return character;

  const prefix=spell.name+' - '+name+' : ';
  function log(text:string,current=spent){
    return {...current,combatLog:[{round:character.round,text:prefix+text},...current.combatLog].slice(0,40)};
  }

  if(spell.name==='Death Grip'){
    return log(target.saved?'JS de Force r\u00e9ussi.':'JS de Force rat\u00e9. Tirer vers l\u2019espace libre le plus proche \u00e0 5 pieds ou moins de Mordrim.');
  }

  const frost=spell.name==='Chains of Ice';
  const base=frost?roll(slot,10,0,random):roll(2,6,0,random);
  const total=target.saved?Math.floor(base.total/2):base.total;
  const type=frost?'froid':'n\u00e9crotiques';
  const note=frost
    ? 'Vitesse divis\u00e9e par deux jusqu\u2019\u00e0 la fin du prochain tour de la cible.'
    : 'Maudite jusqu\u2019\u00e0 la fin du prochain tour de Mordrim. Les attaques de Mordrim qui la blessent ajoutent 1d6 n\u00e9crotique.';
  const current={
    ...spent,
    rolls:[{label:spell.name+' / '+name,dice:base.dice,modifier:total-base.total,total},...spent.rolls].slice(0,50),
  };
  return log(total+' d\u00e9g\u00e2ts '+type+'.'+(target.saved?' JS r\u00e9ussi.':' JS rat\u00e9. '+note),current);
}
