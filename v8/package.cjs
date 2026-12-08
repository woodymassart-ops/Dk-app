const fs=require('node:fs'),path=require('node:path');
const root=path.resolve('project/EbonBladeCompanionV2'),src=path.join(root,'src'),dist=path.resolve('v8/dist');
// Optional original artwork pack, extracted by the build before packaging.
const lore=path.resolve('v8/public/lore');
if(fs.existsSync(lore)){const target=path.join(dist,'lore');fs.mkdirSync(target,{recursive:true});fs.cpSync(lore,target,{recursive:true});}
const staging=path.join(root,'v8-legacy-staging');
fs.cpSync(src,staging,{recursive:true});
fs.cpSync(dist,src,{recursive:true});
fs.cpSync(staging,path.join(src,'legacy'),{recursive:true});
fs.rmSync(staging,{recursive:true,force:true});
const p=path.join(root,'package.json'),o=JSON.parse(fs.readFileSync(p,'utf8'));o.version='8.0.0';fs.writeFileSync(p,JSON.stringify(o,null,2));
const prep=path.join(root,'prepare-android.cjs');
fs.appendFileSync(prep,'\n;require("node:fs").cpSync(require("node:path").resolve("src"),require("node:path").resolve("android-web"),{recursive:true});\n');
console.log('Packaged V8 with legacy engine');
