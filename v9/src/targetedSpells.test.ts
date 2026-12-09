import {expect,test} from 'vitest';
import {initial} from './rules';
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
