import React,{useState} from 'react';

export type Entry={name:string;detail:string;value:number;image?:string;spellEffect?:string;turnOwner?:{kind:'caster'}|{kind:'target';name:string}};

export function Collection({id,title,entries,onChange,numeric='Valeur',illustrations=false}:{
  id?:string;
  title:string;
  entries:Entry[];
  onChange:(values:Entry[])=>void;
  numeric?:string;
  illustrations?:boolean;
}){
  const [name,setName]=useState(''),[detail,setDetail]=useState(''),[value,setValue]=useState(0);
  const [image,setImage]=useState<string|undefined>(),[imageError,setImageError]=useState(''),[imageBusy,setImageBusy]=useState(false);
  const [editing,setEditing]=useState<number|null>(null);
  function reset(){
    setName('');
    setDetail('');
    setValue(0);
    setEditing(null);
    setImage(undefined);
    setImageError('');
  }
  function save(event:React.FormEvent){
    event.preventDefault();
    if(!name.trim())return;
    const updated={name:name.trim(),detail,value,...(illustrations?{image}:{})};
    onChange(editing===null?[...entries,updated]:entries.map((entry,index)=>index===editing?{...entry,...updated}:entry));
    reset();
  }

  async function loadImage(file:File){
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10_000_000){
      setImageError('Image JPEG, PNG ou WebP de 10 Mo maximum.');
      return;
    }
    setImageBusy(true);
    setImageError('');
    try{
      const data=await new Promise<string>((resolve,reject)=>{
        const reader=new FileReader();
        reader.onload=()=>resolve(String(reader.result));
        reader.onerror=()=>reject(reader.error);
        reader.readAsDataURL(file);
      });
      const bitmap=new Image();
      bitmap.src=data;
      await bitmap.decode();
      const scale=Math.min(1,960/bitmap.width,720/bitmap.height);
      const canvas=document.createElement('canvas');
      canvas.width=Math.max(1,Math.round(bitmap.width*scale));
      canvas.height=Math.max(1,Math.round(bitmap.height*scale));
      const context=canvas.getContext('2d');
      if(!context)throw new Error();
      context.fillStyle='#15202c';
      context.fillRect(0,0,canvas.width,canvas.height);
      context.drawImage(bitmap,0,0,canvas.width,canvas.height);
      setImage(canvas.toDataURL('image/jpeg',.78));
    }catch{setImageError('Impossible de lire ce fichier image.')}
    finally{setImageBusy(false)}
  }

  return <section id={id} tabIndex={id?-1:undefined} className="collection">
    <h2>{title}</h2>
    <form onSubmit={save}>
      <div className="fields">
        <label>Nom<input value={name} onChange={event=>setName(event.target.value)} required/></label>
        <label>{numeric}<input type="number" value={value} onChange={event=>setValue(Number(event.target.value)||0)}/></label>
      </div>
      <label>Notes<textarea value={detail} onChange={event=>setDetail(event.target.value)}/></label>
      {illustrations&&<>
        <label>Illustration locale<input type="file" accept="image/png,image/jpeg,image/webp" disabled={imageBusy} onChange={event=>{
          const file=event.currentTarget.files?.[0];
          event.currentTarget.value='';
          if(file)void loadImage(file);
        }}/></label>
        {image&&<><img className="campaign-image" src={image} alt="Aperçu de l’illustration"/><button type="button" disabled={imageBusy} onClick={()=>setImage(undefined)}>Retirer l’illustration</button></>}
        {imageError&&<p role="status">{imageError}</p>}
      </>}
      <button className="primary" type="submit" disabled={!name.trim()||imageBusy}>{editing===null?'Ajouter':'Enregistrer'}</button>
      {editing!==null&&<button type="button" disabled={imageBusy} onClick={reset}>Annuler</button>}
    </form>
    {entries.map((entry,index)=><article id={id?id+'-entry-'+index:undefined} tabIndex={id?-1:undefined} className="entry" key={index}>
      <strong>{entry.name}</strong>
      <p>{entry.detail}</p>
      {illustrations&&entry.image?.startsWith('data:image/jpeg;base64,')&&<img className="campaign-image" loading="lazy" src={entry.image} alt={entry.name}/>}
      <label>{numeric}<input type="number" value={entry.value} disabled={editing!==null} onChange={event=>onChange(
        entries.map((item,itemIndex)=>itemIndex===index?{...item,value:Number(event.target.value)||0}:item),
      )}/></label>
      <div className="row">
        <button disabled={imageBusy} onClick={()=>{setEditing(index);setName(entry.name);setDetail(entry.detail);setValue(entry.value);setImage(entry.image)}}>Modifier</button>
        <button disabled={editing!==null} onClick={()=>onChange(entries.filter((_,itemIndex)=>itemIndex!==index))}>Retirer</button>
      </div>
    </article>)}
  </section>;
}
