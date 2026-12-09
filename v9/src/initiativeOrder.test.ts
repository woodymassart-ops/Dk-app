import {trackNextCasterTurn,trackNextTargetTurn} from './spellEffects';
import {expect,test} from 'vitest';
import {initial} from './rules';
import {advanceCombat,initiativeOrder} from './initiativeOrder';

test('advancing opponents preserves Mordrim resources until his next turn',()=>{
  const base={...initial(),action:true,bonus:true,movement:5,initiativeCursor:1,fighters:[
    {name:'Garde',value:15,detail:''},
    {name:'Mordrim',value:10,detail:''},
    {name:'Sentinelle',value:5,detail:''},
  ]};
  expect(initiativeOrder(base).filter(fighter=>fighter.player)).toHaveLength(1);
  const opponent=advanceCombat(base);
  expect(opponent).toMatchObject({initiativeCursor:2,round:1,action:true,movement:5});
  const first=advanceCombat(opponent);
  expect(first).toMatchObject({initiativeCursor:0,round:1,action:true});
  expect(advanceCombat(first)).toMatchObject({initiativeCursor:1,round:2,action:false,bonus:false,movement:30});
});

test('solo combat and legacy lists without Mordrim remain usable',()=>{
  expect(advanceCombat(initial()).round).toBe(2);
  const list={...initial(),fighters:[{name:'Garde',value:15,detail:''}]};
  expect(initiativeOrder(list).map(fighter=>fighter.name)).toEqual(['Garde','Mordrim']);
  expect(advanceCombat(list)).toMatchObject({initiativeCursor:1,round:2});
});

test('effects expire at their owner’s turn end rather than on the global counter',()=>{
  let turn={...initial(),fighters:[{name:'Garde',value:1,detail:''}],initiativeCursor:1};
  turn=trackNextCasterTurn(turn,'Death and Decay','Garde','Malédiction');
  turn=trackNextTargetTurn(turn,'Chains of Ice','Garde','Ralenti');
  turn=advanceCombat(turn);
  expect(turn.effects.map(effect=>effect.value)).toEqual([1,1]);
  turn=advanceCombat(turn);
  expect(turn.effects.map(effect=>effect.name)).toEqual(['Death and Decay · Garde']);
  expect(advanceCombat(turn).effects).toEqual([]);
});

test('solo combat does not guess the end of a target’s turn',()=>{
  const marked=trackNextTargetTurn(initial(),'Chains of Ice','Garde','Ralenti');
  expect(advanceCombat(marked).effects).toEqual(marked.effects);
});
