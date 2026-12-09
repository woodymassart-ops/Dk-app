import {expect,test} from 'vitest';
import {initial,longRest,nextTurn} from './rules';
import {runeStrike} from './runicCombat';

test('free Rune Strike spends one bonus action and refreshes on long rest',()=>{
  const base=initial();
  const used=runeStrike(base,{slot:0,celestial:false,critical:false},()=>0);
  expect(used.slots).toEqual(base.slots);
  expect(used.bonus).toBe(true);
  expect(used.freeRuneUsed).toBe(true);
  expect(used.rolls[0].dice).toEqual([1,1]);
  const next=nextTurn(used);
  expect(runeStrike(next,{slot:0,celestial:false,critical:false})).toBe(next);
  expect(longRest(next).freeRuneUsed).toBe(false);
});

test('upcast, celestial and critical include the correct number of damage dice',()=>{
  const base={...initial(),slots:[0,1,0,0,0],freeRuneUsed:true};
  const used=runeStrike(base,{slot:2,celestial:true,critical:true},()=>0);
  expect(used.slots).toEqual([0,0,0,0,0]);
  expect(used.rolls[0].total).toBe(8);
  expect(used.hp).toBe(base.hp);
});

test('a spent action, absent slot or insufficient character level leaves state untouched',()=>{
  for(const character of [{...initial(),bonus:true},{...initial(),level:1},initial()]){
    const source={slot:character.bonus||character.level===1?0:3,celestial:false,critical:false};
    expect(runeStrike(character,source)).toBe(character);
  }
});
