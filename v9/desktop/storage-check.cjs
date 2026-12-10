'use strict';

const assert=require('node:assert/strict');
const test=require('node:test');
const {classifyCharacter,validateBackup}=require('./storage.cjs');

const current={name:'Mordrim',level:3,spec:'Blood',hp:12,slots:[1,0,0,0,0]};
const legacy={name:'Mordrim',level:'3',spec:'Blood',hp:'12',spent:{'0-0':true}};
const wrap=storage=>({format:'ebon-blade-backup-v1',storage});

test('native snapshots include active data and preservation archives',()=>{
  const storage={
    'ebon-runeforged-v9':JSON.stringify(current),
    'mordrim-builds-v1':'[]',
    'mordrim-rail':'compact',
    'ebon-runeforged-v9-backup-example':'{unreadable',
    'ebon-runeforged-v9-legacy-example':JSON.stringify(legacy),
  };
  assert.deepEqual(validateBackup(wrap({...storage,other:'ignored'})).storage,storage);
  assert.equal(classifyCharacter(current),'ebon-runeforged-v9');
});

test('legacy native snapshots and direct sheet classification remain supported',()=>{
  const storage={'dk-sheet-v1':JSON.stringify(legacy),'mordrim-builds':'{}'};
  assert.deepEqual(validateBackup(wrap(storage)).storage,storage);
  assert.equal(classifyCharacter(legacy),'dk-sheet-v1');
});

test('malformed sheets and mismatched builds are rejected',()=>{
  assert.throws(()=>validateBackup(wrap({'ebon-runeforged-v9':'[]'})));
  assert.throws(()=>validateBackup(wrap({'dk-sheet-v1':JSON.stringify(legacy),'mordrim-builds-v1':'{}'})));
  assert.throws(()=>classifyCharacter({level:3,spec:'Blood'}));
});
