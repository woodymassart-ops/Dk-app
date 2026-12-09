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
    await window.getByRole('textbox',{name:'Nom',exact:true}).fill('Mordrim - test Windows');
    await window.waitForFunction(()=>JSON.parse(localStorage.getItem('ebon-runeforged-v9')).name==='Mordrim - test Windows');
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

main().catch(error=>{console.error(error);process.exitCode=1});
