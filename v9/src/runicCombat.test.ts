import {expect,test} from 'vitest';
import {clearConcentration,completeShortRest,health,initial,longRest,maxHealth,nextTurn} from './rules';
import {deathCoil,deathCoilPool,runeStrike,runicPower,spendSpell} from './runicCombat';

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

test('Death Coil spends its dice separately from Channel Divinity and recovers at long rest',()=>{
  const base={...initial(),hp:14};
  const cast=deathCoil(base,2,'self',()=>0);
  expect(cast.hp).toBe(16);
  expect(cast.channel).toBe(base.channel);
  expect(cast.bonus).toBe(true);
  expect(deathCoilPool(cast)).toEqual({remaining:1,perCast:1});
  expect(deathCoil(cast,1,'failed')).toBe(cast);
  expect(deathCoilPool(longRest(cast))).toEqual({remaining:3,perCast:2});
});
test('Improved Death Coil adds its damage even on a successful saving throw',()=>{
  const cast=deathCoil({...initial(),level:14},2,'saved',()=>0);
  expect(cast.rolls[0].total).toBe(3);
  expect(cast.slots).toEqual(initial().slots);
});

test('two slotted casts in the same turn are blocked but free Rune Strike is separate',()=>{
  const base=initial();
  const bless={name:'Bless',level:1,action:'Action',concentration:true,summary:''};
  const faith={...bless,name:'Shield of Faith',action:'Bonus'};
  const cast=spendSpell(base,bless,1);
  expect(cast.spellSlotSpent).toBe(true);
  expect(cast.concentration).toBe('Bless');
  expect(spendSpell(cast,faith,1)).toBe(cast);
  expect(runeStrike(cast,{slot:1,celestial:false,critical:false})).toBe(cast);
  expect(runeStrike(cast,{slot:0,celestial:false,critical:false},()=>0).bonus).toBe(true);
  expect(spendSpell(nextTurn(cast),faith,1).concentration).toBe('Shield of Faith');
});

test('Vampiric Blood raises the cap without healing, uses slot-sized healing dice, and expires',()=>{
  const base={...initial(),slots:[3,1,0,0,0]};
  const spell={name:'Vampiric Blood',level:1,action:'Action',concentration:true,summary:''};
  const cast=spendSpell(base,spell,2);
  expect(cast.hp).toBe(34);
  expect(maxHealth(cast)).toBe(44);
  const healed=health(cast,3,()=>0);
  expect(healed.hp).toBe(39);
  expect(healed.rolls[0].dice).toEqual([1,1]);
  expect(clearConcentration(healed)).toMatchObject({hp:34,concentration:'',vampiricBlood:null});
  const expired=Array.from({length:10}).reduce<ReturnType<typeof initial>>(current=>nextTurn(current),healed);
  expect(expired).toMatchObject({hp:34,vampiricBlood:null});
});

test('Runic Power spends a distinct use and Blood recovers confirmed damage only',()=>{
  const base={...initial(),hp:14};
  const strike=runeStrike(base,{slot:0,celestial:false,critical:false},()=>0);
  expect(runicPower(strike,3)).toBe(strike);
  const powered=runicPower(strike,2);
  expect(powered).toMatchObject({hp:16,channel:1,runicPowerReady:false});
  expect(runicPower(powered,2)).toBe(powered);
  expect(completeShortRest(powered).channel).toBe(2);
  expect(completeShortRest(base).channel).toBe(2);
});
