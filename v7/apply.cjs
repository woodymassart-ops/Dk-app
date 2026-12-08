'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||'project/EbonBladeCompanionV2'),src=path.join(root,'src');
function edit(p,fn){p=path.join(root,p);fs.writeFileSync(p,fn(fs.readFileSync(p,'utf8')))}
function replace(s,a,b){if(!s.includes(a))throw Error('Missing V7 anchor: '+a);return s.replace(a,b)}
for(const f of ['citadel.js','citadel.css','art.js'])fs.copyFileSync(path.join(__dirname,f),path.join(src,'v7-'+f));
edit('src/index.html',s=>replace(s,'<script src="v6-layout.js"></script>','<script src="v6-layout.js"></script><link rel="stylesheet" href="v7-citadel.css"><script src="v7-art.js"></script><script src="v7-citadel.js"></script>'));
edit('prepare-android.cjs',s=>replace(s,"'v6-layout.css'","'v6-layout.css','v7-citadel.js','v7-citadel.css','v7-art.js'"));
edit('package.json',s=>{const o=JSON.parse(s);o.version='7.0.0';return JSON.stringify(o,null,2)+'\n'});
console.log('V7 applied');
