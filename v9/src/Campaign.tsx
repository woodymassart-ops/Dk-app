import {androidFiles,shareTextFile} from './androidFiles';
import React,{useState} from 'react';
import {type Character} from './rules';
import {Collection} from './Collections';

type Journal=Character['journal'];
type JournalEntry=Journal[number];
const searchable=(text:string)=>text.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLocaleLowerCase('fr').trim();

export default function Campaign({character,onChange,confirmDelete}:{character:Character;onChange:(patch:Partial<Character>)=>void;confirmDelete:(title:string,run:()=>void)=>void}){
  const [title,setTitle]=useState(''),[text,setText]=useState(''),[query,setQuery]=useState('');
  const [campaignQuery,setCampaignQuery]=useState('');
  const [exporting,setExporting]=useState(false),[exportMessage,setExportMessage]=useState('');
  const [kind,setKind]=useState(''),[date,setDate]=useState('');
  const [editing,setEditing]=useState<number|null>(null);
  const journal=character.journal;
  const needle=searchable(query);
  const campaignNeedle=searchable(campaignQuery);
  const groups=[
    {label:'Quêtes',section:'campaign-quests',metric:'Progression',entries:character.quests},
    {label:'PNJ',section:'campaign-people',metric:'Relation',entries:character.npcs},
    {label:'Factions',section:'campaign-factions',metric:'Réputation',entries:character.factions},
    {label:'Lieux et cartes',section:'campaign-places',metric:'Visites',entries:character.places},
  ];
  const results=campaignNeedle?[
    ...journal.flatMap((entry,index)=>searchable(entry.title+' '+entry.text+' '+(entry.kind??'')).includes(campaignNeedle)
      ? [{name:entry.title,section:'campaign-journal',target:'campaign-journal-entry-'+index,group:'Journal'}]:[]),
    ...groups.flatMap(group=>group.entries.flatMap((entry,index)=>searchable(entry.name+' '+entry.detail).includes(campaignNeedle)
      ? [{name:entry.name,section:group.section,target:group.section+'-entry-'+index,group:group.label}]:[])),
  ]:[];

  const currentDate=()=>new Date().toLocaleDateString('sv-SE');
  function clear(){
    setTitle('');
    setText('');
    setEditing(null);
    setKind('');
    setDate('');
  }
  function save(event:React.FormEvent){
    event.preventDefault();
    const name=title.trim();
    if(!name)return;
    const updated:JournalEntry={title:name,text,date:date||currentDate(),kind:kind.trim()||undefined};
    onChange({journal:editing===null?[updated,...journal]:journal.map((entry,i)=>i===editing?updated:entry)});
    clear();
  }
  const hasContent=journal.length>0||groups.some(group=>group.entries.length>0);
  function journalMarkdown(){
    const body=journal.map(entry=>'## '+entry.title+' ('+entry.date+(entry.kind?' - '+entry.kind:'')+')\n\n'+entry.text).join('\n\n');
    const extras=groups.filter(group=>group.entries.length>0).map(group=>'## '+(group.section==='campaign-people'?'Personnages':group.label)+'\n\n'+group.entries.map(entry=>
      '- '+entry.name+' ('+group.metric+' : '+entry.value+')'+(entry.detail?' : '+entry.detail:''),
    ).join('\n'));
    return '# Journal de Sigil\n\n'+[body,...extras].filter(Boolean).join('\n\n');
  }
  async function copyJournal(){
    setExportMessage('');
    try{
      await navigator.clipboard.writeText(journalMarkdown());
      setExportMessage('Journal copié. Tu peux le coller dans Discord.');
    }catch{setExportMessage('Copie indisponible. Utilise l’export du journal pour récupérer le fichier Markdown.')}
  }
  async function exportJournal(){
    setExportMessage('');
    const markdown=journalMarkdown();
    if(androidFiles){
      setExporting(true);
      try{await shareTextFile(markdown,'mordrim-journal.md')}
      catch{setExportMessage('Le partage du journal n’a pas abouti.')}
      finally{setExporting(false)}
      return;
    }
    const blob=new Blob([markdown],{type:'text/markdown;charset=utf-8'});
    const url=URL.createObjectURL(blob),link=document.createElement('a');
    link.href=url;
    link.download='mordrim-journal.md';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <>
    <nav className="section-links" aria-label="Rubriques de la campagne">
      <a href="#campaign-journal">Journal</a><a href="#campaign-quests">Quêtes</a><a href="#campaign-people">PNJ</a><a href="#campaign-factions">Factions</a><a href="#campaign-places">Lieux et cartes</a>
    </nav>
    <section>
      <h2>Recherche dans la campagne</h2>
      <label>Rechercher dans toute la campagne<input type="search" value={campaignQuery} onChange={event=>setCampaignQuery(event.target.value)} placeholder="Nom, lieu ou mot-clé"/></label>
      {campaignNeedle&&<>
        <p role="status">{results.length===0?'Aucun résultat':results.length+' résultat(s)'+(results.length>12?' · 12 premiers affichés':'')}</p>
        <ul>{results.slice(0,12).map((result,index)=><li key={index}><a href={'#'+result.target} onClick={result.section==='campaign-journal'?()=>setQuery(''):undefined}>{result.name} · {result.group}</a></li>)}</ul>
      </>}
    </section>
    <section id="campaign-journal"  tabIndex={-1}>
      <h2>Journal de Sigil</h2>
      <form onSubmit={save}>
        <label>Titre<input value={title} onChange={event=>setTitle(event.target.value)} required/></label>
        <div className="fields"><label>Date<input type="date" value={date} onChange={event=>setDate(event.target.value)}/></label><label>Catégorie<input value={kind} onChange={event=>setKind(event.target.value)}/></label></div>
        <label>Notes<textarea value={text} onChange={event=>setText(event.target.value)}/></label>
        <button className="primary" type="submit">{editing===null?'Enregistrer':'Enregistrer les modifications'}</button>
        {editing!==null&&<button type="button" onClick={clear}>Annuler</button>}
      </form>
      <label>Rechercher dans le journal<input type="search" value={query} onChange={event=>setQuery(event.target.value)}/></label>
      <div className="row">
        <button disabled={exporting||!hasContent} onClick={()=>void exportJournal()}>Exporter le journal pour le MJ</button>
        <button disabled={!hasContent} onClick={()=>void copyJournal()}>Copier pour Discord</button>
      </div>
      {exportMessage&&<p role="status">{exportMessage}</p>}
      {journal.map((entry,index)=>({entry,index})).filter(({entry})=>
        [entry.title,entry.text,entry.date,entry.kind??''].some(value=>searchable(value).includes(needle)),
      ).map(({entry,index})=><article id={'campaign-journal-entry-'+index} tabIndex={-1} className="entry" key={index}>
        <small>{entry.date}{entry.kind?' · '+entry.kind:''}</small><h3>{entry.title}</h3><p>{entry.text}</p>
        <div className="row">
          <button onClick={()=>{setEditing(index);setTitle(entry.title);setText(entry.text);setDate(entry.date);setKind(entry.kind??'')}}>Modifier</button>
          <button disabled={editing!==null} onClick={()=>confirmDelete(entry.title,()=>{
            onChange({journal:journal.filter((_,i)=>i!==index)});
          })}>Supprimer</button>
        </div>
      </article>)}
    </section>
    <div className="columns">
      <Collection id="campaign-quests" title="Quêtes de campagne" entries={character.quests} onChange={quests=>onChange({quests})} numeric="Progression"/>
      <Collection id="campaign-people" title="Personnages rencontrés" illustrations entries={character.npcs} onChange={npcs=>onChange({npcs})} numeric="Relation"/>
      <Collection id="campaign-factions" title="Factions" entries={character.factions} onChange={factions=>onChange({factions})} numeric="Réputation"/>
      <Collection id="campaign-places" title="Lieux et cartes" illustrations entries={character.places} onChange={places=>onChange({places})} numeric="Visites"/>
    </div>
  </>;
}
