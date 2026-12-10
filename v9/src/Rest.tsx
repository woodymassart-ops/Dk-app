import RuleHint from './RuleHint';
import React,{useState} from 'react';
import {maxHealth,spells,type Character} from './rules';
import {permanentlyPrepared,warcraftSpells} from './warcraftSpells';

type SpellEntry={name:string;level:number};
type Props={
  character:Character;
  original:SpellEntry[];
  prepare:(name:string,checked:boolean)=>void;
  spendHitDie:()=>void;
  shortRest:()=>void;
  longRest:()=>void;
  openSpellbook:()=>void;
};

export default function Rest({character,original,prepare,spendHitDie,shortRest,longRest,openSpellbook}:Props){
  const [query,setQuery]=useState('');
  const capacity=character.maxSlots.reduce((total,value)=>total+value,0);
  const remaining=character.slots.reduce((total,value)=>total+value,0);
  const searchable=(text:string)=>text.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();
  const runes=new Set(warcraftSpells.map(spell=>spell.name));
  const entries=new Map<string,SpellEntry>();
  for(const entry of [...original,...spells])entries.set(entry.name,entry);
  for(const name of character.prepared){
    if(!entries.has(name))entries.set(name,{name,level:0});
  }
  const visible=[...entries.values()].filter(spell=>{
    if(runes.has(spell.name))return false;
    const prepared=character.prepared.includes(spell.name);
    const available=character.maxSlots.some((maximum,index)=>maximum>0&&index+1>=spell.level);
    return query.trim()
      ? (prepared||available)&&searchable(spell.name).includes(searchable(query))
      : prepared;
  }).sort((a,b)=>a.level-b.level||a.name.localeCompare(b.name));
  const permanent=warcraftSpells.filter(spell=>permanentlyPrepared(spell.name,character));
  return <>
    <section className="rest-overview">
      <h2>Ressources à récupérer</h2>
      <dl className="rest-resources">
        <div><dt>Points de vie</dt><dd>{character.hp} / {maxHealth(character)}</dd></div>
        <div><dt>Dés de vie</dt><dd>{character.hitDice} / {character.level}</dd></div>
        <div><dt>Conduit divin</dt><dd>{character.channel} / {character.channelMax}</dd></div>
        <div><dt>Emplacements</dt><dd>{remaining} / {capacity}</dd></div>
      </dl>
      {character.death.dead&&<p role="status">Mordrim est déclaré mort. La récupération exige une décision du MJ.</p>}
    </section>
    <div className="columns rest-options">
      <section>
        <h2>Repos court</h2>
        <RuleHint rule="shortRest"/>
        <p>Dépense un dé de vie à la fois pour récupérer des PV. Termine le repos pour récupérer une utilisation du Conduit divin.</p>
        <div className="row">
          <button disabled={character.hitDice<=0||character.death.dead} onClick={spendHitDie}>Dépenser un dé de vie · {character.hitDice} dés</button>
          <button disabled={character.death.dead} onClick={shortRest}>Terminer le repos court</button>
        </div>
      </section>
      <section>
        <h2>Récupération complète</h2>
        <RuleHint rule="longRest"/>
        <p>Récupère les PV, les dés de vie, les emplacements et les ressources runiques. La concentration prend fin.</p>
        <button className="primary" disabled={character.death.dead} onClick={longRest}>Repos long</button>
      </section>
    </div>
    <section>
      <h2>Préparer les sorts</h2>
      <p>Modifie la liste avec le MJ et consulte les effets dans le Grimoire.</p>
      <label>Rechercher un sort à préparer<input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Nom du sort"/></label>
      <ul className="rest-prepare">
        {visible.map(spell=><li key={spell.name}><label className="check"><input type="checkbox" checked={character.prepared.includes(spell.name)} onChange={event=>prepare(spell.name,event.target.checked)}/>{spell.name}</label>{spell.level>0&&<small>Niveau {spell.level}</small>}</li>)}
      </ul>
      {visible.length===0&&<p>{query.trim()?'Aucun sort accessible trouvé.':'Aucun sort choisi. Recherche un sort pour le préparer.'}</p>}
      {permanent.length>0&&<details><summary>Runes toujours préparées · {permanent.length}</summary><ul>{permanent.map(spell=><li key={spell.name}>{spell.name}</li>)}</ul></details>}
      <button onClick={openSpellbook}>Ouvrir le Grimoire</button>
    </section>
  </>;
}
