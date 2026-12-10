import {trackNextTargetTurn,trackOneMinuteEffect} from './spellEffects';
import {health,roll,type Character} from './rules';
import {spendSpell,type SpellCast} from './runicCombat';

export type SpellTarget={name:string;saved:boolean;hit?:boolean;critical?:boolean};
export const resolvedSpells=new Set(['Death Grip','Chains of Ice','Leeching Strike','Scourge Strike']);

export const meleeHitSpells=new Set(['Leeching Strike','Scourge Strike']);

export function resolveTargetedSpell(character:Character,spell:SpellCast,slot:number,target:SpellTarget,random=Math.random):Character{
  const name=target.name.trim();
  if(!name||!resolvedSpells.has(spell.name)||(meleeHitSpells.has(spell.name)&&!target.hit))return character;
  const spent=spendSpell(character,spell,slot);
  if(spent===character)return character;

  const prefix=spell.name+' - '+name+' : ';
  function log(text:string,current=spent){
    return {...current,combatLog:[{round:character.round,text:prefix+text},...current.combatLog].slice(0,40)};
  }

  if(spell.name==='Death Grip'){
    return log(target.saved?'JS de Force r\u00e9ussi.':'JS de Force rat\u00e9. Tirer vers l\u2019espace libre le plus proche \u00e0 5 pieds ou moins de Mordrim.');
  }

  if(spell.name==='Leeching Strike'){
    const damage=roll(slot*(target.critical?2:1),8,0,random);
    const healing=roll(slot,4,0,random);
    const healed=health(spent,healing.total,random);
    return log(damage.total+' dégâts nécrotiques'+(target.critical?' (critique)':'')+'. '+(healed.hp-spent.hp)+' PV récupérés.',{
      ...healed,
      rolls:[{label:'Leeching Strike / Dégâts',...damage},{label:'Leeching Strike / Soin',...healing},...healed.rolls].slice(0,50),
    });
  }

  if(spell.name==='Scourge Strike'){
    const damage=roll((slot+1)*(target.critical?2:1),6,0,random);
    const effect=target.saved
      ? 'JS de Constitution réussi.'
      : 'JS de Constitution raté : empoisonnée pendant 1 minute. Nouveau jet à la fin de chacun de ses tours.';
    const current=target.saved?spent:trackOneMinuteEffect(spent,spell.name,name,'Empoisonnement. Retirer cet effet dès que la cible réussit un JS de Constitution en fin de tour.');
    return log(damage.total+' dégâts nécrotiques'+(target.critical?' (critique)':'')+'. '+effect,{
      ...current,
      rolls:[{label:'Scourge Strike / '+name,...damage},...current.rolls].slice(0,50),
    });
  }

  const base=roll(slot,10,0,random);
  const total=target.saved?Math.floor(base.total/2):base.total;
  const note='Vitesse divisée par deux jusqu’à la fin du prochain tour de la cible.';
  const slowed=target.saved?spent:trackNextTargetTurn(spent,spell.name,name,note);
  const current={
    ...slowed,
    rolls:[{label:spell.name+' / '+name,dice:base.dice,modifier:total-base.total,total},...spent.rolls].slice(0,50),
  };
  return log(total+' d\u00e9g\u00e2ts de froid.'+(target.saved?' JS r\u00e9ussi.':' JS rat\u00e9. '+note),current);
}
