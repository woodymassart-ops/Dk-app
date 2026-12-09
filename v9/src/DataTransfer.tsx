import React,{useState} from 'react';
import {downloadBackup,downloadJson,parseBackup,replaceBackup,snapshot} from './portableBackup';
import {decryptBackup,encryptBackup} from './encryptedBackup';

export default function DataTransfer({disabled,confirmRestore}:{disabled:boolean;confirmRestore:(run:()=>Promise<void>)=>void}){
  const [message,setMessage]=useState(''),[phrase,setPhrase]=useState(''),[encrypted,setEncrypted]=useState(true),[busy,setBusy]=useState(false);
  const supported=typeof crypto!=='undefined'&&!!crypto.subtle;
  async function exportFile(passphrase:string,filename:string){
    const backup=snapshot(localStorage);
    if(encrypted){
      const data=await encryptBackup(JSON.stringify(backup),passphrase);
      downloadJson(data,filename+'.mordrim');
    }else{
      downloadBackup(backup,filename+'.json');
    }
  }

  async function exportCurrent(){
    setBusy(true);
    setMessage('');
    try{
      await exportFile(phrase,'mordrim-sauvegarde');
      setPhrase('');
    }catch{setMessage('Impossible de produire la sauvegarde.')}
    finally{setBusy(false)}
  }

  async function importFile(file:File){
    const passphrase=phrase;
    setBusy(true);
    setMessage('');
    try{
      if(file.size>20_000_000)throw new Error();
      const raw=await file.text();
      const contents=parseBackup(encrypted?await decryptBackup(raw,passphrase):raw);
      confirmRestore(()=>restoreContents(contents,passphrase));
    }catch{setMessage('Fichier invalide ou phrase secrète incorrecte.')}
    finally{setBusy(false)}
  }

  async function restoreContents(contents:Record<string,string>,passphrase:string){
    setBusy(true);
    try{
      await exportFile(passphrase,'mordrim-avant-restauration');
      replaceBackup(localStorage,contents);
      window.location.reload();
    }catch{setMessage('Restauration impossible. Les données précédentes ont été conservées.')}
    finally{setPhrase('');setBusy(false)}
  }

  return <section>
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
    <label>Restaurer une sauvegarde portable<input disabled={busy||disabled||(encrypted&&(!supported||!phrase))} type="file" accept={encrypted?'.mordrim,application/json':'.json,application/json'} onChange={event=>{
      const file=event.currentTarget.files?.[0];
      event.currentTarget.value='';
      if(file)void importFile(file);
    }}/></label>
    {message&&<p role="status">{message}</p>}
  </section>;
}
