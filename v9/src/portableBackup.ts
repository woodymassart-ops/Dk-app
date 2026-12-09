import {characterKey,parseCharacter} from './characterStorage';
import {profileKey,parseProfiles} from './profileStorage';

const allowed=new Set([characterKey,profileKey,'mordrim-builds-v1','mordrim-rail','dk-sheet-v1','mordrim-builds','ebon-v4-vault']);
const prefixes=[characterKey+'-backup-',characterKey+'-legacy-'];
const permitted=(key:string)=>allowed.has(key)||prefixes.some(prefix=>key.startsWith(prefix));
const format='mordrim-portable-v1';

export function snapshot(storage:Storage){
  const values:Record<string,string>={};
  for(let i=0;i<storage.length;i++){
    const name=storage.key(i);
    if(name===null||!permitted(name))continue;
    const value=storage.getItem(name);
    if(value!==null)values[name]=value;
  }
  return {format,date:new Date().toISOString(),values};
}

export function parseBackup(raw:string):Record<string,string>{
  const data=JSON.parse(raw);
  if(data?.format!==format||!data.values||typeof data.values!=='object'||Array.isArray(data.values)){
    throw new Error('Format inconnu.');
  }
  const values:Record<string,string>={};
  for(const [key,value] of Object.entries(data.values)){
    if(!permitted(key)||typeof value!=='string')throw new Error('Champ non valide.');
    if(key===characterKey)parseCharacter(value);
    if(key===profileKey)parseProfiles(value);
    if(key==='mordrim-builds-v1'&&!Array.isArray(JSON.parse(value)))throw new Error('Builds invalides.');
    if(key==='mordrim-rail'&&!['compact','full'].includes(value))throw new Error('Menu invalide.');
    values[key]=value;
  }
  if(!values[characterKey])throw new Error('Fiche absente.');
  return values;
}

export function replaceBackup(storage:Storage,values:Record<string,string>){
  const previous=snapshot(storage).values;
  const changed:string[]=[];
  try{
    for(const key of new Set([...Object.keys(previous),...Object.keys(values)])){
      if(Object.prototype.hasOwnProperty.call(values,key))storage.setItem(key,values[key]);
      else storage.removeItem(key);
      changed.push(key);
    }
  }catch(error){
    for(const key of changed.reverse()){
      if(Object.prototype.hasOwnProperty.call(previous,key))storage.setItem(key,previous[key]);
      else storage.removeItem(key);
    }
    throw error;
  }
}

export function downloadBackup(data:ReturnType<typeof snapshot>,filename:string){
  downloadJson(JSON.stringify(data,null,2),filename);
}

export function downloadJson(json:string,filename:string){
  const url=URL.createObjectURL(new Blob([json],{type:'application/json'}));
  const link=document.createElement('a');
  link.href=url;
  link.download=filename;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
