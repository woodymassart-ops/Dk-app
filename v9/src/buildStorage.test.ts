import {expect,test} from 'vitest';
import {initial} from './rules';
import {buildSnapshot,parseBuilds} from './buildStorage';

test('saved configurations preserve the old schema and cannot overwrite campaign data',()=>{
  const base=buildSnapshot(initial());
  const {identity,...old}=base;
  const raw=JSON.stringify([{name:'Historique',build:{...old,journal:[{title:'Injected'}],items:[],hp:999,channel:99}}]);
  const [saved]=parseBuilds(raw);
  expect(saved).toEqual({name:'Historique',build:old});
  expect(saved.build).not.toHaveProperty('journal');
  expect(saved.build).not.toHaveProperty('hp');
});

test('rejects a damaged collection instead of silently discarding valid builds',()=>{
  const good={name:'Valide',build:buildSnapshot(initial())};
  expect(()=>parseBuilds(JSON.stringify([good,null]))).toThrow();
  expect(()=>parseBuilds(JSON.stringify([good,{name:'Incomplet',build:{maxSlots:[]}}]))).toThrow();
});
