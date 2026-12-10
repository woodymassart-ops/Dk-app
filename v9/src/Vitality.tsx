import React,{useState} from 'react';
import {type Character} from './rules';
import {deathSave,hurt,type DamageResponse} from './vitalityRules';

export default function Vitality({character,amount,onAmountChange,onChange,onCorrect}:{character:Character;amount:number;onAmountChange:(amount:number)=>void;onChange:(c:Character)=>void;onCorrect:()=>void}){
  const [response,setResponse]=useState<DamageResponse>('normal'),[critical,setCritical]=useState(false),[result,setResult]=useState(10);
  const {death}=character;
  return <>
    <div className="combat-vitality-row">
      <label>Quantité de PV<input id="combat-damage" type="number" min="0" value={amount} onChange={event=>onAmountChange(Math.max(0,+event.target.value))}/></label>
      <button disabled={death.dead} onClick={()=>{onChange(hurt(character,amount,response,critical));setCritical(false)}}>D&eacute;g&acirc;ts</button>
    </div>
    <details>
      <summary>R&eacute;sistance, immunit&eacute; et critique</summary>
      <label>Calcul des d&eacute;g&acirc;ts<select value={response} onChange={event=>setResponse(event.target.value as DamageResponse)}>
        <option value="normal">D&eacute;g&acirc;ts normaux</option>
        <option value="resistance">R&eacute;sistance</option>
        <option value="immunity">Immunit&eacute;</option>
        <option value="vulnerability">Vuln&eacute;rabilit&eacute;</option>
      </select></label>
      <label className="check"><input type="checkbox" checked={critical} onChange={event=>setCritical(event.target.checked)}/> D&eacute;g&acirc;ts d'un coup critique</label>
    </details>
    {character.hp===0&&<div className="entry">
      <h3>Sauvegardes contre la mort</h3>
      {death.dead?<><p>Mort</p><button onClick={onCorrect}>Intervention du MJ</button></>:death.stable?<p>Stable &agrave; 0 PV</p>:<>
        <p>{death.successes} r&eacute;ussite(s), {death.failures} &eacute;chec(s)</p>
        <label>R&eacute;sultat du d20<input type="number" min="1" max="20" value={result} onChange={event=>setResult(+event.target.value)}/></label>
        <button disabled={!Number.isInteger(result)||result<1||result>20} onClick={()=>onChange(deathSave(character,result))}>Appliquer la sauvegarde</button>
      </>}
    </div>}
  </>;
}
