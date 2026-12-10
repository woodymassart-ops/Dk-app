import React from 'react';
import {androidFiles,shareTextFile} from './androidFiles';
import {type Character,type SessionZero} from './rules';

const fields:Record<keyof SessionZero,string>={
  decisions:'D\u00e9cisions et r\u00e8gles maison',
  gear:'\u00c9quipement initial valid\u00e9',
  relic:'Propri\u00e9t\u00e9s approuv\u00e9es d\u2019Aur\u00e9ombre',
  roleplay:'Accords narratifs et limites RP',
  notes:'Conditions de progression et de repos',
};

export default function GameGuide({character,onChange,openLibrary}:{character:Character;onChange:(session:SessionZero)=>void;openLibrary:()=>void}){
  const [message,setMessage]=React.useState('');
  async function exportNotes(){
    const body=[...Object.entries(fields)].map(([key,title])=>'## '+title+'\n\n'+character.sessionZero[key as keyof SessionZero]).join('\n\n');
    const data='# Session z\u00e9ro - '+character.name+'\n\n'+body,filename='mordrim-session-zero.md';
    try{
      if(androidFiles){await shareTextFile(data,filename);return}
      const url=URL.createObjectURL(new Blob([data],{type:'text/markdown;charset=utf-8'}));
      const link=document.createElement('a');
      link.href=url;
      link.download=filename;
      link.click();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
    }catch{setMessage('Impossible de partager le dossier.')}
  }

  return <section>
    <h2>Guide de jeu</h2>
    <details>
      <summary>Avant, pendant et apr&egrave;s la session</summary>
      <ol>
        <li>V&eacute;rifier la fiche, l'&eacute;quipement, les sorts et les d&eacute;cisions du MJ.</li>
        <li>Indiquer la cible et l'action. Faire confirmer une touche avant d'appliquer un pouvoir conditionn&eacute; par celle-ci.</li>
        <li>Consigner les ressources, les indices et le butin. Exporter une sauvegarde apr&egrave;s la session.</li>
      </ol>
      <button onClick={openLibrary}>Voir les r&eacute;f&eacute;rences dans la biblioth&egrave;que</button>
    </details>
    <details>
      <summary>Session z&eacute;ro et dossier du MJ</summary>
      <p>Points &agrave; valider ensemble. Garde les r&eacute;v&eacute;lations confidentielles du MJ dans ses propres notes.</p>
      {(Object.keys(fields) as (keyof SessionZero)[]).map(key=><label key={key}>{fields[key]}
        <textarea value={character.sessionZero[key]} onChange={event=>onChange({...character.sessionZero,[key]:event.target.value})}/>
      </label>)}
      <button onClick={()=>void exportNotes()}>Exporter le dossier du MJ</button>
      {message&&<p role="status">{message}</p>}
    </details>
  </section>;
}
