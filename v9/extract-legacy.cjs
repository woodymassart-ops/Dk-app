const fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(process.argv[2]||'project/EbonBladeCompanionV2/src/index.html','utf8');
const out=path.resolve('v9/public/lore');fs.mkdirSync(out,{recursive:true});
const images=[...src.matchAll(/<img\b[^>]*>/gi)].map(m=>{const t=m[0];return {alt:t.match(/alt=["']([^"']*)["']/i)?.[1]||'',src:t.match(/src=["'](data:image\/[^"']+)["']/i)?.[1]||''}}).filter(x=>x.src);
const picks=[['paladin humain','chapter-01'],['vie de chevalier de la mort','chapter-03'],['grande lame runique','chapter-07'],['épée runique de Mordrim','aureombre']];
for(const [needle,name] of picks){const image=images.find(x=>x.alt.toLowerCase().includes(needle));if(image&&!fs.existsSync(path.join(out,name+'.webp'))){const match=image.src.match(/^data:image\/(png|jpeg|webp);base64,(.+)$/s);if(match){const ext=match[1]==='jpeg'?'jpg':match[1];fs.writeFileSync(path.join(out,name+'.'+ext),Buffer.from(match[2],'base64'));console.log('Recovered original artwork:',name,ext)}}}
console.log('Original illustrations detected:',images.map(i=>i.alt));
