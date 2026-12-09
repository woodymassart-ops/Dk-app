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
    const extra=profile.extra&&typeof profile.extra==='object'?profile.extra as Record<string,unknown>:{};
    const material=extra.material;
    if(typeof material==='string'&&material)character.diceMaterial=material;
    if(typeof extra.round==='number'&&Number.isInteger(extra.round)&&extra.round>0)character.round=extra.round;
    const entries=(key:string,map:(entry:Record<string,unknown>)=>{name:string;value:number;detail:string})=>{
      const list=extra[key];
      return !Array.isArray(list)?undefined:list.flatMap(entry=>
        entry&&typeof entry.name==='string'?map(entry):[],
      );
    };
    const number=(value:unknown)=>typeof value==='number'&&Number.isFinite(value)?value:0;
    const text=(...values:unknown[])=>values.filter(value=>typeof value==='string'&&value).join(' - ');
    character.effects=entries('effects',e=>({name:String(e.name),detail:text(e.notes),value:number(e.rounds)}))??character.effects;
    character.fighters=entries('fighters',e=>({name:String(e.name),detail:text(e.side,'PV : '+number(e.hp),'CA : '+number(e.ac)),value:number(e.initiative)}))??character.fighters;
    character.quests=entries('quests',e=>({name:String(e.name),detail:text(e.status,e.notes),value:0}))??character.quests;
    character.abilitiesCustom=entries('abilities',e=>({name:String(e.name),detail:text(e.cost,e.notes),value:0}))??character.abilitiesCustom;
    const items=extra.items;
    if(Array.isArray(items))character.items=items.flatMap(item=>item&&typeof item.name==='string'?{
      name:item.name,detail:text(item.notes),value:1,bonus:text(item.bonus),
    }:[]);

    return {
      id:newProfileId(),
      title:[profile.name,profile.title].filter(value=>typeof value==='string'&&value).join(' · '),
      locked:profile.locked===true,
      character,
    };
  });
  return {...vault,profiles:[...vault.profiles,...profiles],legacySources:[...sources,raw]};
}
