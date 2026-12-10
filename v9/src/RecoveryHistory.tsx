import React,{useEffect,useState} from 'react';
import {listRecoveries,saveRecovery} from './automaticBackup';
import {parseBackup,replaceBackup} from './portableBackup';

export default function RecoveryHistory({disabled,confirmRestore}:{disabled:boolean;confirmRestore:(run:()=>Promise<void>)=>void}){
  const [copies,setCopies]=useState<Awaited<ReturnType<typeof listRecoveries>>>([]);
  const [selected,setSelected]=useState('');
  const backup=copies.find(copy=>copy.id===selected)??copies[0];
  const [status,setStatus]=useState('');
  function refresh(){
    setStatus('');
    void listRecoveries().then(setCopies).catch(()=>setStatus('Historique indisponible sur cet appareil.'));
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
    <p>{copies[0]?'Derni\u00e8re copie : '+new Date(copies[0].date).toLocaleString('fr'):'Aucune copie automatique disponible.'}</p>
    {copies.length>1&&<label>Copie à restaurer<select value={backup?.id??''} onChange={event=>setSelected(event.target.value)} disabled={disabled}>
      {copies.map((copy,index)=><option key={copy.id} value={copy.id}>{index+1} · {new Date(copy.date).toLocaleString('fr')}</option>)}
    </select></label>}
    <button onClick={refresh}>Actualiser</button>
    <button disabled={disabled||!backup} onClick={restore}>{backup&&backup.id!==copies[0]?.id?'Restaurer la copie choisie':'Restaurer la dernière copie'}</button>
    {status&&<p role="status">{status}</p>}
  </section>;
}
