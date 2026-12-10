import React,{useState} from 'react';
import {initial,type Character} from './rules';
import {newProfileId,type Vault} from './profileStorage';

export default function Profiles({vault,character,onSwitch,onChange,onLegacyImport}:{vault:Vault;character:Character;onSwitch:(id:string)=>void;onChange:(vault:Vault)=>void;onLegacyImport:(file:File)=>void}){
  const [title,setTitle]=useState('');
  function add(copy:boolean){
    const name=title.trim();
    if(!name)return;
    const profile={id:newProfileId(),title:name,locked:false,character:{...(copy?character:initial()),name}};
    onChange({...vault,profiles:[...vault.profiles,profile]});
    setTitle('');
  }
  const active=vault.profiles.find(profile=>profile.id===vault.active)!;
  return <section>
    <h2>Profils de personnage</h2>
    <label>Profil actif<select aria-label="Profil actif" value={vault.active} onChange={event=>onSwitch(event.target.value)}>
      {vault.profiles.map(profile=><option key={profile.id} value={profile.id}>{profile.title}</option>)}
    </select></label>
    <div className="profile-actions">
      <label>Nom du profil<input value={title} onChange={event=>setTitle(event.target.value)}/></label>
      <button disabled={!title.trim()} onClick={()=>add(false)}>Nouveau profil</button>
      <button disabled={!title.trim()} onClick={()=>add(true)}>Dupliquer la fiche</button>
    </div>
    <label className="check"><input type="checkbox" checked={active.locked} onChange={event=>onChange({
      ...vault,profiles:vault.profiles.map(profile=>profile.id===active.id?{...profile,locked:event.target.checked}:profile),
    })}/> Verrouiller les changements de configuration</label>
    <details>
      <summary>Archives V4</summary>
      <p>Les fiches seront ajoutées aux profils existants. L’archive source conserve les portraits, les collections et les points de restauration historiques.</p>
      <label>Importer un coffre V4<input type="file" accept=".json,application/json" onChange={event=>{
        const file=event.currentTarget.files?.[0];
        event.currentTarget.value='';
        if(file)onLegacyImport(file);
      }}/></label>
      {(vault.legacySources??[]).map((source,index)=><button key={index} onClick={()=>{
        const url=URL.createObjectURL(new Blob([source],{type:'application/json'}));
        const link=document.createElement('a');
        link.href=url;
        link.download='mordrim-coffre-v4-'+(index+1)+'.json';
        link.click();
        setTimeout(()=>URL.revokeObjectURL(url),1000);
      }}>Exporter l’archive source {index+1}</button>)}
    </details>
  </section>;
}
