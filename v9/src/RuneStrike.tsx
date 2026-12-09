import React,{useState} from 'react';
import {type Character} from './rules';

export default function RuneStrike({character,onConfirm}:{character:Character;onConfirm:(source:{slot:number;celestial:boolean;critical:boolean})=>void}){
  const [slot,setSlot]=useState(0),[hit,setHit]=useState(false),[celestial,setCelestial]=useState(false),[critical,setCritical]=useState(false);
  const available=slot===0?!character.freeRuneUsed:character.slots[slot-1]>0;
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
    {character.bonus&&<p>Action bonus consomm&eacute;e.</p>}
  </details>;
}
