import {expect,test} from 'vitest';
import {catalogCategory,itemCatalog} from './equipment';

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
