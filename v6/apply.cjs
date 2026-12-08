'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||'project/EbonBladeCompanionV2'),src=path.join(root,'src');
function edit(p,fn){p=path.join(root,p);fs.writeFileSync(p,fn(fs.readFileSync(p,'utf8')))}
function replace(s,a,b){if(!s.includes(a))throw Error('Missing V6 anchor: '+a);return s.replace(a,b)}
for(const f of ['layout.js','layout.css'])fs.copyFileSync(path.join(__dirname,f),path.join(src,'v6-'+f));
edit('src/index.html',s=>replace(s,'<script src="v5.js"></script>','<script src="v5.js"></script><link rel="stylesheet" href="v6-layout.css"><script src="v6-layout.js"></script>'));
edit('prepare-android.cjs',s=>replace(s,"'v5dice.js'","'v5dice.js','v6-layout.js','v6-layout.css'"));
edit('package.json',s=>{const o=JSON.parse(s);o.version='6.0.0';return JSON.stringify(o,null,2)+'\n'});
console.log('V6 applied');
