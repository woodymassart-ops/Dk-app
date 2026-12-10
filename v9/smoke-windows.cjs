'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const os=require('node:os');
const path=require('node:path');
const {_electron}=require('playwright');

async function main(){
  const profile=await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(),'mordrim-windows-')));
  const executablePath=path.resolve('..','project','EbonBladeCompanionV2','dist','win-unpacked','Ebon Blade Companion.exe');
  const app=await _electron.launch({executablePath,args:['--mordrim-profile='+profile],timeout:35000});
  try{
    const appData=await app.evaluate(({app})=>app.getPath('userData'));
    assert.equal(await fs.realpath(appData),profile);
    const window=await app.firstWindow();
    await window.locator('.hero').waitFor();
    await window.getByText('Modifier la fiche',{exact:true}).click();
    await window.getByRole('textbox',{name:'Nom',exact:true}).fill('Mordrim - test Windows');
    await window.waitForFunction(()=>JSON.parse(localStorage.getItem('ebon-runeforged-v9')).name==='Mordrim - test Windows');
    await verifyPortableBackup(app,window,profile);
    assert.ok(await window.evaluate(async()=>{
      const bytes=await window.mordrimBooks.read('paladin');
      return String.fromCharCode(...bytes.slice(0,5))==='%PDF-';
    }));
    await window.locator('.sidebar').getByRole('button',{name:/Biblioth/}).click();
    await window.getByRole('button',{name:/Paladin/}).click();
    await window.waitForFunction(()=>{
      const canvas=document.querySelector('.library canvas');
      if(!canvas||canvas.width<=300)return false;
      return canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data.some(value=>value>0);
    });
    await fs.mkdir('screenshots-windows',{recursive:true});
    await window.screenshot({path:'screenshots-windows/Bibliotheque.png'});
    await window.locator('.library canvas').scrollIntoViewIfNeeded();
    await window.screenshot({path:'screenshots-windows/Paladin.png'});
  }finally{await app.close()}
  const data=JSON.parse(await fs.readFile(path.join(profile,'backups','latest.json'),'utf8'));
  assert.equal(data.format,'ebon-blade-backup-v1');
  assert.equal(JSON.parse(data.storage['ebon-runeforged-v9']).name,'Mordrim - test Windows');
  console.log('Windows snapshot preserved the current React character.');
}

async function verifyPortableBackup(app,window,profile){
  const names=['mordrim-sauvegarde.mordrim','mordrim-avant-restauration.mordrim'];
  await app.evaluate(({session},options)=>{
    session.fromPartition('persist:ebonblade').on('will-download',(_event,item)=>{
      const name=item.getFilename();
      if(options.paths[name])item.setSavePath(options.paths[name]);
    });
  },{paths:Object.fromEntries(names.map(name=>[name,path.join(profile,name)]))});
  await window.locator('.sidebar').getByRole('button',{name:/Param/}).click();
  const panel=window.locator('section').filter({has:window.getByRole('heading',{name:'Sauvegarde portable',exact:true})});
  const phrase=panel.getByLabel(/Phrase secr/);
  const input=panel.getByLabel('Restaurer une sauvegarde portable');
  const secret='phrase temporaire de recette Windows';
  await phrase.fill(secret);
  await panel.getByRole('button',{name:'Exporter la sauvegarde portable',exact:true}).click();
  const buffer=await waitForFile(path.join(profile,names[0]));
  assert.equal(buffer.includes(Buffer.from('Mordrim - test Windows')),false);
  const file={name:names[0],mimeType:'application/json',buffer};
  await fs.mkdir('transfer-recette',{recursive:true});
  await fs.writeFile('transfer-recette/windows.mordrim',buffer);

  await window.locator('.sidebar').getByRole('button',{name:'Personnage',exact:true}).click();
  await window.getByText('Modifier la fiche',{exact:true}).click();
  await window.getByRole('textbox',{name:'Nom',exact:true}).fill('Mordrim - avant restauration');
  await window.waitForFunction(()=>JSON.parse(localStorage.getItem('ebon-runeforged-v9')).name==='Mordrim - avant restauration');
  await window.locator('.sidebar').getByRole('button',{name:/Param/}).click();
  await phrase.fill('phrase volontairement incorrecte');
  await input.setInputFiles(file);
  await panel.getByRole('status').filter({hasText:/incorrecte/}).waitFor();
  assert.equal(await window.evaluate(()=>JSON.parse(localStorage.getItem('ebon-runeforged-v9')).name),'Mordrim - avant restauration');

  await phrase.fill(secret);
  await input.setInputFiles(file);
  await window.getByRole('dialog',{name:'Restaurer la sauvegarde portable'}).getByText(/avant restauration.*test Windows/).waitFor();
  await window.getByRole('button',{name:'Confirmer',exact:true}).click();
  await waitForFile(path.join(profile,names[1]));
  await window.locator('.hero').getByRole('heading',{name:'Mordrim - test Windows',exact:true}).waitFor();
}

async function waitForFile(filename){
  for(let attempt=0;attempt<80;attempt++){
    try{
      const data=await fs.readFile(filename);
      if(JSON.parse(data.toString()))return data;
    }catch(error){
      if(error.code!=='ENOENT'&&!(error instanceof SyntaxError))throw error;
    }
    await new Promise(resolve=>setTimeout(resolve,200));
  }
  throw Error('Windows download did not finish: '+path.basename(filename));
}

main().catch(error=>{console.error(error);process.exitCode=1});
