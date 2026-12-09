import {expect,test} from 'vitest';
import {health,initial,longRest} from './rules';
import {deathSave,hurt,modifiedDamage} from './vitalityRules';

test('damage adjustments happen before temporary points and concentration',()=>{
  const character={...initial(),tempHp:3,concentration:'Bless'};
  expect(modifiedDamage(7,'resistance')).toBe(3);
  expect(hurt(character,7,'resistance')).toMatchObject({hp:34,tempHp:0,concentrationChecks:[10]});
  expect(hurt(character,20,'immunity')).toBe(character);
  expect(hurt(character,10,'vulnerability')).toMatchObject({hp:17,tempHp:0});
});

test('death saves can stabilize, revive on a natural 20, or record three failures',()=>{
  const down={...initial(),hp:0};
  expect(deathSave(down,20).hp).toBe(1);
  const stable=deathSave(deathSave(deathSave(down,10),11),12);
  expect(stable.death.stable).toBe(true);
  expect(deathSave(stable,1)).toBe(stable);
  const dead=hurt(deathSave(down,1),2,'normal',true);
  expect(dead.death).toMatchObject({failures:3,dead:true});
  expect(health(dead,10)).toBe(dead);
  expect(longRest(dead)).toBe(dead);
  expect(hurt({...initial(),hp:1},35,'normal').death.dead).toBe(true);
});
