export const encryptedBackupFormat='mordrim-encrypted-v1';
const format=encryptedBackupFormat;
const encoder=new TextEncoder();
const context=encoder.encode(format);

function encode(bytes:Uint8Array){
  let binary='';
  for(let offset=0;offset<bytes.length;offset+=8192){
    binary+=String.fromCharCode(...bytes.subarray(offset,offset+8192));
  }
  return btoa(binary);
}

function decode(value:string){
  return Uint8Array.from(atob(value),character=>character.charCodeAt(0));
}

async function derive(phrase:string,salt:Uint8Array<ArrayBuffer>,usage:KeyUsage){
  const material=await crypto.subtle.importKey('raw',encoder.encode(phrase),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey(
    {name:'PBKDF2',hash:'SHA-256',salt,iterations:600_000},material,
    {name:'AES-GCM',length:256},false,[usage],
  );
}

export async function encryptBackup(raw:string,phrase:string){
  if(phrase.length<12)throw new Error('Phrase trop courte.');
  const salt=crypto.getRandomValues(new Uint8Array(16));
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const key=await derive(phrase,salt,'encrypt');
  const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:context},key,encoder.encode(raw));
  return JSON.stringify({format,salt:encode(salt),iv:encode(iv),data:encode(new Uint8Array(encrypted))});
}

export async function decryptBackup(raw:string,phrase:string){
  const archive=JSON.parse(raw);
  if(archive?.format!==format||typeof archive.salt!=='string'||typeof archive.iv!=='string'||typeof archive.data!=='string'){
    throw new Error('Format inconnu.');
  }
  const salt=decode(archive.salt),iv=decode(archive.iv),data=decode(archive.data);
  if(salt.length!==16||iv.length!==12||data.length<16)throw new Error('Format invalide.');
  const key=await derive(phrase,salt,'decrypt');
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:context},key,data);
  return new TextDecoder('utf-8',{fatal:true}).decode(plain);
}
