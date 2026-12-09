import {characterKey,parseCharacter,restoreCharacter} from './characterStorage';
import {readCharacterImport} from './legacyCharacter';
import type {Character} from './rules';

export const profileKey='mordrim-profiles-v1';

export type Profile={id:string;title:string;locked:boolean;character:Character};
export type Vault={active:string;profiles:Profile[];legacySources?:string[]};

export const newProfileId=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);

export function readProfiles(storage:Storage,character:Character):Vault{
  const raw=storage.getItem(profileKey);
  if(raw===null)return {active:'initial',profiles:[{id:'initial',title:character.name,locked:false,character}]};
  return parseProfiles(raw);
}

export function parseProfiles(raw:string):Vault{
  const vault=JSON.parse(raw) as Vault;
  const ids=new Set<string>();
  if(!Array.isArray(vault?.profiles)||typeof vault.active!=='string')throw new Error('Profils invalides.');
  const profiles=vault.profiles.map(profile=>{
    if(!profile||typeof profile.id!=='string'||ids.has(profile.id)||typeof profile.title!=='string'||typeof profile.locked!=='boolean'){
      throw new Error('Profil invalide.');
    }
    ids.add(profile.id);
    return {...profile,character:parseCharacter(JSON.stringify(profile.character))};
  });
  if(!ids.has(vault.active))throw new Error('Profil actif absent.');
  if(vault.legacySources!==undefined&&(!Array.isArray(vault.legacySources)||!vault.legacySources.every(source=>typeof source==='string')))throw new Error('Archives invalides.');
  return {active:vault.active,profiles,legacySources:vault.legacySources};
}

export function changeProfile(storage:Storage,vault:Vault,current:Character,id:string):{vault:Vault;character:Character}{
  const profile=vault.profiles.find(candidate=>candidate.id===id);
  if(!profile)throw new Error('Profil introuvable.');
  const updated={
    ...vault,
    active:id,
    profiles:vault.profiles.map(candidate=>candidate.id===vault.active?{...candidate,character:current}:candidate),
  };
  const existing=storage.getItem(characterKey);
  restoreCharacter(storage,profile.character);
  try{
    storage.setItem(profileKey,JSON.stringify(updated));
  }catch(error){
    if(existing===null)storage.removeItem(characterKey);
    else storage.setItem(characterKey,existing);
    throw error;
  }
  return {vault:updated,character:profile.character};
}

export function readLegacyProfiles(raw:string,vault:Vault):Vault{
  const input=JSON.parse(raw);
  if(input?.format!=='ebon-v4-vault'||!Array.isArray(input.vault?.profiles)||input.vault.profiles.length===0){
    throw new Error('Format du coffre V4 inconnu.');
  }
  const sources=vault.legacySources??[];
  if(sources.includes(raw))throw new Error('Ce coffre est déjà importé.');
  const profiles=input.vault.profiles.map((profile:Record<string,unknown>):Profile=>{
    if(!profile||typeof profile.name!=='string')throw new Error('Profil historique invalide.');
    const {character}=readCharacterImport(JSON.stringify(profile.sheet));
    return {
      id:newProfileId(),
      title:[profile.name,profile.title].filter(value=>typeof value==='string'&&value).join(' · '),
      locked:profile.locked===true,
      character,
    };
  });
  return {...vault,profiles:[...vault.profiles,...profiles],legacySources:[...sources,raw]};
}
