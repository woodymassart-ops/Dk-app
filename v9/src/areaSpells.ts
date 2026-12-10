import {trackNextCasterTurn,trackNextTargetTurn,trackOneMinuteEffect} from './spellEffects';
import {health,roll,type Character} from './rules';
import {spendSpell,type SpellCast} from './runicCombat';
import type {SpellTarget} from './targetedSpells';

const zones=new Map<string,{dice:(slot:number)=>number;sides:number;type:string;failed?:string;saved?:string;heal?:boolean}>([
  ['Death and Decay',{dice:()=>2,sides:6,type:'nécrotiques',failed:'Maudite jusqu’à la fin du prochain tour de Mordrim. Ses attaques qui la blessent ajoutent 1d6 nécrotique.'}],
  ['Frostscythe',{dice:slot=>slot+1,sides:8,type:'de froid',failed:'Vitesse réduite de 10 pieds pendant 1 minute.'}],
  ['Remorseless Winter',{dice:slot=>slot+3,sides:6,type:'de froid',failed:'Vitesse ramenée à 10 pieds jusqu’à la fin de son prochain tour.',saved:'Vitesse ramenée à 10 pieds jusqu’à la fin de son prochain tour.'}],
  ['Bonestorm',{dice:()=>4,sides:8,type:'nécrotiques',heal:true}],
]);

export const areaSpells=new Set(zones.keys());

export function resolveAreaSpell(character:Character,spell:SpellCast,slot:number,targets:SpellTarget[],random=Math.random):Character{
  const area=zones.get(spell.name);
  const names=targets.map(target=>target.name.trim());
  if(!area||(!targets.length&&!area.heal)||names.some(name=>!name)||new Set(names.map(name=>name.toLowerCase())).size!==names.length)return character;

  const spent=spendSpell(character,spell,slot);
  if(spent===character)return character;
  const healing=area.heal?roll(4,6,0,random):null;
  let current=healing?health(spent,healing.total,random):spent;
  const damage=targets.length?roll(area.dice(slot),area.sides,0,random):null;
  const rolls=[...(healing?[{label:spell.name+' / Soin',...healing}]:[]),...(damage?[{label:spell.name+' / Zone',...damage}]:[])];
  const events=targets.map((target,index)=>{
    const total=target.saved?Math.floor(damage!.total/2):damage!.total;
    const effect=target.saved?area.saved:area.failed;
    if(effect){
      if(spell.name==='Frostscythe')current=trackOneMinuteEffect(current,spell.name,names[index],effect);
      if(spell.name==='Death and Decay')current=trackNextCasterTurn(current,spell.name,names[index],effect);
      if(spell.name==='Remorseless Winter')current=trackNextTargetTurn(current,spell.name,names[index],effect);
    }
    return {round:character.round,text:spell.name+' - '+names[index]+' : '+total+' dégâts '+area.type+'. JS '+(target.saved?'réussi.':'raté.')+(effect?' '+effect:'')};
  });
  if(healing)events.push({round:character.round,text:spell.name+' - Mordrim : '+(current.hp-spent.hp)+' PV récupérés.'});
  return {...current,rolls:[...rolls,...current.rolls].slice(0,50),combatLog:[...events,...current.combatLog].slice(0,40)};
}

export function decayHitBonus(character:Character,effectKey:string,random=Math.random):Character{
  const curse=character.effects.find(effect=>effect.spellEffect===effectKey&&effect.value>0);
  if(!curse||!effectKey.startsWith('Death and Decay / '))return character;
  const bonus=roll(1,6,0,random);
  return {
    ...character,
    rolls:[{label:'Death and Decay / Frappe maudite',...bonus},...character.rolls].slice(0,50),
    combatLog:[{round:character.round,text:curse.name+' : '+bonus.total+' dégâts nécrotiques supplémentaires.'},...character.combatLog].slice(0,40),
  };
}
