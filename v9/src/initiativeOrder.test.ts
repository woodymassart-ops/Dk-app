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
