import {additionalEquipment} from './srdEquipment';
import {mod,proficiency,type Character,type Item} from './rules';

export const equipmentSlots=['Casque','Armure','Gants','Bottes','Arme','Secondaire','Anneau','Relique'] as const;
export type EquipmentSlot=typeof equipmentSlots[number];
export type EquipmentEffects={armor?:number;attack?:number;dc?:number;baseArmor?:number;dexLimit?:number;physicalArmor?:boolean};
export type CatalogItem={name:string;detail:string;value:number;slot?:EquipmentSlot;effects?:EquipmentEffects;requiresAttunement?:boolean;rarity?:string;sourcePage?:number;category?:CatalogCategory};

const mundaneArmor:CatalogItem[]=[
  {name:'Armure matelassée',sourcePage:98,slot:'Armure',detail:'Armure légère. Désavantage en Discrétion.',value:1,effects:{baseArmor:11}},
  {name:'Armure de cuir',sourcePage:98,slot:'Armure',detail:'Armure légère.',value:1,effects:{baseArmor:11}},
  {name:'Cuir clouté',sourcePage:98,slot:'Armure',detail:'Armure légère.',value:1,effects:{baseArmor:12}},
  {name:'Armure de peau',sourcePage:98,slot:'Armure',detail:'Armure intermédiaire.',value:1,effects:{baseArmor:12,dexLimit:2}},
  {name:'Chemise de mailles',sourcePage:98,slot:'Armure',detail:'Armure intermédiaire.',value:1,effects:{baseArmor:13,dexLimit:2}},
  {name:'Armure d’écailles',sourcePage:98,slot:'Armure',detail:'Armure intermédiaire. Désavantage en Discrétion.',value:1,effects:{baseArmor:14,dexLimit:2}},
  {name:'Cuirasse',sourcePage:98,slot:'Armure',detail:'Armure intermédiaire.',value:1,effects:{baseArmor:14,dexLimit:2}},
  {name:'Demi-plate',sourcePage:98,slot:'Armure',detail:'Armure intermédiaire. Désavantage en Discrétion.',value:1,effects:{baseArmor:15,dexLimit:2}},
  {name:'Armure annelée',sourcePage:98,slot:'Armure',detail:'Armure lourde (broigne). Désavantage en Discrétion.',value:1,effects:{baseArmor:14,dexLimit:0}},
  {name:'Cotte de mailles',sourcePage:98,slot:'Armure',detail:'Armure lourde. Force 13 et désavantage en Discrétion.',value:1,effects:{baseArmor:16,dexLimit:0}},
  {name:'Clibanion',sourcePage:98,slot:'Armure',detail:'Armure lourde. Force 15 et désavantage en Discrétion.',value:1,effects:{baseArmor:17,dexLimit:0}},
  {name:'Armure de plaques',sourcePage:98,slot:'Armure',detail:'Armure lourde (harnois). Force 15 et désavantage en Discrétion.',value:1,effects:{baseArmor:18,dexLimit:0}},
];

const enhancementRarities=['Rare','Très rare','Légendaire'];
const enhancedArmor=mundaneArmor.flatMap(armor=>enhancementRarities.map((rarity,index):CatalogItem=>{
  const bonus=index+1;
  return {
    ...armor,name:armor.name+' +'+bonus,rarity,sourcePage:224,
    detail:armor.detail+' Bonus magique de +'+bonus+' à la CA.',
    effects:{...armor.effects,armor:bonus},
  };
}));

export const itemCatalog:CatalogItem[]=[
  ...mundaneArmor,
  {name:'Bouclier',sourcePage:98,slot:'Secondaire',detail:'Le bonus s’ajoute à la CA lorsque le bouclier est équipé.',value:1,effects:{armor:2}},
  {name:'Épée longue',slot:'Arme',detail:'1d8 tranchant · polyvalente 1d10.',value:1},
  {name:'Épée à deux mains',slot:'Arme',detail:'2d6 tranchant · à deux mains.',value:1},
  {name:'Épée courte',slot:'Arme',detail:'1d6 perforant · finesse, légère.',value:1},
  {name:'Cimeterre',slot:'Arme',detail:'1d6 tranchant · finesse, légère.',value:1},
  {name:'Dague',slot:'Arme',detail:'1d4 perforant · finesse, légère, lancer.',value:1},
  {name:'Marteau de guerre',slot:'Arme',detail:'1d8 contondant · polyvalent 1d10.',value:1},
  {name:'Masse d’armes',slot:'Arme',detail:'1d6 contondant.',value:1},
  {name:'Grande hache',slot:'Arme',detail:'1d12 tranchant · lourde et à deux mains.',value:1},
  {name:'Maillet',slot:'Arme',detail:'2d6 contondants · lourd et à deux mains.',value:1},
  {name:'Hallebarde',slot:'Arme',detail:'1d10 tranchant · allonge, lourde et à deux mains.',value:1},
  {name:'Rapière',slot:'Arme',detail:'1d8 perforant · finesse.',value:1},
  {name:'Lance',slot:'Arme',detail:'1d6 perforant · lancer, polyvalente 1d8.',value:1},
  {name:'Arc court',slot:'Arme',detail:'1d6 perforant · munitions et à deux mains.',value:1},
  {name:'Arc long',slot:'Arme',detail:'1d8 perforant · munitions, lourd et à deux mains.',value:1},
  {name:'Arbalète légère',slot:'Arme',detail:'1d8 perforant · munitions, chargement et à deux mains.',value:1},
  {name:'Épée longue +1',rarity:'Peu commune',slot:'Arme',detail:'Bonus de +1 à l’attaque. Ajouter aussi +1 aux dégâts de cette arme à table.',value:1,effects:{attack:1}},
  {name:'Anneau de protection',sourcePage:222,rarity:'Rare',slot:'Anneau',detail:'+1 à la CA et aux jets de sauvegarde. Appliquer le bonus aux sauvegardes à table.',value:1,effects:{armor:1},requiresAttunement:true},
  {name:'Potion de soins',rarity:'Commune',detail:'Rend 2d4 + 2 PV.',value:1},
  {name:'Corde',detail:'Accessoire d’aventure.',value:1},
  {name:'Torche',detail:'Source de lumière.',value:1},
  {name:'Trousse de soins',detail:'Fournitures pour stabiliser une créature.',value:1},
  ...additionalEquipment,
  ...enhancedArmor,
  {name:'Armure d’écailles de dragon',slot:'Armure',sourcePage:224,rarity:'Très rare',value:1,requiresAttunement:true,
    detail:'Armure intermédiaire. Désavantage en Discrétion. Après harmonisation, bonus de +1 à la CA. Les effets liés au dragon se gèrent à table.',effects:{baseArmor:14,dexLimit:2,armor:1,physicalArmor:true}},
  {name:'Armure d’invulnérabilité',slot:'Armure',sourcePage:225,rarity:'Légendaire',value:1,requiresAttunement:true,
    detail:'Harnois. Force 15 et désavantage en Discrétion. La résistance et l’immunité temporaire aux dégâts physiques se gèrent à table.',effects:{baseArmor:18,dexLimit:0,physicalArmor:true}},
  {name:'Armure de cuir clouté enchantée',slot:'Armure',sourcePage:225,rarity:'Rare',value:1,
    detail:'Armure légère avec un bonus de +1 à la CA. Peut changer d’apparence par une action bonus.',effects:{baseArmor:12,armor:1}},
];

export const catalogCategories=[
  'Armures légères','Armures intermédiaires','Armures lourdes',
  'Boucliers','Armes','Accessoires','Consommables','Matériel',
] as const;
export type CatalogCategory=typeof catalogCategories[number];

export function catalogCategory(item:CatalogItem):CatalogCategory{
  const explicit=catalogCategories.find(category=>category===item.category);
  if(explicit)return explicit;
  switch(item.slot){
    case 'Armure':
      if(item.effects?.dexLimit===0)return 'Armures lourdes';
      if(item.effects?.dexLimit===2)return 'Armures intermédiaires';
      return 'Armures légères';
    case 'Secondaire':return 'Boucliers';
    case 'Arme':return 'Armes';
    case undefined:return item.name.startsWith('Potion')?'Consommables':'Matériel';
    default:return 'Accessoires';
  }
}

export function equipmentStats(character:Character){
  let baseArmor=character.ac, armor=0, attack=0, dc=0;
  const contributions:{slot:EquipmentSlot;name:string;effects:EquipmentEffects;active:boolean}[]=[];
  for(const slot of equipmentSlots){
    const item=character.items.find(entry=>entry.equippedSlot===slot&&character.equipment[slot]===entry.name&&entry.value>0);
    const effects=item?.effects;
    if(!item||!effects)continue;
    const active=!item.requiresAttunement||!!item.attuned;
    contributions.push({slot,name:item.name,effects,active});
    if((active||effects.physicalArmor)&&slot==='Armure'&&effects.baseArmor!==undefined){
      const dex=mod(character.abilities.DEX);
      baseArmor=effects.dexLimit===0?effects.baseArmor:effects.baseArmor+Math.min(dex,effects.dexLimit??Infinity);
    }
    if(!active)continue;
    armor+=effects.armor??0;
    attack+=effects.attack??0;
    dc+=effects.dc??0;
  }
  const pb=proficiency(character.level);
  return {ac:baseArmor+armor,attack:pb+mod(character.abilities.FOR)+attack,dc:8+pb+mod(character.abilities.CHA)+dc,baseArmor,contributions};
}

export function assignEquipment(character:Character,index:number,slot:EquipmentSlot):Partial<Character>{
  const item=character.items[index];
  if(!item||!item.name.trim()||item.value<1)return {};
  const old=item.equippedSlot;
  const equipment={...character.equipment};
  if(old&&equipment[old]===item.name)equipment[old]='';
  equipment[slot]=item.name;
  const items=character.items.map((entry,i):Item=>i===index?{...entry,equippedSlot:slot}:entry.equippedSlot===slot?{...entry,equippedSlot:undefined}:entry);
  return {items,equipment,...(slot==='Arme'||old==='Arme'?{weapon:equipment.Arme}:{})};
}
