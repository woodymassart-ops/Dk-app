import {expect,test} from 'vitest';
import {initial} from './rules';
import {resolveAreaSpell} from './areaSpells';

const spell={name:'Death and Decay',level:2,action:'Action',concentration:false,summary:''};
const targets=[{name:'Garde',saved:false},{name:'Sentinelle',saved:true}];

test('a zone spends one slot, shares one damage roll, and resolves each save',()=>{
  const base={...initial(),slots:[0,1,0,0,0]};
  let dice=0;
  const cast=resolveAreaSpell(base,spell,2,targets,()=>{dice++;return .5});
  expect(dice).toBe(2);
  expect(cast.slots[1]).toBe(0);
  expect(cast.combatLog[0].text).toMatch(/Garde.*8.*Maudite/);
  expect(cast.combatLog[1].text).toMatch(/Sentinelle.*4.*JS/);
  expect(cast.combatLog[1].text).not.toContain('Maudite');
  expect(resolveAreaSpell(cast,spell,2,targets)).toBe(cast);
  expect(resolveAreaSpell(base,spell,2,[targets[0],{name:' garde ',saved:true}])).toBe(base);
});

test('winter slows both saves and frostscythe uses the selected slot',()=>{
  const base={...initial(),slots:[0,0,1,0,0]};
  const winter=resolveAreaSpell(base,{...spell,name:'Remorseless Winter',level:3},3,targets,()=>0);
  expect(winter.combatLog.every(entry=>entry.text.includes('Vitesse'))).toBe(true);
  const frost=resolveAreaSpell(base,{...spell,name:'Frostscythe'},3,targets,()=>0);
  expect(frost.rolls[0].dice).toHaveLength(4);
  expect(frost.combatLog[1].text).not.toContain('Vitesse');
});

test('Bonestorm heals once even when nobody is in the emanation',()=>{
  const base={...initial(),hp:10,slots:[0,0,0,0,1]};
  const cast=resolveAreaSpell(base,{...spell,name:'Bonestorm',level:5},5,[],()=>0);
  expect(cast.hp).toBe(14);
  expect(cast.slots[4]).toBe(0);
  expect(cast.rolls).toHaveLength(1);
});
