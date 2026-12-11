import RuleHint from './RuleHint';
import React,{useEffect,useState} from 'react';
import {signed,type Character,type Item} from './rules';
import {Collection} from './Collections';
import {assignEquipment,catalogCategories,catalogCategory,equipmentSlots,equipmentStats,itemCatalog,type CatalogCategory,type CatalogItem,type EquipmentSlot} from './equipment';

const rarities=['Commune','Peu commune','Rare','Très rare','Légendaire','Artefact'];
const searchable=(value:string)=>value.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();

const itemGlyph:Record<CatalogCategory,string>={
  'Armures légères':'◈',
  'Armures intermédiaires':'▦',
  'Armures lourdes':'🛡︎',
  'Boucliers':'⛨',
  'Armes':'⚔︎',
  'Accessoires':'◇',
  'Consommables':'⚗︎',
  'Matériel':'▣',
};

function ItemType({item}:{item:CatalogItem}){
  const type=catalogCategory(item);
  return <span className="item-type"><span className="item-glyph" aria-hidden="true">{itemGlyph[type]}</span>{type}</span>;
}

export type CatalogView={query:string;category:string;rarity:string;attunement:boolean;shown:number;open:boolean};

export default function Inventory({character,onChange,locked,catalogView}:{character:Character;onChange:(patch:Partial<Character>)=>void;locked:boolean;catalogView:{current:CatalogView|null}}){
  const saved=catalogView.current;
  const [query,setQuery]=useState(saved?.query??''),[name,setName]=useState(''),[quantity,setQuantity]=useState(1);
  const [category,setCategory]=useState(saved?.category??''),[rarity,setRarity]=useState(saved?.rarity??''),[attunement,setAttunement]=useState(saved?.attunement??false),[shown,setShown]=useState(saved?.shown??12);
  const [catalogOpen,setCatalogOpen]=useState(saved?.open??false);
  useEffect(()=>{
    catalogView.current={query,category,rarity,attunement,shown,open:catalogOpen};
  },[catalogView,query,category,rarity,attunement,shown,catalogOpen]);
  const items=character.items;
  const stats=equipmentStats(character);
  const needle=searchable(query);
  const matching=itemCatalog.filter(item=>
    searchable(item.name+' '+item.detail).includes(needle)&&
    (!category||catalogCategory(item)===category)&&
    (!rarity||item.rarity===rarity)&&
    (!attunement||item.requiresAttunement),
  );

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
      <RuleHint rule="armor"/>
      {stats.contributions.length>0&&<details>
        <summary>Détail des bonus d’équipement</summary>
        <p>CA avant bonus d’objets : {stats.baseArmor}</p>
        <ul>{stats.contributions.map(({slot,name,effects,active})=><li key={slot}>
          <strong>{name}</strong> · {[
            slot==='Armure'&&effects.baseArmor!==undefined&&(active||effects.physicalArmor)?'CA d’armure calculée : '+stats.baseArmor:'',
            active&&effects.armor?'CA '+signed(effects.armor):'',
            active&&effects.attack?'Attaque '+signed(effects.attack):'',
            active&&effects.dc?'DD des sorts '+signed(effects.dc):'',
            active?'':'Harmonisation requise',
          ].filter(Boolean).join(' · ')||'Aucun bonus chiffré'}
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
      <details open={catalogOpen} onToggle={event=>setCatalogOpen(event.currentTarget.open)}>
        <summary>Ajouter depuis le catalogue D&D</summary>
        <label>Rechercher un objet<input type="search" value={query} onChange={event=>{setQuery(event.target.value);setShown(12)}} placeholder="Bouclier, potion, épée…"/></label>
        <div className="fields">
          <label>Type d’objet<select value={category} onChange={event=>{setCategory(event.target.value);setShown(12)}}>
            <option value="">Tous les types</option>
            {catalogCategories.map(type=><option key={type}>{type}</option>)}
          </select></label>
          <label>Rareté du catalogue<select value={rarity} onChange={event=>{setRarity(event.target.value);setShown(12)}}>
            <option value="">Toutes les raretés</option>
            {rarities.map(option=><option key={option}>{option}</option>)}
          </select></label>
        </div>
        <label className="check"><input type="checkbox" checked={attunement} onChange={event=>{setAttunement(event.target.checked);setShown(12)}}/> Harmonisation requise</label>
        <p role="status">{matching.length===0?'Aucun objet trouvé.':matching.length+' objet(s)'}</p>
        <ul className="item-results">
          {matching.slice(0,shown).map(item=>{
            const added={...character,items:[...items,{...item}]};
            const equipped=item.slot?assignEquipment(added,items.length,item.slot):undefined;
            const preview=equipped?equipmentStats({...added,...equipped}):null;
            return <li key={item.name}>
              <div><strong>{item.name}</strong><ItemType item={item}/><small>{item.detail}</small>{item.rarity&&<small>{item.rarity}{item.requiresAttunement?' · Harmonisation requise':''}</small>}{item.sourcePage&&<small>SRD 5.2.1, p. {item.sourcePage}</small>}
                {preview&&<small>{preview.ac!==stats.ac?'CA '+stats.ac+' → '+preview.ac+' · ':''}{preview.attack!==stats.attack?'Attaque '+signed(stats.attack)+' → '+signed(preview.attack)+' · ':''}{character.equipment[item.slot!]?'Remplace '+character.equipment[item.slot!]:item.slot}</small>}
              </div>
              <div className="row">
                <button aria-label={'Ajouter '+item.name+' au sac'} onClick={()=>onChange({items:added.items})}>Ajouter</button>
                {equipped&&<button disabled={locked} aria-label={'Ajouter et équiper '+item.name} onClick={()=>onChange(equipped)}>Ajouter et équiper</button>}
              </div>
            </li>;
          })}
        </ul>
        {shown<matching.length&&<button onClick={()=>setShown(count=>count+12)}>Afficher plus d’objets</button>}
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
      {items.map((item,index)=>{
        const slot=item.slot;
        const alreadyEquipped=slot!==undefined&&item.equippedSlot===slot&&character.equipment[slot]===item.name;
        const patch=slot&&!locked&&!alreadyEquipped&&item.value>=1&&item.name.trim()?assignEquipment(character,index,slot):null;
        const nextArmor=patch?equipmentStats({...character,...patch}).ac:stats.ac;
        return <details className="entry bag-item" key={index}>
          <summary>{item.name||'Objet sans nom'} · ×{item.value}{item.equippedSlot&&character.equipment[item.equippedSlot]===item.name?' · Équipé':''}</summary>
          <p>{item.detail||'Aucune propriété renseignée.'}</p>
          {slot&&patch&&nextArmor!==stats.ac&&<p>CA {stats.ac} → {nextArmor}</p>}
          {slot&&<button className="primary" disabled={!patch} onClick={()=>{if(patch)onChange(patch)}}>Équiper</button>}
          <details>
            <summary>Modifier l’objet</summary>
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
                <button onClick={()=>{if(confirm('Retirer cet objet du sac ?'))remove(index)}}>Retirer du sac</button>
              </div>
            </fieldset>
          </details>
        </details>;
      })}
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