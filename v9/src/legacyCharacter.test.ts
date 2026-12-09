import {describe,expect,it} from 'vitest';
import {initial} from './rules';
import {readCharacterImport} from './legacyCharacter';

const v2={
  name:'Mordrim',level:'6',spec:'Blood',hp:'12',maxhp:'64',ac:'18',speed:'30',channel:'1',
  FOR:'18',DEX:'8',CON:'14',INT:'8',SAG:'10',CHA:'16',
  spent:{'0-0':true,'0-2':true,'1-0':true},prepared:['Bless'],weapon:'Aureombre',notes:'Sigil',
};

describe('character import',()=>{
  it('preserves current fields and resources',()=>{
    const character={...initial(),slots:[0,0,0,0,0],hp:0,journal:[{title:'Sigil',text:'Chronique',date:'2026-12-09'}]};
    expect(readCharacterImport(JSON.stringify(character))).toEqual({character,legacy:false});
  });

  it.each([v2,{format:'ebon-blade-backup-v1',storage:{'dk-sheet-v1':JSON.stringify(v2)}}])(
    'transfers legacy resources without granting missing uses',
    source=>{
      const result=readCharacterImport(JSON.stringify(source));
      expect(result.legacy).toBe(true);
      expect(result.character).toMatchObject({
        level:6,hp:12,maxhp:64,channel:1,maxSlots:[4,2,0,0,0],slots:[2,1,0,0,0],hitDice:0,movement:0,
        weapon:'Aureombre',prepared:['Bless'],notes:'Sigil',
      });
    },
  );

  it('rejects invalid current or legacy data',()=>{
    expect(()=>readCharacterImport(JSON.stringify({...initial(),journal:[null]}))).toThrow();
    expect(()=>readCharacterImport(JSON.stringify({...v2,channel:'invalide'}))).toThrow();
  });
});

it('retains journal, equipment, invocations and animation preferences from V3',()=>{
  const result=readCharacterImport(JSON.stringify({...v2,armor:'plate',v3State:{
    motion:false,sound:true,vibration:true,diceTheme:'shadow',
    equipment:{Relique:'Aureombre'},journal:[{title:'Sigil',text:'Rencontre',date:'2026-12-09',kind:'Session'}],
    summons:[{name:'Esprit',hp:'5',max:'8',ac:'10',notes:'MJ'}],
  }}));
  expect(result.character).toMatchObject({
    motion:false,sound:true,vibration:true,diceMaterial:'Obsidienne',
    equipment:{Relique:'Aureombre',Armure:'plate'},journal:[{title:'Sigil',kind:'Session'}],
    summons:[{name:'Esprit',hp:5,max:8,ac:10,notes:'MJ'}],
  });
});
