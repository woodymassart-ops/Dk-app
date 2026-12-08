'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||'project/EbonBladeCompanionV2'),src=path.join(root,'src');
function edit(p,fn){p=path.join(root,p);fs.writeFileSync(p,fn(fs.readFileSync(p,'utf8')))}
function replace(s,a,b){if(!s.includes(a))throw Error('Missing V5 anchor: '+a);return s.replace(a,b)}
for(const f of ['v5.css','v5.js'])fs.copyFileSync(path.join(__dirname,f),path.join(src,f));fs.copyFileSync(path.join(__dirname,'dice.js'),path.join(src,'v5dice.js'));
edit('src/index.html',s=>replace(s,'<script src="dice.js"></script>','<script src="dice.js"></script><link rel="stylesheet" href="v5.css"><script src="v5dice.js"></script><script src="v5.js"></script>'));
edit('prepare-android.cjs',s=>replace(s,"'v4.js','v4.css','dice.js'","'v4.js','v4.css','dice.js','v5.js','v5.css','v5dice.js'"));
edit('package.json',s=>{const o=JSON.parse(s);o.version='5.0.0';return JSON.stringify(o,null,2)+'\n'});
console.log('V5 applied');
