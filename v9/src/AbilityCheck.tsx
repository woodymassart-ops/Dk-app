import React,{useState} from 'react';
import {mod,proficiency,type Ability,type Character} from './rules';

export default function AbilityCheck({character,onRoll}:{character:Character;onRoll:(label:string,modifier:number)=>void}){
  const [ability,setAbility]=useState<Ability>('CON'),[trained,setTrained]=useState(false),[type,setType]=useState('Sauvegarde');
  const modifier=mod(character.abilities[ability])+(trained?proficiency(character.level):0);
  return <details>
    <summary>Jets de fiche</summary>
    <div className="fields">
      <label>Type de jet<select value={type} onChange={event=>setType(event.target.value)}><option>Sauvegarde</option><option>Caract&eacute;ristique</option><option>Comp&eacute;tence</option></select></label>
      <label>Caract&eacute;ristique<select value={ability} onChange={event=>setAbility(event.target.value as Ability)}>
        {Object.keys(character.abilities).map(key=><option key={key}>{key}</option>)}
      </select></label>
    </div>
    <label className="check"><input type="checkbox" checked={trained} onChange={event=>setTrained(event.target.checked)}/> Ajouter le bonus de ma&icirc;trise</label>
    <button onClick={()=>onRoll(type+' '+ability,modifier)}>Lancer le d20</button>
  </details>;
}
