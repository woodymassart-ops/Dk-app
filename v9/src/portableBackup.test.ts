import {expect,test} from 'vitest';
import {initial} from './rules';
import {encryptBackup,decryptBackup} from './encryptedBackup';
import {parseBackup,replaceBackup,snapshot} from './portableBackup';

const passphrase='acier argent souffle de givre';

test('encrypted transfer round-trips and does not expose the plaintext',async()=>{
  const text=JSON.stringify(initial());
  const encrypted=await encryptBackup(text,passphrase);
  expect(encrypted).not.toContain('Mordrim');
  await expect(decryptBackup(encrypted,passphrase)).resolves.toEqual(text);
  await expect(decryptBackup(encrypted,'une autre phrase')).rejects.toThrow();
  const second=await encryptBackup(text,passphrase);
  expect(second).not.toEqual(encrypted);
  const tampered=JSON.parse(encrypted);
  tampered.data=(tampered.data[0]==='A'?'B':'A')+tampered.data.slice(1);
  await expect(decryptBackup(JSON.stringify(tampered),passphrase)).rejects.toThrow();
});

test('portable restore validates and rolls back if the storage write fails',()=>{
  const values=new Map<string,string>([
    ['ebon-runeforged-v9',JSON.stringify(initial())],
    ['mordrim-rail','compact'],
  ]);
  let refuse=false;
  const storage:Storage={
    get length(){return values.size},
    key:(index:number)=>Array.from(values.keys())[index]??null,
    getItem:(key:string)=>values.get(key)??null,
    clear:()=>values.clear(),
    removeItem:(key:string)=>{values.delete(key)},
    setItem:(key:string,value:string)=>{
      if(refuse&&key==='mordrim-builds-v1')throw new Error('quota');
      values.set(key,value);
    },
  };
  const before=snapshot(storage);
  const character={...initial(),name:'Copie'};
  const raw=JSON.stringify({...before,values:{'ebon-runeforged-v9':JSON.stringify(character),'mordrim-builds-v1':'[]'}});
  const imported=parseBackup(raw);
  refuse=true;
  expect(()=>replaceBackup(storage,imported)).toThrow('quota');
  expect(snapshot(storage).values).toEqual(before.values);
  refuse=false;
  replaceBackup(storage,imported);
  expect(snapshot(storage).values).toEqual(imported);
  expect(()=>parseBackup(JSON.stringify({...before,values:{...before.values,other:'{}'}}))).toThrow();
});
