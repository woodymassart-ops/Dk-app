import React from 'react';
import {proficiency,type Character,type Identity} from './rules';

const labels:Record<keyof Identity,string>={
  ancestry:'Ascendance',
  background:'Origine',
  faction:'Faction',
  fightingStyle:'Style de combat',
  skills:'Comp\u00e9tences et sauvegardes',
  feats:'Dons',
};
const oathMilestones:Record<number,string>={
  1:'Death Coil',
  2:'Runic Smite',
  3:'Serment de la Lame d\u2019\u00e9b\u00e8ne, Runeforging, Runic Power',
  5:'Faithful Steed et suite des sorts du serment',
  7:'Aura of Deathly Endurance',
  9:'Suite des sorts du serment',
  11:'Runic Strikes',
  13:'Suite des sorts du serment',
  14:'Improved Death Coil',
  15:'Runic Mastery',
  17:'Suite des sorts du serment',
  20:'Aspect of the Horsemen',
};

export default function CharacterDetails({character,onChange,locked}:{character:Character;onChange:(identity:Identity)=>void;locked:boolean}){
  return <section>
    <h2>Identit&eacute; de campagne</h2>
    <fieldset className="fields" disabled={locked}>
      {(Object.keys(labels) as (keyof Identity)[]).map(key=><label key={key}>{labels[key]}
        {key==='skills'||key==='feats'
          ? <textarea value={character.identity[key]} onChange={event=>onChange({...character.identity,[key]:event.target.value})}/>
          : <input value={character.identity[key]} onChange={event=>onChange({...character.identity,[key]:event.target.value})}/>}
      </label>)}
    </fieldset>
    <details>
      <summary>Progression du niveau 1 au niveau 20</summary>
      <ol>
        {Array.from({length:20},(_,index)=>{
          const level=index+1;
          return <li key={level} aria-current={character.level===level?'step':undefined}>
            Ma&icirc;trise +{proficiency(level)}{oathMilestones[level]?' - '+oathMilestones[level]:''}
          </li>;
        })}
      </ol>
    </details>
  </section>;
}
