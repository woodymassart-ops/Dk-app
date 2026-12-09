import React,{useState} from 'react';

export type Entry={name:string;detail:string;value:number};

export function Collection({title,entries,onChange,numeric='Valeur'}:{
  title:string;
  entries:Entry[];
  onChange:(values:Entry[])=>void;
  numeric?:string;
}){
  const [name,setName]=useState(''),[detail,setDetail]=useState(''),[value,setValue]=useState(0);
  const [editing,setEditing]=useState<number|null>(null);
  function reset(){
    setName('');
    setDetail('');
    setValue(0);
    setEditing(null);
  }
  function save(event:React.FormEvent){
    event.preventDefault();
    if(!name.trim())return;
    const updated={name:name.trim(),detail,value};
    onChange(editing===null?[...entries,updated]:entries.map((entry,index)=>index===editing?{...entry,...updated}:entry));
    reset();
  }
  return <section className="collection">
    <h2>{title}</h2>
    <form onSubmit={save}>
      <div className="fields">
        <label>Nom<input value={name} onChange={event=>setName(event.target.value)} required/></label>
        <label>{numeric}<input type="number" value={value} onChange={event=>setValue(Number(event.target.value)||0)}/></label>
      </div>
      <label>Notes<textarea value={detail} onChange={event=>setDetail(event.target.value)}/></label>
      <button className="primary" type="submit" disabled={!name.trim()}>{editing===null?'Ajouter':'Enregistrer'}</button>
      {editing!==null&&<button type="button" onClick={reset}>Annuler</button>}
    </form>
    {entries.map((entry,index)=><article className="entry" key={index}>
      <strong>{entry.name}</strong>
      <p>{entry.detail}</p>
      <label>{numeric}<input type="number" value={entry.value} disabled={editing!==null} onChange={event=>onChange(
        entries.map((item,itemIndex)=>itemIndex===index?{...item,value:Number(event.target.value)||0}:item),
      )}/></label>
      <div className="row">
        <button onClick={()=>{setEditing(index);setName(entry.name);setDetail(entry.detail);setValue(entry.value)}}>Modifier</button>
        <button disabled={editing!==null} onClick={()=>onChange(entries.filter((_,itemIndex)=>itemIndex!==index))}>Retirer</button>
      </div>
    </article>)}
  </section>;
}
