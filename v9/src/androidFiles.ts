import {Capacitor} from '@capacitor/core';
import {Directory,Encoding,Filesystem} from '@capacitor/filesystem';
import {Share} from '@capacitor/share';

export const androidFiles=Capacitor.getPlatform()==='android';
export const recoveryKey='mordrim-recovery-file';

async function shareFile(data:string,filename:string,encoding?:Encoding){
  const path='shares/'+Date.now()+'/'+filename;
  const result=await Filesystem.writeFile({path,data,directory:Directory.Cache,encoding,recursive:true});
  await Share.share({title:filename,files:[result.uri]});
}

export async function keepAndroidRecovery(data:string,extension:string){
  const filename='mordrim-avant-restauration-'+Date.now()+extension;
  await Filesystem.writeFile({path:filename,data,directory:Directory.Data,encoding:Encoding.UTF8});
  localStorage.setItem(recoveryKey,filename);
}

export async function shareAndroidRecovery(){
  const filename=localStorage.getItem(recoveryKey);
  if(!filename||!/^mordrim-avant-restauration-\d+\.(mordrim|json)$/.test(filename)){
    throw new Error('Sauvegarde introuvable.');
  }
  const result=await Filesystem.readFile({path:filename,directory:Directory.Data,encoding:Encoding.UTF8});
  if(typeof result.data!=='string')throw new Error('Sauvegarde illisible.');
  await shareTextFile(result.data,filename);
}

export function shareTextFile(data:string,filename:string){
  return shareFile(data,filename,Encoding.UTF8);
}

export async function shareBinaryFile(blob:Blob,filename:string){
  const data=await new Promise<string>((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(String(reader.result).split(',',2)[1]);
    reader.onerror=()=>reject(reader.error);
    reader.readAsDataURL(blob);
  });
  await shareFile(data,filename);
}
