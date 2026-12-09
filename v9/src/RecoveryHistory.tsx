import React,{useEffect,useState} from 'react';
import {newestRecovery,saveRecovery} from './automaticBackup';
import {parseBackup,replaceBackup} from './portableBackup';

export default function RecoveryHistory({disabled,confirmRestore}:{disabled:boolean;confirmRestore:(run:()=>Promise<void>)=>void}){
  const [backup,setBackup]=useState<Awaited<ReturnType<typeof newestRecovery>>>();
  const [status,setStatus]=useState('');
  function refresh(){
    void newestRecovery().then(setBackup).catch(()=>setStatus('Historique indisponible sur cet appareil.'));
  }
  useEffect(refresh,[]);
  function restore(){
    if(!backup)return;
    confirmRestore(async()=>{
      try{
        const values=parseBackup(backup.data);
        await saveRecovery(localStorage,true);
        replaceBackup(localStorage,values);
        window.location.reload();
      }catch{setStatus('La restauration a échoué. Les données actives sont conservées.')}
    });
  }
  return <section>
    <h2>Copies automatiques</h2>
    <p>{backup?'Derni\u00e8re copie : '+new Date(backup.date).toLocaleString('fr'):'Aucune copie automatique disponible.'}</p>
    <button onClick={refresh}>Actualiser</button>
    <button disabled={disabled||!backup} onClick={restore}>Restaurer la derni&egrave;re copie</button>
    {status&&<p role="status">{status}</p>}
  </section>;
}
