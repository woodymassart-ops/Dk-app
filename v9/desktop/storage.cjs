'use strict';
const fs = require('node:fs');
const path = require('node:path');
const CHARACTER = 'ebon-runeforged-v9';
const KEYS = ['dk-sheet-v1', 'mordrim-builds', 'ebon-v4-vault', CHARACTER, 'mordrim-builds-v1', 'mordrim-profiles-v1', 'mordrim-rail'];
const BACKUP_PREFIXES = [CHARACTER + '-backup-', CHARACTER + '-legacy-'];

function allowsKey(key) {
  return KEYS.includes(key) || BACKUP_PREFIXES.some(prefix => key.startsWith(prefix));
}

function classifyCharacter(value) {
  if (value && typeof value === 'object' && typeof value.name === 'string') {
    if (Number.isFinite(value.hp) && Array.isArray(value.slots) && typeof value.spec === 'string') return CHARACTER;
    if (value.spent && value.level && typeof value.spec === 'string') return 'dk-sheet-v1';
  }
  throw new Error('Format de fiche inconnu.');
}
function validateBackup(value) {
  if (!value || value.format !== 'ebon-blade-backup-v1' || !value.storage || typeof value.storage !== 'object') throw new Error('Format de sauvegarde inconnu.');
  const storage = {};
  for (const key of Object.keys(value.storage).filter(allowsKey)) {
    const raw = value.storage[key];
    if (raw === null || raw === undefined) continue;
    if (typeof raw !== 'string' || raw.length > 10_000_000) throw new Error('Données invalides ou trop volumineuses.');
    if (key === 'mordrim-rail') {
      if (!['compact','full'].includes(raw)) throw new Error('Configuration du menu invalide.');
    } else if (!BACKUP_PREFIXES.some(prefix => key.startsWith(prefix))) {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') throw new Error('Données invalides.');
      if (key === CHARACTER && classifyCharacter(parsed) !== CHARACTER) throw new Error('Fiche incompatible.');
      if ((key === 'mordrim-builds-v1') !== Array.isArray(parsed)) throw new Error('Format de sauvegarde incompatible.');
    }
    storage[key] = raw;
  }
  if (!storage[CHARACTER] && !storage['dk-sheet-v1']) throw new Error('Personnage absent de la sauvegarde.');
  return {format:'ebon-blade-backup-v1',savedAt:new Date().toISOString(),storage};
}
function writeBackup(file, backup) {
  const clean = validateBackup(backup);
  fs.mkdirSync(path.dirname(file),{recursive:true});
  const temp = file + '.tmp';
  fs.writeFileSync(temp, JSON.stringify(clean,null,2), 'utf8');
  fs.renameSync(temp,file);
  return file;
}
module.exports={KEYS,BACKUP_PREFIXES,classifyCharacter,validateBackup,writeBackup};
