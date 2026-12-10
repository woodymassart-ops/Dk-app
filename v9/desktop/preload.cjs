'use strict';

const {contextBridge,ipcRenderer}=require('electron');

contextBridge.exposeInMainWorld('mordrimBooks',{
  read:book=>ipcRenderer.invoke('mordrim:read-rulebook',book),
});
