import {initial} from './rules';
import {expect,test} from 'vitest';
import {assignEquipment,catalogCategory,equipmentStats,itemCatalog} from './equipment';

test('the offline catalogue has distinct entries and retains their referenced categories',()=>{
  const keys=itemCatalog.map(item=>item.name.normalize('NFC').toLowerCase());
  expect(new Set(keys).size).toBe(itemCatalog.length);
  const addedWeapon=itemCatalog.find(item=>item.name==='Bâton de combat');
  const addedGear=itemCatalog.find(item=>item.name==='Sac à dos');
  expect(addedWeapon?.sourcePage).toBe(97);
  expect(addedGear?.sourcePage).toBe(101);
  expect(catalogCategory(addedWeapon!)).toBe('Armes');
  expect(catalogCategory(addedGear!)).toBe('Matériel');
});

test('dragon scale armor applies its physical AC before its attuned bonus',()=>{
  const armor=itemCatalog.find(item=>item.name==='Armure d’écailles de dragon')!;
  const character={...initial(),items:[armor]};
  const equipped={...character,...assignEquipment(character,0,'Armure')};
  expect(equipmentStats(equipped).ac).toBe(14);
  expect(equipmentStats({...equipped,items:[{...equipped.items[0],attuned:true}]}).ac).toBe(15);
});
