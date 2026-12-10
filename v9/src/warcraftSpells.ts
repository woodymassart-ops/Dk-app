import type {Character,Spec} from './rules';

type SpellAction='Action'|'Action bonus';
type WarcraftSpell={
  name:string;
  level:number;
  school:string;
  action:SpellAction;
  range:string;
  duration:string;
  page:14|15;
  summary:string;
  upcast?:string;
};

export const warcraftSpells:WarcraftSpell[]=[
  {name:'Chains of Ice',level:1,school:'\u00c9vocation',action:'Action',range:'30 pieds',duration:'Instantan\u00e9e',page:14,
    summary:'Une cr\u00e9ature visible fait un JS de Dext\u00e9rit\u00e9. \u00c9chec : 1d10 de froid et vitesse divis\u00e9e par deux jusqu\u2019\u00e0 la fin de son prochain tour. R\u00e9ussite : moiti\u00e9 des d\u00e9g\u00e2ts.',
    upcast:'+1d10 de froid par niveau d\u2019emplacement au-dessus du 1er.'},
  {name:'Death Grip',level:1,school:'Abjuration',action:'Action bonus',range:'30 pieds',duration:'Instantan\u00e9e',page:14,
    summary:'Une cr\u00e9ature visible fait un JS de Force. Sur un \u00e9chec, elle est tir\u00e9e en ligne droite vers la case libre la plus proche \u00e0 5 pieds ou moins de toi.'},
  {name:'Rune Strike',level:1,school:'\u00c9vocation',action:'Action bonus',range:'Personnelle',duration:'Instantan\u00e9e',page:15,
    summary:'Juste apr\u00e8s une touche avec une arme de m\u00eal\u00e9e ou \u00e0 mains nues, ajoute 2d8 n\u00e9crotiques, plus 1d8 si la cible est un C\u00e9leste. Runic Smite donne un lancement sans emplacement par repos long.',
    upcast:'+1d8 n\u00e9crotique par niveau d\u2019emplacement au-dessus du 1er.'},
  {name:'Scourge Strike',level:1,school:'N\u00e9cromancie',action:'Action bonus',range:'Personnelle',duration:'1 minute',page:15,
    summary:'Apr\u00e8s une touche en m\u00eal\u00e9e ou \u00e0 mains nues, ajoute 2d6 n\u00e9crotiques. Sur un JS de Constitution rat\u00e9, la cible est empoisonn\u00e9e et peut retenter le JS \u00e0 la fin de chacun de ses tours.',
    upcast:'+1d6 n\u00e9crotique par niveau d\u2019emplacement au-dessus du 1er.'},
  {name:'Vampiric Blood',level:1,school:'N\u00e9cromancie',action:'Action',range:'Personnelle',duration:'Concentration, 1 minute maximum',page:15,
    summary:'Ton maximum de PV augmente de 10. Quand tu r\u00e9cup\u00e8res des PV pendant le sort, tu r\u00e9cup\u00e8res aussi 1d6 PV.',
    upcast:'+1d6 au soin suppl\u00e9mentaire par niveau d\u2019emplacement au-dessus du 1er.'},
  {name:'Death and Decay',level:2,school:'N\u00e9cromancie',action:'Action',range:'60 pieds',duration:'Instantan\u00e9e',page:14,
    summary:'Sph\u00e8re de 20 pieds de rayon autour d\u2019un point visible au sol. JS de Sagesse : 2d6 n\u00e9crotiques et mal\u00e9diction jusqu\u2019\u00e0 la fin de ton prochain tour en cas d\u2019\u00e9chec, sinon moiti\u00e9 des d\u00e9g\u00e2ts. Tes attaques qui blessent une cible maudite ajoutent 1d6 n\u00e9crotique.'},
  {name:'Frostscythe',level:2,school:'\u00c9vocation',action:'Action',range:'Personnelle (c\u00f4ne de 20 pieds)',duration:'Instantan\u00e9e',page:14,
    summary:'JS de Constitution pour chaque cr\u00e9ature dans le c\u00f4ne. \u00c9chec : 3d8 de froid et vitesse r\u00e9duite de 10 pieds pendant 1 minute. R\u00e9ussite : moiti\u00e9 des d\u00e9g\u00e2ts.',
    upcast:'+1d8 de froid par niveau d\u2019emplacement au-dessus du 2e.'},
  {name:'Leeching Strike',level:3,school:'N\u00e9cromancie',action:'Action bonus',range:'Personnelle',duration:'Instantan\u00e9e',page:15,
    summary:'Apr\u00e8s une touche en m\u00eal\u00e9e ou \u00e0 mains nues, ajoute 3d8 n\u00e9crotiques et r\u00e9cup\u00e8re 3d4 PV.',
    upcast:'+1d8 n\u00e9crotique et +1d4 PV par niveau d\u2019emplacement au-dessus du 3e.'},
  {name:'Remorseless Winter',level:3,school:'\u00c9vocation',action:'Action',range:'Personnelle (\u00e9manation de 30 pieds)',duration:'Instantan\u00e9e',page:15,
    summary:'Les cr\u00e9atures choisies font un JS de Constitution. 6d6 de froid sur un \u00e9chec, la moiti\u00e9 sur une r\u00e9ussite. Dans les deux cas, vitesse ramen\u00e9e \u00e0 10 pieds jusqu\u2019\u00e0 la fin de leur prochain tour.',
    upcast:'+1d6 de froid par niveau d\u2019emplacement au-dessus du 3e.'},
  {name:'Bonestorm',level:5,school:'Abjuration',action:'Action',range:'Personnelle (\u00e9manation de 10 pieds)',duration:'Instantan\u00e9e',page:14,
    summary:'R\u00e9cup\u00e8re 4d6 PV. Les cr\u00e9atures dans l\u2019\u00e9manation font un JS de Constitution : 4d8 n\u00e9crotiques sur un \u00e9chec, la moiti\u00e9 sur une r\u00e9ussite.'},
];

const oath=[
  {level:3,common:'Death Grip',Blood:'Vampiric Blood',Frost:'Chains of Ice',Unholy:'Scourge Strike'},
  {level:5,common:'Death and Decay',Blood:'Spiritual Weapon',Frost:'Frostscythe',Unholy:'Ray of Enfeeblement'},
  {level:9,common:'Summon Undead',Blood:'Leeching Strike',Frost:'Remorseless Winter',Unholy:'Bestow Curse'},
  {level:13,common:'Freedom of Movement',Blood:'Evard\u2019s Black Tentacles',Frost:'Ice Storm',Unholy:'Blight'},
  {level:17,common:'Circle of Power',Blood:'Bonestorm',Frost:'Cone of Cold',Unholy:'Contagion'},
] satisfies ({level:number;common:string}&Record<Spec,string>)[];

export function permanentlyPrepared(name:string,character:Pick<Character,'level'|'spec'>){
  if(name==='Rune Strike')return character.level>=2;
  return oath.some(row=>character.level>=row.level&&(row.common===name||row[character.spec]===name));
}
