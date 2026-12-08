'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||'project/EbonBladeCompanionV2'),src=path.join(root,'src');
function edit(file,fn){const p=path.join(root,file);const s=fs.readFileSync(p,'utf8');fs.writeFileSync(p,fn(s))}
function replace(s,a,b){if(!s.includes(a))throw Error('Missing patch anchor: '+a.slice(0,100));return s.replace(a,b)}
for(const f of ['v3.css','v3.js'])fs.copyFileSync(path.join(__dirname,f),path.join(src,f));
edit('src/index.html',s=>{
 s=replace(s,'<style>','<link rel="stylesheet" href="v3.css"><script>try{window.__ebonBoot=JSON.parse(localStorage.getItem("dk-sheet-v1")||"{}")}catch{window.__ebonBoot={}};(()=>{const original=window.confirm;window.confirm=function(message){if(!window.__ebonReady&&String(message).includes("À 0 PV, repos long normalement impossible")){return !window.__ebonBoot?.spec}return original.call(window,message)}})()</script><style>');
 s=replace(s,'<script src="v2.js"></script>','<script src="v2.js"></script><script src="v3.js"></script><script>window.__ebonReady=true</script>');
 return s;
});
edit('src/v2.js',s=>{
 s=replace(s,"try{restoreState(JSON.parse(localStorage.getItem('dk-sheet-v1')||'{}').v2State)}","window.ebonV2={state,quick,updatePrep,commit};\ntry{restoreState(window.__ebonBoot?.v2State||JSON.parse(localStorage.getItem('dk-sheet-v1')||'{}').v2State)}");
 s=replace(s,"case'long':rest();tab('Repos');break;","case'long':rest();break;");
 s=replace(s,"<h3>Sorts disponibles</h3><div id=\"v2prep\"","<h3>Sorts disponibles</h3><label>Rechercher un sort<input id=\"v3PrepSearch\" placeholder=\"Nom du sort…\" type=\"search\"></label><label>Niveau de sort<select id=\"v3PrepLevel\"><option value=\"all\">Tous</option>"+[1,2,3,4,5].map(n=>'<option value=\"'+n+'\">Niveau '+n+'</option>').join('')+"</select></label><div id=\"v2prep\"");
 s=replace(s,"eligible().forEach(n=>{const l=document.createElement('label'),c=document.createElement('input');","eligible().filter(n=>{const q=E('v3PrepSearch').value.toLowerCase(),f=E('v3PrepLevel').value,r=catalog.find(x=>x[1]===n);return n.toLowerCase().includes(q)&&(f==='all'||String(r?.[0])===f)}).forEach(n=>{const l=document.createElement('label'),c=document.createElement('input');");
 s=replace(s,"l.append(c,document.createTextNode(n));E('v2prep').append(l)","const info=document.createElement('span'),title=document.createElement('strong'),meta=document.createElement('small'),r=catalog.find(x=>x[1]===n);title.textContent=n;meta.textContent='Niv. '+(r?.[0]||'?')+' · '+(r?.[2]||'');info.append(title,meta);l.append(c,info);E('v2prep').append(l)");
 s=replace(s,"E('v2prepMode').onchange=","E('v3PrepSearch').oninput=updatePrep;E('v3PrepLevel').onchange=updatePrep;\nE('v2prepMode').onchange=");
 s=replace(s,"c.onchange=()=>{state.mem[i]=c.checked;save();memoryRender()}","c.onchange=async()=>{if(c.checked&&window.ebonModal&&!await window.ebonModal('Fragment retrouvé','Le MJ autorise-t-il la révélation de ce souvenir ?')){c.checked=false;return}state.mem[i]=c.checked;save();memoryRender();if(c.checked)E('v2memories').lastElementChild?.classList.add('v3-enter')}");
 s=replace(s,"function quick(){const hp=","function quick(){const hp=");
 return s;
});
edit('prepare-android.cjs',s=>replace(s,"['index.html','v2.js','v2.css']","['index.html','v2.js','v2.css','v3.js','v3.css']"));
edit('package.json',s=>{const o=JSON.parse(s);o.version='3.0.0';return JSON.stringify(o,null,2)+'\n'});
edit('src/main.cjs',s=>s.replace('Ebon Blade Companion 2.0.0','Ebon Blade Companion 3.0.0').replace('Fiche Mordrim V12 et modules V2 intégrés.','Fiche Mordrim V12 et modules V2/V3 intégrés.'));
fs.copyFileSync(path.join(__dirname,'v3.test.cjs'),path.join(root,'tests/v3.test.cjs'));
console.log('V3 applied to '+root);
