import React,{useState} from 'react';
import {type Character,type Item} from './rules';
import {Collection} from './Collections';

const rarities=['Commune','Peu commune','Rare','Tr\u00e8s rare','L\u00e9gendaire','Artefact'];

export default function Inventory({character,onChange,locked}:{character:Character;onChange:(patch:Partial<Character>)=>void;locked:boolean}){
  const [name,setName]=useState(''),[quantity,setQuantity]=useState(1);
  const items=character.items;
  function change(index:number,patch:Partial<Item>){
    onChange({items:items.map((item,i)=>index===i?{...item,...patch}:item)});
  }
  function add(event:React.FormEvent){
    event.preventDefault();
    if(!name.trim())return;
    onChange({items:[...items,{name:name.trim(),detail:'',value:quantity}]});
    setName('');
    setQuantity(1);
  }
  return <>
    <section>
      <h2>Arsenal et reliques</h2>
      <div className="equipment-layout">
        <img src="./lore/chapter-05.webp" alt="" loading="lazy"/>
        <fieldset className="inventory" disabled={locked}>
          {Object.entries(character.equipment).map(([slot,value])=><label key={slot}>
            <span>{slot}</span><input value={value} placeholder="Non &eacute;quip&eacute;" onChange={event=>{
              const name=event.target.value;
              onChange({equipment:{...character.equipment,[slot]:name},...(slot==='Arme'?{weapon:name}:{})});
            }}/>
          </label>)}
        </fieldset>
      </div>
    </section>
    <section>
      <h2>Sac et objets personnalis&eacute;s</h2>
      <form className="profile-actions" onSubmit={add}>
        <label>Nom de l'objet<input required value={name} onChange={event=>setName(event.target.value)}/></label>
        <label>Quantit&eacute;<input type="number" min="1" step="1" value={quantity} onChange={event=>setQuantity(Math.max(1,Math.floor(+event.target.value)))}/></label>
        <button className="primary" type="submit">Ajouter au sac</button>
      </form>
      {items.map((item,index)=><article className="entry" key={index}>
        <div className="fields">
          <label>Objet<input value={item.name} onChange={event=>change(index,{name:event.target.value})}/></label>
          <label>Quantit&eacute;<input type="number" min="0" step="1" value={item.value} onChange={event=>change(index,{value:Math.max(0,Math.floor(+event.target.value))})}/></label>
          <label>Raret&eacute;<select value={item.rarity??''} onChange={event=>change(index,{rarity:event.target.value})}>
            <option value="">Ind&eacute;termin&eacute;e</option>
            {rarities.map(rarity=><option key={rarity}>{rarity}</option>)}
          </select></label>
          <label>Bonus valid&eacute; par le MJ<input value={item.bonus??''} onChange={event=>change(index,{bonus:event.target.value})}/></label>
        </div>
        <label>Propri&eacute;t&eacute;s<textarea value={item.detail} onChange={event=>change(index,{detail:event.target.value})}/></label>
        <label className="check"><input type="checkbox" checked={!!item.attuned} onChange={event=>change(index,{attuned:event.target.checked})}/> Harmonis&eacute;</label>
        <button onClick={()=>onChange({items:items.filter((_,i)=>i!==index)})}>Retirer</button>
      </article>)}
    </section>
    <section>
      <h2>{character.relicName}</h2>
      <p>Forme de chronique : {character.spec==='Frost'?'deux lames':'lame à deux mains'}. Les effets de jeu sont validés par le MJ.</p>
      <label>Apparence en campagne<input value={character.relicAppearance} onChange={event=>onChange({relicAppearance:event.target.value})}/></label>
    </section>
    <Collection title={"Fragments d’âme"} entries={character.relicFragments} onChange={relicFragments=>onChange({relicFragments})} numeric="Quantité"/>
    <Collection title="Pouvoirs et évolutions" entries={character.relicPowers} onChange={relicPowers=>onChange({relicPowers})} numeric="Niveau"/>
  </>;
}
