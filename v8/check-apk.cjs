const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||'project/EbonBladeCompanionV2/android/app/src/main/assets/public');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert.match(html,/id="root"/);
const refs=[...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m=>m[1]).filter(x=>x.startsWith('./assets/'));
assert.ok(refs.some(x=>x.endsWith('.js')),'Missing Vite JS entry');
for(const f of [...refs,'legacy/index.html','legacy/v7-citadel.js','legacy/v7-art.js','legacy/v2.js'])assert.ok(fs.existsSync(path.resolve(root,f)),'Missing packaged asset: '+f);
console.log('Android asset integrity verified:',refs);
