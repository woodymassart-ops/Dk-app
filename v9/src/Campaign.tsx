import React,{useState} from 'react';
import {type Character} from './rules';
import {Collection} from './Collections';

type Journal=Character['journal'];
type JournalEntry=Journal[number];

export default function Campaign({character,onChange,confirmDelete}:{character:Character;onChange:(patch:Partial<Character>)=>void;confirmDelete:(title:string,run:()=>void)=>void}){
  const [title,setTitle]=useState(''),[text,setText]=useState(''),[query,setQuery]=useState('');
  const [editing,setEditing]=useState<number|null>(null);
  const journal=character.journal;
  const needle=query.trim().toLocaleLowerCase('fr');
  const currentDate=()=>new Date().toLocaleDateString('sv-SE');
  function clear(){
    setTitle('');
    setText('');
    setEditing(null);
  }
  function save(event:React.FormEvent){
    event.preventDefault();
    const name=title.trim();
    if(!name)return;
    const updated:JournalEntry={title:name,text,date:editing===null?currentDate():journal[editing].date};
    onChange({journal:editing===null?[updated,...journal]:journal.map((entry,i)=>i===editing?updated:entry)});
    clear();
  }
  function exportJournal(){
    const body=journal.map(entry=>'## '+entry.title+' ('+entry.date+')\n\n'+entry.text).join('\n\n');
    const blob=new Blob(['# Journal de Sigil\n\n'+body],{type:'text/markdown;charset=utf-8'});
    const url=URL.createObjectURL(blob),link=document.createElement('a');
    link.href=url;
    link.download='mordrim-journal.md';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <>
    <section>
      <h2>Journal de Sigil</h2>
      <form onSubmit={save}>
        <label>Titre<input value={title} onChange={event=>setTitle(event.target.value)} required/></label>
        <label>Notes<textarea value={text} onChange={event=>setText(event.target.value)}/></label>
        <button className="primary" type="submit">{editing===null?'Enregistrer':'Enregistrer les modifications'}</button>
        {editing!==null&&<button type="button" onClick={clear}>Annuler</button>}
      </form>
      <label>Rechercher dans le journal<input type="search" value={query} onChange={event=>setQuery(event.target.value)}/></label>
      <button disabled={journal.length===0} onClick={exportJournal}>Exporter le journal pour le MJ</button>
      {journal.map((entry,index)=>({entry,index})).filter(({entry})=>
        [entry.title,entry.text,entry.date].some(value=>value.toLocaleLowerCase('fr').includes(needle)),
      ).map(({entry,index})=><article className="entry" key={index}>
        <small>{entry.date}</small><h3>{entry.title}</h3><p>{entry.text}</p>
        <div className="row">
          <button onClick={()=>{setEditing(index);setTitle(entry.title);setText(entry.text)}}>Modifier</button>
          <button disabled={editing!==null} onClick={()=>confirmDelete(entry.title,()=>{
            onChange({journal:journal.filter((_,i)=>i!==index)});
          })}>Supprimer</button>
        </div>
      </article>)}
    </section>
    <div className="columns">
      <Collection title="Quêtes de campagne" entries={character.quests} onChange={quests=>onChange({quests})} numeric="Progression"/>
      <Collection title="Personnages rencontrés" entries={character.npcs} onChange={npcs=>onChange({npcs})} numeric="Relation"/>
      <Collection title="Factions" entries={character.factions} onChange={factions=>onChange({factions})} numeric="Réputation"/>
      <Collection title="Lieux" entries={character.places} onChange={places=>onChange({places})} numeric="Visites"/>
    </div>
  </>;
}
