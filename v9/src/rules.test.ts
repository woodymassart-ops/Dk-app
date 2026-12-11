import {test,expect} from 'vitest';import {initial,health,nextTurn,longRest,roll,rollWithMode,mod,proficiency} from './rules';test('health bounds',()=>{expect(health(initial(),-99).hp).toBe(0);expect(health(initial(),99).hp).toBe(34)});test('turn reset',()=>{const c=nextTurn({...initial(),action:true,bonus:true,movement:0});expect(c.round).toBe(2);expect(c.action).toBe(false);expect(c.bonus).toBe(false);expect(c.movement).toBe(30)});test('rest resources',()=>{expect(longRest({...initial(),hp:1,slots:[0,0,0,0,0]}).slots).toEqual([3,0,0,0,0])});test('dice and modifiers',()=>{expect(roll(2,20,3,()=>0).total).toBe(5);expect(mod(8)).toBe(-1);expect(proficiency(5)).toBe(3)});
test.each([['adv',18],['dis',7],['normal',7]] as const)(
  'single d20 roll mode %s applies the modifier to the retained die',
  (mode,total)=>{
    const values=[0.2,0.75];
    const result=rollWithMode(1,20,2,mode,()=>values.shift()!);
    expect(result).toEqual({dice:[total-2],modifier:2,total});
    expect(values).toHaveLength(mode==='normal'?1:0);
  }
);

test('advantage leaves other dice and multi-die pools unchanged',()=>{
  const values=[0,0.5];
  expect(rollWithMode(1,6,0,'adv',()=>values.shift()!).dice).toEqual([1]);
  expect(values).toEqual([0.5]);
  expect(rollWithMode(2,20,0,'adv',()=>0.5).dice).toEqual([11,11]);
});
