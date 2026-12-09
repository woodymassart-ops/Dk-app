import {clamp,initial,mod,type Character} from './rules';
import {parseCharacter} from './characterStorage';

const legacySlots=[
  [2,0,0,0,0],[2,0,0,0,0],[3,0,0,0,0],[3,0,0,0,0],
  [4,2,0,0,0],[4,2,0,0,0],[4,3,0,0,0],[4,3,0,0,0],
  [4,3,2,0,0],[4,3,2,0,0],[4,3,3,0,0],[4,3,3,0,0],
  [4,3,3,1,0],[4,3,3,1,0],[4,3,3,2,0],[4,3,3,2,0],
  [4,3,3,3,1],[4,3,3,3,1],[4,3,3,3,2],[4,3,3,3,2],
];

function object(value:unknown):Record<string,unknown>{
  if(typeof value!=='object'||value===null||Array.isArray(value))throw new Error('Format invalide');
  return value as Record<string,unknown>;
}

function legacyNumber(value:unknown){
  if(typeof value==='number'&&Number.isFinite(value))return value;
  if(typeof value==='string'&&value.trim()!==''&&Number.isFinite(Number(value)))return Number(value);
  throw new Error('Valeur historique invalide');
}

export function readCharacterImport(raw:string):{character:Character;legacy:boolean}{
  const envelope=object(JSON.parse(raw));
  if(Array.isArray(envelope.slots))return {character:parseCharacter(raw),legacy:false};

  const source=envelope.format==='ebon-blade-backup-v1'
    ? object(JSON.parse(String(object(envelope.storage)['dk-sheet-v1'])))
    : envelope;
  const spent=object(source.spent);
  const c=initial();
  const level=legacyNumber(source.level);
  const maxSlots=legacySlots[level-1];
  if(!maxSlots||typeof source.name!=='string'||!Array.isArray(source.prepared)){
    throw new Error('Fiche historique invalide');
  }

  const pool=Math.max(1,1+mod(legacyNumber(source.CHA)));
  const coil=source.coil===undefined?0:clamp(legacyNumber(source.coil),0,pool);
  const v3=source.v3State===undefined?{}:object(source.v3State);
  const equipment=v3.equipment===undefined?{}:object(v3.equipment);
  const character={
    ...c,level,maxSlots,name:source.name,spec:source.spec,
    identity:{
      ancestry:source.race??c.identity.ancestry,background:source.background??'',
      faction:source.faction??'',fightingStyle:source.style??'',skills:source.skills??'',feats:source.feats??'',
    },
    sessionZero:{
      decisions:source.mjDecisions??'',gear:source.mjGear??'',relic:source.mjRelic??'',
      roleplay:source.mjRP??'',notes:source.ruleNotes??'',
    },
    hp:legacyNumber(source.hp),maxhp:legacyNumber(source.maxhp),ac:legacyNumber(source.ac),
    tempHp:source.temp===undefined?0:Math.max(0,legacyNumber(source.temp)),speed:legacyNumber(source.speed),movement:0,hitDice:0,
    freeRuneUsed:source.freeRune!==false,deathCoilSpent:pool-coil,channel:legacyNumber(source.channel),channelMax:level>=11?3:2,
    slots:maxSlots.map((count,i)=>count-Array.from({length:count},(_,j)=>Boolean(spent[i+'-'+j])).filter(Boolean).length),
    abilities:Object.fromEntries(Object.keys(c.abilities).map(key=>[key,legacyNumber(source[key])])),
    weapon:source.weapon,prepared:source.prepared,notes:source.notes,
    sound:v3.sound??c.sound,motion:v3.motion??c.motion,vibration:v3.vibration??c.vibration,
    diceMaterial:v3.diceTheme==='gold'?'Main d’argent':v3.diceTheme==='shadow'?'Obsidienne':c.diceMaterial,
    journal:v3.journal??c.journal,
    summons:Array.isArray(v3.summons)?v3.summons.map(summon=>({
      ...summon,hp:legacyNumber(summon.hp),max:legacyNumber(summon.max),ac:legacyNumber(summon.ac),
    })):c.summons,

    equipment:{...c.equipment,...equipment,Armure:equipment.Armure??source.armor??'',Arme:equipment.Arme??source.weapon},
  };
  return {character:parseCharacter(JSON.stringify(character)),legacy:true};
}
