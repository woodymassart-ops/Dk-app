import {initial,type Character} from './rules';
import {parseCharacter} from './characterStorage';

export const buildsKey='mordrim-builds-v1';
export type Build=Pick<Character,'level'|'spec'|'maxhp'|'ac'|'abilities'|'weapon'|'equipment'|'maxSlots'|'prepared'|'channelMax'>&Partial<Pick<Character,'identity'>>;
export type SavedBuild={name:string;build:Build};

export function buildSnapshot(c:Character):Build{
  const {level,spec,maxhp,ac,abilities,weapon,equipment,maxSlots,prepared,channelMax,identity}=c;
  return {level,spec,maxhp,ac,abilities,weapon,equipment,maxSlots,prepared,channelMax,identity};
}

export function parseBuilds(raw:string):SavedBuild[]{
  const saved:unknown=JSON.parse(raw);
  if(!Array.isArray(saved))throw new Error('Format de builds invalide.');
  return saved.map(value=>{
    const build:unknown=value?.build;
    if(typeof value?.name!=='string'||!build||typeof build!=='object'||Array.isArray(build)){
      throw new Error('Configuration invalide.');
    }
    const input=build as Record<string,unknown>;
    for(const key of ['level','spec','maxhp','ac','abilities','weapon','equipment','maxSlots','prepared','channelMax']){
      if(!Object.prototype.hasOwnProperty.call(input,key))throw new Error('Configuration incomplète.');
    }
    const {level,spec,maxhp,ac,abilities,weapon,equipment,maxSlots,prepared,channelMax,identity}=input;
    const c=parseCharacter(JSON.stringify({
      ...initial(),hp:0,level,spec,maxhp,ac,abilities,weapon,equipment,maxSlots,prepared,channelMax,
      ...(identity===undefined?{}:{identity}),
    }));
    const clean=buildSnapshot(c);
    if(identity===undefined)delete clean.identity;
    return {name:value.name,build:clean};
  });
}
