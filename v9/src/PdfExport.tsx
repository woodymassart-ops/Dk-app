import React,{useState} from 'react';
import {type Character} from './rules';
import {androidFiles,shareBinaryFile} from './androidFiles';

export default function PdfExport({character,disabled}:{character:Character;disabled:boolean}){
  const [busy,setBusy]=useState(false),[error,setError]=useState(false);
  async function produce(){
    setBusy(true);
    setError(false);
    try{
      const {characterPdf}=await import('./characterPdf');
      const bytes=await characterPdf(character);
      const blob=new Blob([Uint8Array.from(bytes).buffer],{type:'application/pdf'});
      const filename='mordrim-fiche.pdf';
      if(androidFiles){
        await shareBinaryFile(blob,filename);
      }else{
        const url=URL.createObjectURL(blob),link=document.createElement('a');
        link.href=url;
        link.download=filename;
        link.click();
        setTimeout(()=>URL.revokeObjectURL(url),2000);
      }
    }catch{setError(true)}
    finally{setBusy(false)}
  }
  return <>
    <button disabled={disabled||busy} onClick={()=>void produce()}>Exporter la fiche PDF</button>
    {error&&<p role="status">Impossible de cr&eacute;er la fiche PDF.</p>}
  </>;
}
