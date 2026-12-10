import {expect,test} from 'vitest';
import {initial,nextTurn,longRest} from './rules';
import {resolveTargetedSpell} from './targetedSpells';

const targeted={name:'Death Grip',level:1,action:'Bonus',concentration:false,summary:''};

test('Death Grip records the saving throw and spends only its slot and bonus action',()=>{
  const base=initial();
  const cast=resolveTargetedSpell(base,targeted,1,{name:'Sentinelle',saved:false});
  expect(cast.slots).toEqual([2,0,0,0,0]);
  expect(cast.bonus).toBe(true);
  expect(cast.hp).toBe(base.hp);
  expect(cast.combatLog[0].text).toMatch(/Sentinelle.*5 pieds/);
  expect(resolveTargetedSpell(cast,targeted,1,{name:'Sentinelle',saved:true})).toBe(cast);
});

test('Chains of Ice rolls the upcast and halves damage if the target saved',()=>{
  const base={...initial(),slots:[0,1,0,0,0]};
  const spell={...targeted,name:'Chains of Ice',action:'Action'};
  const cast=resolveTargetedSpell(base,spell,2,{name:'Sentinelle',saved:true},()=>.4);
  expect(cast.rolls[0]).toMatchObject({dice:[5,5],total:5});
  expect(cast.combatLog[0].text).not.toContain('divis');
  expect(cast.action).toBe(true);
  expect(resolveTargetedSpell(base,spell,2,{name:' ',saved:false})).toBe(base);
});

test('Leeching Strike requires a melee hit, and a critical only doubles damage dice',()=>{
  const base={...initial(),hp:10,slots:[0,0,0,1,0]};
  const spell={...targeted,name:'Leeching Strike',level:3};
  const target={name:'Garde',saved:false};
  expect(resolveTargetedSpell(base,spell,4,target,()=>0)).toBe(base);
  const cast=resolveTargetedSpell(base,spell,4,{...target,hit:true,critical:true},()=>0);
  expect(cast.slots[3]).toBe(0);
  expect(cast.bonus).toBe(true);
  expect(cast.rolls[0].dice).toHaveLength(8);
  expect(cast.rolls[1].dice).toHaveLength(4);
  expect(cast.hp).toBe(14);
});

test('Scourge Strike adds its damage on a melee hit regardless of the save',()=>{
  const base={...initial(),slots:[0,1,0,0,0]};
  const spell={...targeted,name:'Scourge Strike'};
  const target={name:'Garde',hit:true,saved:false,critical:true};
  const poisoned=resolveTargetedSpell(base,spell,2,target,()=>0);
  expect(poisoned.slots[1]).toBe(0);
  expect(poisoned.rolls[0]).toMatchObject({dice:[1,1,1,1,1,1],total:6});
  expect(poisoned.combatLog[0].text).toMatch(/empoisonn.*1 minute/);
  const saved=resolveTargetedSpell(base,spell,2,{...target,saved:true},()=>0);
  expect(saved.rolls[0].total).toBe(6);
  expect(saved.combatLog[0].text).not.toContain('empoisonn');
  expect(resolveTargetedSpell(base,spell,2,{...target,hit:false})).toBe(base);
});


test('tracked poison expires after ten turns or a long rest while manual effects remain',()=>{
  const base={...initial(),effects:[{name:'Rappel manuel',detail:'',value:1}]};
  const spell={...targeted,name:'Scourge Strike'};
  const poisoned=resolveTargetedSpell(base,spell,1,{name:'Garde',hit:true,saved:false},()=>0);
  expect(poisoned.effects[1]).toMatchObject({name:'Scourge Strike · Garde',value:10});
  const afterNine=Array.from({length:9}).reduce<typeof poisoned>(current=>nextTurn(current),poisoned);
  expect(afterNine.effects[1].value).toBe(1);
  expect(nextTurn(afterNine).effects).toEqual([{name:'Rappel manuel',detail:'',value:0}]);
  expect(longRest(poisoned).effects).toEqual(base.effects);
});
