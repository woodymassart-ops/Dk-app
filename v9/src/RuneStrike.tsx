import React,{useState} from 'react';
import {type Character} from './rules';
import {deathCoilPool,type CoilTarget} from './runicCombat';

export default function RuneStrike({character,onConfirm}:{character:Character;onConfirm:(source:{slot:number;celestial:boolean;critical:boolean})=>void}){
  const [slot,setSlot]=useState(0),[hit,setHit]=useState(false),[celestial,setCelestial]=useState(false),[critical,setCritical]=useState(false);
  const available=slot===0?!character.freeRuneUsed:!character.spellSlotSpent&&character.slots[slot-1]>0;
  return <details>
    <summary>Rune Strike</summary>
    <p>Action bonus apr&egrave;s une touche en m&ecirc;l&eacute;e ou &agrave; mains nues. Choisis la ressource avant de lancer les d&eacute;s n&eacute;crotiques.</p>
    <label className="check"><input type="checkbox" checked={hit} onChange={event=>setHit(event.target.checked)}/> Confirmer la touche</label>
    <label className="check"><input type="checkbox" checked={celestial} onChange={event=>setCelestial(event.target.checked)}/> Cible c&eacute;leste</label>
    <label className="check"><input type="checkbox" checked={critical} onChange={event=>setCritical(event.target.checked)}/> Coup critique</label>
    <label>Ressource<select value={slot} onChange={event=>setSlot(Number(event.target.value))}>
      <option value="0">Runic Smite ({character.freeRuneUsed?'utilisé':'disponible'})</option>
      {character.slots.map((left,index)=><option key={index} value={index+1}>Emplacement {index+1} ({left} disponibles)</option>)}
    </select></label>
    <button className="primary" disabled={!hit||!available||character.bonus||character.level<2} onClick={()=>{
      onConfirm({slot,celestial,critical});
      setHit(false);
    }}>Lancer Rune Strike</button>
    {slot>0&&character.spellSlotSpent&&<p>Un emplacement a déjà été dépensé ce tour.</p>}
    {character.bonus&&<p>Action bonus consomm&eacute;e.</p>}
  </details>;
}

export function DeathCoil({character,onConfirm}:{character:Character;onConfirm:(count:number,target:CoilTarget)=>void}){
  const {remaining,perCast}=deathCoilPool(character);
  const [count,setCount]=useState(1),[target,setTarget]=useState<CoilTarget|''>('');
  return <details>
    <summary>Death Coil</summary>
    <p>{remaining} d8 disponibles. Action bonus, portée 60 pieds sur une cible visible. Confirme son jet de Constitution ou le soin d’un mort-vivant.</p>
    <label>Dés dépensés<input type="number" min="1" max={perCast} value={count} onChange={event=>setCount(+event.target.value)}/></label>
    <label>Résolution<select value={target} onChange={event=>setTarget(event.target.value as CoilTarget|'')}>
      <option value="">Choisir</option>
      <option value="failed">Dégâts : sauvegarde ratée</option>
      <option value="saved">Dégâts : sauvegarde réussie</option>
      <option value="self">Soin personnel</option>
      <option value="undead">Soin d’un autre mort-vivant</option>
    </select></label>
    <button className="primary" disabled={!target||character.bonus||count<1||count>perCast||!Number.isInteger(count)} onClick={()=>{
      if(!target)return;
      onConfirm(count,target);
      setTarget('');
    }}>Lancer Death Coil</button>
  </details>;
}
