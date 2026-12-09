import {expect,test} from 'vitest';
import {initial,longRest} from './rules';
import {concentrationSave,takeDamage} from './concentration';

test('temporary HP absorb damage before ordinary HP, with a concentration check',()=>{
  const base={...initial(),tempHp:7,concentration:'Bless'};
  const hurt=takeDamage(base,6);
  expect(hurt).toMatchObject({hp:34,tempHp:1,concentrationChecks:[10]});
  expect(concentrationSave(hurt,10)).toMatchObject({concentration:'Bless',concentrationChecks:[]});
  expect(concentrationSave(hurt,9)).toMatchObject({concentration:'',concentrationChecks:[]});
});

test('damage clamps the concentration DC and dropping to zero ends it',()=>{
  const base={...initial(),hp:100,maxhp:100,concentration:'Bless'};
  const hurt=takeDamage(base,82);
  expect(hurt).toMatchObject({hp:18,concentrationChecks:[30]});
  expect(takeDamage(hurt,19)).toMatchObject({hp:0,concentration:'',concentrationChecks:[]});
  expect(longRest({...hurt,tempHp:5})).toMatchObject({tempHp:0,concentration:'',concentrationChecks:[]});
});
