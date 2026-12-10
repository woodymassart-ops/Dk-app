import React,{useState} from 'react';
import {signed,type Character,type Item} from './rules';
import {Collection} from './Collections';
import {assignEquipment,equipmentSlots,equipmentStats,itemCatalog,type EquipmentSlot} from './equipment';

const rarities=['Commune','Peu commune','Rare','Très rare','Légendaire','Artefact'];
const searchable=(value:string)=>value.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();

export default function Inventory({character,onChange,locked}:{character:Character;onChange:(patch:Partial<Character>)=>void;locked:boolean}){
  const [query,setQuery]=useState(''),[name,setName]=useState(''),[quantity,setQuantity]=useState(1);
  const items=character.items;
  const stats=equipmentStats(character);
  const matching=itemCatalog.filter(item=>searchable(item.name).includes(searchable(query)));

  function setSlot(slot:EquipmentSlot,value:string){
    onChange({
      equipment:{...character.equipment,[slot]:value},
      items:items.map(item=>item.equippedSlot===slot?{...item,equippedSlot:undefined}:item),
      ...(slot==='Arme'?{weapon:value}:{}),
    });
  }
  function change(index:number,patch:Partial<Item>){
    const changed={...items[index],...patch};
    const slot=changed.equippedSlot;
    if(locked&&slot)return;
    const linked=slot&&character.equipment[slot]===items[index].name;
    if(!changed.name.trim()||changed.value<1)changed.equippedSlot=undefined;
    const equipment=linked?{...character.equipment,[slot]:changed.equippedSlot?changed.name:''}:character.equipment;
    onChange({items:items.map((item,i)=>index===i?changed:item),equipment,...(linked&&slot==='Arme'?{weapon:equipment.Arme}:{})});
  }
  function remove(index:number){
    const item=items[index],slot=item.equippedSlot;
    if(locked&&slot)return;
    const equipment=slot&&character.equipment[slot]===item.name?{...character.equipment,[slot]:''}:character.equipment;
    onChange({items:items.filter((_,i)=>i!==index),equipment,...(equipment!==character.equipment&&slot==='Arme'?{weapon:''}:{})});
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
      <div className="equipment-summary"><p className="equipment-stats" role="status">CA <strong>{stats.ac}</strong> · Attaque <strong>{signed(stats.attack)}</strong> · DD des sorts <strong>{stats.dc}</strong></p><a href="#inventory-bag">Aller au sac</a></div>
      {stats.contributions.length>0&&<details>
        <summary>Détail des bonus d’équipement</summary>
        <p>CA avant bonus d’objets : {stats.baseArmor}</p>
        <ul>{stats.contributions.map(({slot,name,effects,active})=><li key={slot}>
          <strong>{name}</strong> · {active?[
            effects.baseArmor!==undefined?'CA d’armure calculée : '+stats.baseArmor:'',
            effects.armor?'CA '+signed(effects.armor):'',
            effects.attack?'Attaque '+signed(effects.attack):'',
            effects.dc?'DD des sorts '+signed(effects.dc):'',
          ].filter(Boolean).join(' · ')||'Aucun bonus chiffré':'Harmonisation requise'}
        </li>)}</ul>
      </details>}
      <div className="equipment-layout">
        <img src="./lore/arsenal.webp" alt="" loading="lazy"/>
        <fieldset className="inventory" disabled={locked}>
          {equipmentSlots.map(slot=><div className="equipment-slot" key={slot}>
            <strong>{slot}</strong><span>{character.equipment[slot]||'Libre'}</span>
            {character.equipment[slot]&&<button aria-label={'Déséquiper '+slot} onClick={()=>setSlot(slot,'')}>Retirer</button>}
          </div>)}
        </fieldset>
      </div>
      <details>
        <summary>Saisie manuelle des emplacements</summary>
        <p>Les objets équipés depuis le sac appliquent leurs bonus. Sans armure du sac, la fiche utilise sa CA de base.</p>
        <fieldset className="inventory" disabled={locked}>
          {equipmentSlots.map(slot=><label key={slot}><span>{slot}</span><input value={character.equipment[slot]??''} onChange={event=>setSlot(slot,event.target.value)}/></label>)}
          {Object.entries(character.equipment).filter(([slot])=>!equipmentSlots.includes(slot as EquipmentSlot)).map(([slot,value])=><label key={slot}><span>{slot}</span><input value={value} onChange={event=>onChange({equipment:{...character.equipment,[slot]:event.target.value}})}/></label>)}
        </fieldset>
      </details>
    </section>
    <section id="inventory-bag">
      <h2>Sac</h2>
      <details>
        <summary>Ajouter depuis le catalogue D&D</summary>
        <label>Rechercher un objet<input type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Bouclier, potion, épée…"/></label>
        <ul className="item-results">
          {matching.slice(0,query.trim()?matching.length:8).map(item=>{
            const added={...character,items:[...items,{...item}]};
            const equipped=item.slot?assignEquipment(added,items.length,item.slot):undefined;
            const preview=equipped?equipmentStats({...added,...equipped}):null;
            return <li key={item.name}>
              <div><strong>{item.name}</strong><small>{item.detail}</small>
                {preview&&<small>{preview.ac!==stats.ac?'CA '+stats.ac+' → '+preview.ac+' · ':''}{preview.attack!==stats.attack?'Attaque '+signed(stats.attack)+' → '+signed(preview.attack)+' · ':''}{character.equipment[item.slot!]?'Remplace '+character.equipment[item.slot!]:item.slot}</small>}
              </div>
              <div className="row">
                <button aria-label={'Ajouter '+item.name+' au sac'} onClick={()=>onChange({items:added.items})}>Ajouter</button>
                {equipped&&<button disabled={locked} aria-label={'Ajouter et équiper '+item.name} onClick={()=>onChange(equipped)}>Ajouter et équiper</button>}
              </div>
            </li>;
          })}
        </ul>
        <small>{matching.length===0?'Aucun objet trouvé.':!query.trim()&&matching.length>8?'Saisis un nom pour chercher dans tout le catalogue.':null}</small>
        <p><small>Données adaptées du SRD 5.2.1, © Wizards of the Coast LLC, sous licence CC BY 4.0.</small></p>
      </details>
      <details>
        <summary>Créer un objet personnalisé</summary>
        <form className="profile-actions" onSubmit={add}>
          <label>Nom de l’objet<input required value={name} onChange={event=>setName(event.target.value)}/></label>
          <label>Quantité<input type="number" min="1" step="1" value={quantity} onChange={event=>setQuantity(Math.max(1,Math.floor(+event.target.value)))}/></label>
          <button className="primary" type="submit">Ajouter au sac</button>
        </form>
        <button disabled={items.some(item=>item.name===character.relicName)} onClick={()=>onChange({items:[...items,{name:character.relicName,detail:'Relique de chronique. Bonus à valider avec le MJ.',value:1,slot:'Arme'}]})}>Ajouter {character.relicName}</button>
      </details>
      {items.length===0&&<p>Le sac est vide.</p>}
      {items.map((item,index)=><details className="entry bag-item" key={index}>
        <summary>{item.name||'Objet sans nom'} · ×{item.value}{item.equippedSlot&&character.equipment[item.equippedSlot]===item.name?' · Équipé':''}</summary>
        <fieldset disabled={locked&&!!item.equippedSlot}>
          <div className="fields">
            <label>Objet<input value={item.name} onChange={event=>change(index,{name:event.target.value})}/></label>
            <label>Quantité<input type="number" min="0" step="1" value={item.value} onChange={event=>change(index,{value:Math.max(0,Math.floor(+event.target.value))})}/></label>
            <label>Rareté<select value={item.rarity??''} onChange={event=>change(index,{rarity:event.target.value})}>
              <option value="">Indéterminée</option>
              {rarities.map(rarity=><option key={rarity}>{rarity}</option>)}
            </select></label>
            <label>Emplacement<select value={item.slot??''} onChange={event=>change(index,{slot:(event.target.value||undefined) as EquipmentSlot|undefined})}>
              <option value="">Choisir un emplacement</option>
              {equipmentSlots.map(slot=><option key={slot}>{slot}</option>)}
            </select></label>
          </div>
          <label>Propriétés<textarea value={item.detail} onChange={event=>change(index,{detail:event.target.value})}/></label>
          <details>
            <summary>Bonus validés par le MJ</summary>
            <label>Notes<input value={item.bonus??''} onChange={event=>change(index,{bonus:event.target.value})}/></label>
            <div className="fields">
              {([['armor','CA'],['attack','Attaque'],['dc','DD des sorts']] as const).map(([effect,label])=><label key={effect}>{label}<input type="number" min="-10" max="10" value={item.effects?.[effect]??0} onChange={event=>change(index,{effects:{...item.effects,[effect]:Math.max(-10,Math.min(10,Math.trunc(+event.target.value)))}})}/></label>)}
            </div>
          </details>
          <label className="check"><input type="checkbox" checked={!!item.requiresAttunement} onChange={event=>change(index,{requiresAttunement:event.target.checked})}/> Nécessite une harmonisation</label>
          <label className="check"><input type="checkbox" checked={!!item.attuned} onChange={event=>change(index,{attuned:event.target.checked})}/> Harmonisé{item.requiresAttunement?' (requis pour activer le bonus)':''}</label>
          <div className="row">
            <button className="primary" disabled={locked||!item.slot||!item.name.trim()||item.value<1} onClick={()=>{if(item.slot)onChange(assignEquipment(character,index,item.slot))}}>Équiper</button>
            <button onClick={()=>{if(confirm('Retirer cet objet du sac ?'))remove(index)}}>Retirer du sac</button>
          </div>
        </fieldset>
      </details>)}
    </section>
    <details className="entry">
      <summary>{character.relicName} · Chronique et pouvoirs</summary>
      <p>Forme de chronique : {character.spec==='Frost'?'deux lames':'lame à deux mains'}. Les effets de jeu sont validés par le MJ.</p>
      <label>Apparence en campagne<input value={character.relicAppearance} onChange={event=>onChange({relicAppearance:event.target.value})}/></label>
      <Collection title={"Fragments d’âme"} entries={character.relicFragments} onChange={relicFragments=>onChange({relicFragments})} numeric="Quantité"/>
      <Collection title="Pouvoirs et évolutions" entries={character.relicPowers} onChange={relicPowers=>onChange({relicPowers})} numeric="Niveau"/>
    </details>
  </>;
}