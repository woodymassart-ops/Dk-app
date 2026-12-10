import {expect,test} from 'vitest';
import {expectedDamage,hitChance} from './BuildComparison';

test('naturals bound hit probability and critical doubles only dice',()=>{
  expect(hitChance(5,15)).toBeCloseTo(.55);
  expect(hitChance(0,100)).toBeCloseTo(.05);
  expect(hitChance(100,0)).toBeCloseTo(.95);
  expect(expectedDamage(5,15,7,3)).toBeCloseTo(5.85);
});
