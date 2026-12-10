import {useRef,useState} from 'react';
import {maxHealth,type Character} from './rules';

export default function HealthControl({character,onApply}:{character:Character;onApply:(value:number)=>void}){
  const dialog=useRef<HTMLDialogElement>(null);
  const [value,setValue]=useState('');
  const maximum=maxHealth(character);
  return <>
    <button className="hp" type="button" aria-label={`Modifier les PV, ${character.hp} sur ${maximum}`} onClick={()=>{
      setValue(String(character.hp));
      dialog.current?.showModal();
    }}>
      <span className="hp-fill" style={{width:100*character.hp/Math.max(1,maximum)+'%'}}/>
      <b>{character.hp} / {maximum} PV <span aria-hidden="true">✎</span></b>
    </button>
    <dialog ref={dialog} className="health-dialog" aria-labelledby="health-dialog-title">
      <form onSubmit={event=>{
        event.preventDefault();
        onApply(Number(value));
        dialog.current?.close();
      }}>
        <h2 id="health-dialog-title">Modifier les PV</h2>
        <label>PV actuels<input type="number" autoFocus required min={0} max={maximum} step={1} value={value} onChange={event=>setValue(event.target.value)}/></label>
        <p>Entre une valeur entre 0 et {maximum}. Les PV temporaires sont conservés.</p>
        <div className="row">
          <button type="button" onClick={()=>dialog.current?.close()}>Annuler</button>
          <button className="primary" type="submit">Appliquer</button>
        </div>
      </form>
    </dialog>
  </>;
}
