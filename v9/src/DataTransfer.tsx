import {characterKey,parseCharacter} from './characterStorage';
import {profileKey,parseProfiles} from './profileStorage';
import {buildsKey,parseBuilds} from './buildStorage';
import React,{useState} from 'react';
import {downloadJson,parseBackup,portableBackupFormat,replaceBackup,snapshot} from './portableBackup';
import {androidFiles,keepAndroidRecovery,recoveryKey,shareAndroidRecovery,shareTextFile} from './androidFiles';
import {decryptBackup,encryptBackup,encryptedBackupFormat} from './encryptedBackup';

const maxPortableBytes=20_000_000;

export default function DataTransfer({disabled,confirmRestore}:{disabled:boolean;confirmRestore:(description:string,run:()=>Promise<void>)=>void}){
  const [message,setMessage]=useState(''),[phrase,setPhrase]=useState(''),[encrypted,setEncrypted]=useState(true),[busy,setBusy]=useState(false);
  const supported=typeof crypto!=='undefined'&&!!crypto.subtle;
  async function exportFile(passphrase:string,filename:string,recovery=false){
    const backup=snapshot(localStorage);
    const extension=encrypted?'.mordrim':'.json';
    const raw=JSON.stringify(backup,null,2);
    const data=encrypted?await encryptBackup(raw,passphrase):raw;
    if(new Blob([data]).size>maxPortableBytes)throw new RangeError('portable-size');
    if(androidFiles){
      if(recovery)await keepAndroidRecovery(data,extension);
      else await shareTextFile(data,filename+extension);
    }else{
      downloadJson(data,filename+extension);
    }
  }

  async function exportCurrent(){
    setBusy(true);
    setMessage('');
    try{
      await exportFile(phrase,'mordrim-sauvegarde');
      setPhrase('');
      setMessage(androidFiles
        ? 'Partage terminé. Vérifie l’enregistrement du fichier dans l’application choisie.'
        : 'Téléchargement lancé. Conserve le fichier et sa phrase secrète pour la restauration.');
    }catch(error){setMessage(error instanceof RangeError&&error.message==='portable-size'?'La sauvegarde dépasse la limite de restauration de 20 Mo.':'Impossible de produire la sauvegarde.')}
    finally{setBusy(false)}
  }

  async function importFile(file:File){
    const passphrase=phrase;
    setBusy(true);
    setMessage('');
    try{
      if(file.size>maxPortableBytes){
        setMessage('Fichier trop volumineux. La limite d’import est de 20 Mo.');
        return;
      }
      const raw=await file.text();
      const format=JSON.parse(raw)?.format;
      if(format!==encryptedBackupFormat&&format!==portableBackupFormat){
        setMessage('Ce fichier ne contient pas une sauvegarde portable Mordrim.');
        return;
      }
      if(encrypted&&format===portableBackupFormat){
        setMessage('Ce fichier est un JSON non chiffré. Choisis ce format puis sélectionne à nouveau le fichier.');
        return;
      }
      if(!encrypted&&format===encryptedBackupFormat){
        setMessage('Ce fichier est chiffré. Choisis le format chiffré et saisis la phrase secrète.');
        return;
      }
      let contents;
      if(encrypted){
        let plain;
        try{plain=await decryptBackup(raw,passphrase)}
        catch{setMessage('Phrase secrète incorrecte ou fichier chiffré altéré.');return}
        contents=parseBackup(plain);
      }else contents=parseBackup(raw);
      const incoming=parseCharacter(contents[characterKey]);
      const profiles=contents[profileKey]?parseProfiles(contents[profileKey]).profiles.length:1;
      const builds=contents[buildsKey]?parseBuilds(contents[buildsKey]).length:0;
      const current=snapshot(localStorage).values[characterKey];
      let localName='fiche locale';
      if(current){
        try{localName=parseCharacter(current).name||localName}catch{}
      }
      const description='Fiche actuelle : '+localName+'. Fiche du fichier : '+incoming.name+' (niveau '+incoming.level+'). '+profiles+' profil(s) et '+builds+' build(s) dans le fichier.';
      const replacement=' Cette restauration remplace les fiches, les profils, les configurations et les préférences de cette installation. Une copie de secours est créée avant le remplacement.';
      confirmRestore(description+replacement,()=>restoreContents(contents,passphrase));
    }catch{setMessage('Impossible de lire cette sauvegarde. Sélectionne un export portable Mordrim valide.')}
    finally{setBusy(false)}
  }

  async function restoreContents(contents:Record<string,string>,passphrase:string){
    setBusy(true);
    try{
      await exportFile(passphrase,'mordrim-avant-restauration',true);
      replaceBackup(localStorage,contents);
      window.location.reload();
    }catch{setMessage('Restauration impossible. Les données précédentes ont été conservées.')}
    finally{setPhrase('');setBusy(false)}
  }

  return <section id="settings-transfer" tabIndex={-1}>
    <h2>Sauvegarde portable</h2>
    <p>Transfère les profils, fiches, builds et préférences avec le service ou le support de ton choix. Les PDF privés restent dans la bibliothèque de chaque appareil.</p>
    <label>Format<select disabled={busy||disabled} value={encrypted?'encrypted':'plain'} onChange={event=>{
      setPhrase('');
      setEncrypted(event.target.value==='encrypted');
    }}>
      <option value="encrypted">Fichier chiffré (Windows ↔ Android)</option>
      <option value="plain">JSON non chiffré</option>
    </select></label>
    {encrypted&&<label>Phrase secrète (12 caractères minimum pour un export)<input type="password" autoComplete="off" disabled={busy||disabled} value={phrase} onChange={event=>setPhrase(event.target.value)}/></label>}
    {encrypted&&!supported&&<p role="status">Le chiffrement est indisponible sur cet appareil.</p>}
    <button disabled={busy||disabled||(encrypted&&(!supported||phrase.length<12))} onClick={()=>void exportCurrent()}>Exporter la sauvegarde portable</button>
    <label>Restaurer une sauvegarde portable<input disabled={busy||disabled||(encrypted&&(!supported||!phrase))} type="file" accept={androidFiles?undefined:encrypted?'.mordrim,application/json':'.json,application/json'} onChange={event=>{
      const file=event.currentTarget.files?.[0];
      event.currentTarget.value='';
      if(file)void importFile(file);
    }}/></label>
    {androidFiles&&localStorage.getItem(recoveryKey)&&<button disabled={busy||disabled} onClick={()=>{
      setBusy(true);
      void shareAndroidRecovery().catch(()=>setMessage('Impossible de partager la copie de secours.')).finally(()=>setBusy(false));
    }}>Partager la dernière copie de secours</button>}
    {message&&<p role="status">{message}</p>}
  </section>;
}
