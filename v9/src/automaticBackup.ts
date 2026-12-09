import {parseBackup,snapshot} from './portableBackup';

const STORE='snapshots';
const RETAIN=8;

type Snapshot={id:string;date:string;data:string;valid:boolean};

async function database():Promise<IDBDatabase>{
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open('mordrim-recovery',1);
    request.onupgradeneeded=()=>request.result.createObjectStore(STORE,{keyPath:'id'});
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
}

export async function newestRecovery():Promise<Snapshot|undefined>{
  const db=await database();
  try{
    return await new Promise((resolve,reject)=>{
      const request=db.transaction(STORE).objectStore(STORE).openCursor(null,'prev');
      request.onsuccess=()=>{
        const cursor=request.result;
        if(cursor?.value.valid===false)cursor.continue();
        else resolve(cursor?.value);
      };
      request.onerror=()=>reject(request.error);
    });
  }finally{db.close()}
}

export async function saveRecovery(storage:Storage,allowInvalid=false):Promise<void>{
  const current=snapshot(storage);
  const raw=JSON.stringify(current);
  let valid=true;
  try{parseBackup(raw)}catch(error){
    if(!allowInvalid)throw error;
    valid=false;
  }
  const db=await database();
  try{
    await new Promise<void>((resolve,reject)=>{
      const transaction=db.transaction(STORE,'readwrite');
      const store=transaction.objectStore(STORE);
      const latest=store.openCursor(null,'prev');
      latest.onsuccess=()=>{
        const previous=latest.result?.value as Snapshot|undefined;
        if(previous&&JSON.stringify(JSON.parse(previous.data).values)===JSON.stringify(current.values))return;
        const id=current.date+'-'+Math.random().toString(36).slice(2);
        store.put({id,date:current.date,data:raw,valid} satisfies Snapshot);
        const keys=store.getAllKeys();
        keys.onsuccess=()=>keys.result.slice(0,-RETAIN).forEach(key=>store.delete(key));
      };
      transaction.oncomplete=()=>resolve();
      transaction.onerror=()=>reject(transaction.error);
      transaction.onabort=()=>reject(transaction.error);
    });
  }finally{db.close()}
}
