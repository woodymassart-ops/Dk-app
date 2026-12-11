import {equipmentStats} from './equipment';
import {PDFDocument,StandardFonts,rgb,type PDFFont} from 'pdf-lib';
import {maxHealth,mod,proficiency,type Character} from './rules';
import {permanentlyPrepared,warcraftSpells} from './warcraftSpells';
import catalog from './legacy-catalog.json';

const ink=rgb(.07,.12,.18),muted=rgb(.31,.38,.45),gold=rgb(.76,.60,.34);
const PAGE_WIDTH=595.28,PAGE_HEIGHT=841.89,MARGIN=50;

function clean(value:string,font:PDFFont){
  const supported=new Set(font.getCharacterSet());
  return Array.from(value.normalize('NFC').replace(/[\r\n\t]/g,' '),character=>
    supported.has(character.codePointAt(0)!)?character:'?').join('');
}

function wrap(text:string,size:number,font:PDFFont){
  const limit=PAGE_WIDTH-MARGIN*2;
  const lines:string[]=[];
  let line='';
  for(const word of clean(text,font).split(/\s+/)){
    const parts:string[]=[];
    let part='';
    for(const character of word){
      if(part&&font.widthOfTextAtSize(part+character,size)>limit){parts.push(part);part=''}
      part+=character;
    }
    parts.push(part);
    for(const fragment of parts){
      const combined=line?line+' '+fragment:fragment;
      if(line&&font.widthOfTextAtSize(combined,size)>limit){lines.push(line);line=''}
      line+=(line?' ':'')+fragment;
    }
  }
  if(line)lines.push(line);
  return lines;
}

export async function characterPdf(c:Character){
  const pdf=await PDFDocument.create();
  pdf.setTitle(c.name+' - Fiche de personnage');
  const regular=await pdf.embedFont(StandardFonts.Helvetica);
  const bold=await pdf.embedFont(StandardFonts.HelveticaBold);
  const heading=await pdf.embedFont(StandardFonts.TimesRomanBold);
  let page=pdf.addPage([PAGE_WIDTH,PAGE_HEIGHT]),y=PAGE_HEIGHT-MARGIN;
  function header(){
    page.drawRectangle({x:0,y:PAGE_HEIGHT-14,width:PAGE_WIDTH,height:14,color:ink});
    page.drawText('EBON BLADE COMPANION',{x:MARGIN,y,size:10,font:bold,color:muted});
    y-=32;
  }
  header();
  function line(text:string,size=11,font=regular,color=ink,gap=5){
    for(const chunk of wrap(text,size,font)){
      if(y<55){
        page=pdf.addPage([PAGE_WIDTH,PAGE_HEIGHT]);
        y=PAGE_HEIGHT-MARGIN;
        header();
      }
      page.drawText(chunk,{x:MARGIN,y,size,font,color});
      y-=size+gap;
    }
  }
  function section(title:string,details:string[]){
    if(y<100){
      page=pdf.addPage([PAGE_WIDTH,PAGE_HEIGHT]);
      y=PAGE_HEIGHT-MARGIN;
      header();
    }
    y-=18;
    page.drawLine({start:{x:MARGIN,y:y+16},end:{x:PAGE_WIDTH-MARGIN,y:y+16},thickness:.8,color:gold});
    line(title,16,heading);
    details.forEach(detail=>line(detail));
  }
  const proficiencyBonus=proficiency(c.level);
  const spellNames=new Set([...catalog,...warcraftSpells].map(spell=>spell.name));
  const prepared=[...new Set([...c.prepared,...[...spellNames].filter(name=>permanentlyPrepared(name,c))])].sort();
  line(c.name,30,heading);
  line('Niveau '+c.level+' - '+c.spec,13,bold,muted);
  section('Vitalit\u00e9 et combat',[
    'PV '+c.hp+' / '+maxHealth(c)+(c.tempHp?' (+'+c.tempHp+' temporaires)':'')+'   |   CA '+equipmentStats(c).ac+'   |   Vitesse '+c.speed+' pieds',
    'Ma\u00eetrise +'+proficiencyBonus+'   |   DD '+(8+proficiencyBonus+mod(c.abilities.CHA))+'   |   Initiative '+mod(c.abilities.DEX),
    ...Object.entries(c.abilities).map(([name,value])=>name+' '+value+' ('+(mod(value)>=0?'+':'')+mod(value)+')'),
  ]);
  section('Identité de campagne',Object.entries({
    Ascendance:c.identity.ancestry,Origine:c.identity.background,Faction:c.identity.faction,Style:c.identity.fightingStyle,
    Compétences:c.identity.skills,Dons:c.identity.feats,
  }).filter(([,value])=>value).map(([label,value])=>label+' : '+value));
  section('Arsenal',Object.entries(c.equipment).filter(([,name])=>name).map(([slot,name])=>slot+' : '+name));
  section('Sorts pr\u00e9par\u00e9s',prepared.length?prepared:['Aucun']);
  if(c.notes.trim())section('Notes',c.notes.split(/\r?\n/));
  const pages=pdf.getPages();
  for(const [index,sheet] of pages.entries()){
    sheet.drawText('Fiche de personnage  |  '+(index+1)+' / '+pages.length,{x:MARGIN,y:27,size:9,font:regular,color:muted});
  }
  return pdf.save();
}
