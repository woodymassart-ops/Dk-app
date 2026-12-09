/// <reference types="vite/client" />
import React,{useEffect,useRef,useState} from 'react';
import {getDocument,GlobalWorkerOptions,type PDFDocumentProxy} from 'pdfjs-dist';
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
GlobalWorkerOptions.workerSrc=worker;
declare global {
  interface Window {mordrimBooks?:{read:(id:'dnd'|'paladin')=>Promise<Uint8Array<ArrayBuffer>>}}
}

async function bundledBook(id:'dnd'|'paladin'){
  if(window.mordrimBooks)return new Blob([await window.mordrimBooks.read(id)],{type:'application/pdf'});
  const response=await fetch('./books/'+id+'.pdf');
  if(!response.ok)throw Error('PDF absent');
  return response.blob();
}
function db():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{const r=indexedDB.open('mordrim-library',1);r.onupgradeneeded=()=>r.result.createObjectStore('books');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function stored(key:string,file?:File):Promise<File|undefined>{const d=await db();try{return await new Promise((resolve,reject)=>{const t=d.transaction('books',file?'readwrite':'readonly');const s=t.objectStore('books');let value:File|undefined;const r=file?s.put(file,key):s.get(key);r.onsuccess=()=>{value=file||r.result};t.oncomplete=()=>resolve(value);t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error)})}finally{d.close()}}
const books=[{id:'wow',title:'World of Warcraft — Dungeons & Dragons',url:''},{id:'dnd',title:'D&D 2024 — Règles fondamentales',url:'https://www.dndbeyond.com/sources/dnd/br-2024'},{id:'paladin',title:'Paladin — D&D 2024',url:'https://www.dndbeyond.com/classes/2190881-paladin'}] as const;
type BookId = typeof books[number]['id'];

export default function Library({initialPage=10}:{initialPage?:number}){
  const [book,setBook]=useState<BookId>('wow');
  return <section className="library">
    <h2>Bibliothèque d’Azeroth</h2>
    <nav className="row library-links" aria-label="Ouvrages">
      {books.map(b=><button key={b.id} aria-pressed={book===b.id} onClick={()=>setBook(b.id)}>{b.title}</button>)}
    </nav>
    <BookReader key={book} book={book} initialPage={initialPage}/>
  </section>;
}

function BookReader({book,initialPage}:{book:BookId;initialPage:number}){const [doc,setDoc]=useState<PDFDocumentProxy|null>(null),[file,setFile]=useState<File|null>(null),[page,setPage]=useState(book==='wow'?initialPage:1),[zoom,setZoom]=useState(1),[status,setStatus]=useState(''),[width,setWidth]=useState(600);const canvas=useRef<HTMLCanvasElement>(null),wrap=useRef<HTMLDivElement>(null);
const importRequest=useRef<ReturnType<typeof getDocument> | undefined>(undefined);
const [importing,setImporting]=useState(false);
const fileChanged=useRef(false);
const mounted=useRef(true);
useEffect(()=>{
  mounted.current=true;
  return ()=>{
    mounted.current=false;
    const task=importRequest.current;
    importRequest.current=undefined;
    void task?.destroy();
  };
},[]);

async function importBook(candidate:File){
  setImporting(true);
  try{
    const data=await candidate.arrayBuffer();
    if(!mounted.current)return;
    const task=getDocument({data});
    importRequest.current=task;
    try{await task.promise}
    finally{
      if(importRequest.current===task){
        importRequest.current=undefined;
        await task.destroy();
      }
    }
    if(!mounted.current)return;
    await stored(book,candidate);
    if(!mounted.current)return;
    fileChanged.current=true;
    setFile(candidate);
  }catch{
    if(mounted.current)setStatus('Le PDF n’a pas pu être lu ou enregistré. L’ouvrage précédent est conservé.');
  }finally{
    if(mounted.current)setImporting(false);
  }
}
useEffect(()=>{let active=true;setFile(null);setDoc(null);setPage(book==='wow'?initialPage:1);setStatus('');(async()=>{let f:File|undefined;try{f=await stored(book)}catch{}if(!f&&book!=='wow'){try{const blob=await bundledBook(book);if(await blob.slice(0,5).text()!=='%PDF-')throw Error('PDF invalide');f=new File([blob],book==='dnd'?'D&D 2024 — SRD 5.2.1.pdf':'Paladin 2024 — SRD 5.2.1.pdf',{type:'application/pdf'})}catch{if(active)setStatus('PDF intégré indisponible dans cette compilation.')}}if(active&&!fileChanged.current&&f)setFile(f)})();return()=>{active=false}},[book,initialPage]);
useEffect(()=>{const el=wrap.current;if(!el)return;const obs=new ResizeObserver(()=>setWidth(Math.max(100,el.clientWidth-16)));obs.observe(el);return()=>obs.disconnect()},[]);
useEffect(()=>{if(!file)return;let active=true;let task:ReturnType<typeof getDocument>|undefined;setDoc(null);setStatus('Ouverture du PDF…');file.arrayBuffer().then(data=>{if(!active)return;task=getDocument({data});return task.promise}).then(d=>{if(d&&active){setDoc(d);setPage(p=>Math.max(1,Math.min(p,d.numPages)));setStatus('')}}).catch(()=>{if(active)setStatus('Impossible de lire ce PDF. Vérifie le fichier.')});return()=>{active=false;void task?.destroy()}},[file]);
useEffect(()=>{if(!doc||!canvas.current)return;let active=true;let render:ReturnType<Awaited<ReturnType<PDFDocumentProxy['getPage']>>['render']>|undefined;doc.getPage(page).then(p=>{if(!active||!canvas.current)return;const c=canvas.current,v=p.getViewport({scale:1}),scale=Math.min(3,Math.max(.15,width/v.width*zoom)),vp=p.getViewport({scale:scale*Math.min(2,devicePixelRatio||1)});c.width=Math.ceil(vp.width);c.height=Math.ceil(vp.height);c.style.width=Math.round(v.width*scale)+'px';c.style.height='auto';const ctx=c.getContext('2d');if(ctx){render=p.render({canvasContext:ctx,viewport:vp});return render.promise}}).catch(e=>{if(active&&e?.name!=='RenderingCancelledException')setStatus('Erreur de rendu de la page.')});return()=>{active=false;render?.cancel()}},[doc,page,zoom,width]);
return <> <p>Les annexes D&D 2024 et Paladin sont embarquées dans l’application (SRD 5.2.1, Wizards of the Coast, CC BY 4.0). Importe une fois ton exemplaire Warcraft pour le conserver sur cet appareil.</p>{book!=='wow'&&<small>Source : Wizards of the Coast LLC, SRD 5.2.1, licence CC BY 4.0. Annexe Paladin : extrait du SRD.</small>}{book==='paladin'&&<p>Vérifie avec le MJ quelles capacités du Paladin sont remplacées par le supplément Warcraft.</p>}<label>Importer ou remplacer le PDF<input type="file" accept="application/pdf,.pdf" disabled={importing} onChange={e=>{
  const candidate=e.currentTarget.files?.[0];
  e.currentTarget.value='';
  if(candidate)void importBook(candidate);
}}/></label><p role="status">{status}</p>{file&&<p>{file.name}</p>}{doc&&<>{book==='wow'&&<div className="row library-links">{[[10,'Death Knight'],[11,'Spécialisations'],[12,'Pouvoirs et sorts'],[13,'Sorts DK'],[14,'Suite des sorts']].map(([n,t])=><button key={n} onClick={()=>setPage(Math.min(doc.numPages,Number(n)))}>{t}</button>)}</div>}<div className="library-controls"><button disabled={page<=1} onClick={()=>setPage(p=>p-1)}>←</button><label>Page PDF<input type="number" min="1" max={doc.numPages} value={page} onChange={e=>setPage(Math.max(1,Math.min(doc.numPages,Number(e.target.value)||1)))}/></label><span>/ {doc.numPages}</span><button disabled={page>=doc.numPages} onClick={()=>setPage(p=>p+1)}>→</button><button aria-label="Dézoomer" onClick={()=>setZoom(z=>Math.max(.75,z-.25))}>−</button><button aria-label="Zoomer" onClick={()=>setZoom(z=>Math.min(3,z+.25))}>+</button></div></>}<div ref={wrap} className="library-page">{doc&&<canvas ref={canvas} aria-label={'Page '+page+' du PDF'}/>}</div></>}
