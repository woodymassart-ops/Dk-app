'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||'project/EbonBladeCompanionV2'),src=path.join(root,'src');
function edit(p,fn){p=path.join(root,p);fs.writeFileSync(p,fn(fs.readFileSync(p,'utf8')))}
function replace(s,a,b){if(!s.includes(a))throw Error('Missing V4 anchor: '+a);return s.replace(a,b)}
for(const f of ['v4.css','v4.js','dice.js'])fs.copyFileSync(path.join(__dirname,f),path.join(src,f));
edit('src/index.html',s=>{s=replace(s,'<script>window.__ebonReady=true</script>','<link rel="stylesheet" href="v4.css"><script>window.__ebonReady=true</script><script src="v4.js"></script><script src="dice.js"></script>');s=s.replace(/<meta[^>]+name=["']viewport["'][^>]*>/i,'<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">');return s});
edit('prepare-android.cjs',s=>replace(s,"'v3.js','v3.css'","'v3.js','v3.css','v4.js','v4.css','dice.js'"));
edit('package.json',s=>{const o=JSON.parse(s);o.version='4.0.0';return JSON.stringify(o,null,2)+'\n'});
console.log('V4 applied');
