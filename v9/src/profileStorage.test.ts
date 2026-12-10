import {expect,test} from 'vitest';
import {initial} from './rules';
import {readLegacyProfiles} from './profileStorage';

test('legacy vault import appends profiles and retains all source fields in its archive',()=>{
  const character=initial();
  const active={id:'active',title:'Mordrim',locked:false,character};
  const existing={active:active.id,profiles:[active]};
  const raw=JSON.stringify({
    format:'ebon-v4-vault',
    vault:{active:'old',profiles:[{id:'old',name:'Mordrim V4',title:'Sigil',locked:true,sheet:character,extra:{quests:[{name:'Fragments'}]}}],archives:[{id:'past'}]},
  });
  const result=readLegacyProfiles(raw,existing);
  expect(result.active).toBe(active.id);
  expect(result.profiles[0]).toBe(active);
  expect(result.profiles[1]).toMatchObject({title:'Mordrim V4 \u00b7 Sigil',locked:true,character:{...character,quests:[{name:'Fragments',value:0,detail:''}]}});
  expect(result.legacySources).toEqual([raw]);
  expect(()=>readLegacyProfiles(raw,result)).toThrow();
});

test('legacy vault import validates all profiles before returning data',()=>{
  const character=initial();
  const existing={active:'active',profiles:[{id:'active',title:'Mordrim',locked:false,character}]};
  const raw=JSON.stringify({format:'ebon-v4-vault',vault:{profiles:[{name:'Old',sheet:character},{name:'Corrupt',sheet:{}}]}});
  expect(()=>readLegacyProfiles(raw,existing)).toThrow();
  expect(existing.profiles).toHaveLength(1);
});
