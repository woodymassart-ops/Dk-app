'use strict';
const {app, BrowserWindow, Menu, dialog, ipcMain, shell} = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {KEYS,BACKUP_PREFIXES,classifyCharacter,validateBackup,writeBackup} = require('./storage.cjs');
app.setName('Ebon Blade Companion');
// Stable across development, portable and installed releases.
const profileOverride=app.commandLine.getSwitchValue('mordrim-profile');
if(profileOverride&&!path.isAbsolute(profileOverride))throw new Error('Le chemin du profil doit être absolu.');
app.setPath('userData',profileOverride||path.join(app.getPath('appData'),'EbonBladeCompanion'));
let win, timer, closing=false, busy=false;
const page=path.join(__dirname,'index.html');
const pageURL=pathToFileURL(page).href;
const backupDir=()=>path.join(app.getPath('userData'),'backups');
ipcMain.handle('mordrim:read-rulebook',async(event,book)=>{
  if(event.sender!==win?.webContents||event.senderFrame?.url!==pageURL||!['dnd','paladin'].includes(book)){
    throw new Error('Ouvrage indisponible.');
  }
  return new Uint8Array(await fs.promises.readFile(path.join(__dirname,'books',book+'.pdf')));
});
function report(e){dialog.showErrorBox('Ebon Blade Companion',String(e.message||e));}
async function snapshot(){
  if(!win||win.isDestroyed()) throw new Error('Fenêtre indisponible.');
  const storage=await win.webContents.executeJavaScript(`(()=>{
    const keys=${JSON.stringify(KEYS)},prefixes=${JSON.stringify(BACKUP_PREFIXES)};
    return Object.fromEntries(Object.keys(localStorage).sort()
      .filter(key=>keys.includes(key)||prefixes.some(prefix=>key.startsWith(prefix)))
      .map(key=>[key,localStorage.getItem(key)]));
  })()`);
  return validateBackup({format:'ebon-blade-backup-v1',storage});
}
async function autoBackup(){
  if(busy||!win||win.isDestroyed()||win.webContents.isLoading())return;
  busy=true;
  try {const b=await snapshot();const dir=backupDir();const file=path.join(dir,'latest.json');
    if(fs.existsSync(file)){const old=JSON.parse(fs.readFileSync(file,'utf8'));if(JSON.stringify(old.storage)===JSON.stringify(b.storage))return;}
    writeBackup(path.join(dir,new Date().toISOString().replace(/[:.]/g,'-')+'.json'),b);writeBackup(file,b);
    const list=fs.readdirSync(dir).filter(n=>n.endsWith('.json')&&n!=='latest.json').sort().reverse();list.slice(20).forEach(n=>fs.unlinkSync(path.join(dir,n)));
  }catch(e){console.error('Backup:',e.message)}finally{busy=false}
}
async function exportBackup(){const b=await snapshot();const r=await dialog.showSaveDialog(win,{defaultPath:'Mordrim-sauvegarde.json',filters:[{name:'JSON',extensions:['json']}]});if(!r.canceled)writeBackup(r.filePath,b);}
async function importBackup(){const r=await dialog.showOpenDialog(win,{properties:['openFile'],filters:[{name:'JSON',extensions:['json']}]});if(r.canceled)return;const file=r.filePaths[0];if(fs.statSync(file).size>25_000_000)throw new Error('Fichier trop volumineux.');let b=JSON.parse(fs.readFileSync(file,'utf8'));
  if(b?.format!=='ebon-blade-backup-v1'){
    const key=classifyCharacter(b);
    b={format:'ebon-blade-backup-v1',storage:{[key]:JSON.stringify(b)}};
  }
  b=validateBackup(b);const q=await dialog.showMessageBox(win,{type:'warning',buttons:['Annuler','Restaurer'],defaultId:0,cancelId:0,message:'Restaurer les données contenues dans ce fichier ? Une copie de secours sera créée avant la restauration.'});if(q.response!==1)return;
  const old=await snapshot();writeBackup(path.join(backupDir(),'avant-restauration-'+Date.now()+'.json'),old);
  await win.webContents.executeJavaScript(`(()=>{
    const incoming=${JSON.stringify(b.storage)};
    const changed=[];
    try {
      for (const [key,value] of Object.entries(incoming)) {
        const previous=localStorage.getItem(key);
        localStorage.setItem(key,value);
        changed.push([key,previous]);
      }
    } catch (error) {
      for (const [key,previous] of changed.reverse()) {
        if(previous===null)localStorage.removeItem(key);else localStorage.setItem(key,previous);
      }
      throw error;
    }
  })()`);
  win.reload();
}
async function exportPDF(){const r=await dialog.showSaveDialog(win,{defaultPath:'Mordrim.pdf',filters:[{name:'PDF',extensions:['pdf']}]});if(r.canceled)return;fs.writeFileSync(r.filePath,await win.webContents.printToPDF({pageSize:'A4',printBackground:true}));}
function safe(fn){return()=>Promise.resolve().then(fn).catch(report);}
function menu(){Menu.setApplicationMenu(Menu.buildFromTemplate([
 {label:'Fichier',submenu:[{label:'Exporter une sauvegarde complète',accelerator:'CmdOrCtrl+Shift+S',click:safe(exportBackup)},{label:'Importer / restaurer une sauvegarde',click:safe(importBackup)},{label:'Ouvrir le dossier des sauvegardes',click:safe(async()=>{fs.mkdirSync(backupDir(),{recursive:true});const e=await shell.openPath(backupDir());if(e)throw new Error(e);})},{label:'Exporter en PDF',click:safe(exportPDF)},{type:'separator'},{role:'quit',label:'Quitter'}]},
 {label:'Affichage',submenu:[{role:'resetZoom',label:'Zoom normal'},{role:'zoomIn',label:'Agrandir'},{role:'zoomOut',label:'Réduire'},{role:'togglefullscreen',label:'Plein écran'}]},
 {label:'Aide',submenu:[{label:'À propos',click:()=>dialog.showMessageBox(win,{title:'Ebon Blade Companion',message:'Ebon Blade Companion '+app.getVersion(),detail:'Application Windows hors ligne. Projet indépendant.'})}]}
]));}
function openExternal(url){try{const u=new URL(url);if(['https:','http:'].includes(u.protocol))shell.openExternal(u.href).catch(console.error)}catch{}}
async function createWindow(){closing=false;win=new BrowserWindow({width:1360,height:900,minWidth:360,minHeight:420,backgroundColor:'#080e18',title:'Ebon Blade Companion — Mordrim',icon:path.join(__dirname,'../assets/icon.ico'),webPreferences:{preload:path.join(__dirname,'preload.cjs'),nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true,partition:'persist:ebonblade'}});win.webContents.setWindowOpenHandler(({url})=>{openExternal(url);return{action:'deny'}});win.webContents.on('will-navigate',(e,url)=>{if(url!==pageURL){e.preventDefault();openExternal(url)}});win.webContents.session.setPermissionRequestHandler((_wc,_permission,callback)=>callback(false));win.on('close',e=>{if(closing)return;e.preventDefault();closing=true;clearInterval(timer);autoBackup().finally(()=>{if(win&&!win.isDestroyed())win.destroy()})});win.on('closed',()=>{win=null;clearInterval(timer)});menu();await win.loadFile(page);timer=setInterval(autoBackup,60000);await autoBackup();}
if(!app.requestSingleInstanceLock()){app.quit()}else{app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});app.whenReady().then(createWindow).catch(report);app.on('window-all-closed',()=>app.quit());}
