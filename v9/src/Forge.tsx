import React,{useState} from 'react';
import BuildComparison from './BuildComparison';
import {type Ability,type Character,type Spec,mod,proficiency} from './rules';
type Level=3|6|10;
type Build=Pick<Character,'level'|'spec'|'maxhp'|'ac'|'abilities'|'weapon'|'equipment'|'maxSlots'|'prepared'|'channelMax'>&Partial<Pick<Character,'identity'>>;
const labels={Blood:'Sang',Frost:'Givre',Unholy:'Impie'};
const slotsByLevel: Record<Level, number[]> = {
  3: [3,0,0,0,0],
  6: [4,2,0,0,0],
  10: [4,3,2,0,0],
};
const preparationLimit: Record<Level, number> = {3:4,6:6,10:9};
const legacyChoices = [
  'Bless','Divine Favor','Cure Wounds','Command','Shield of Faith','Aid',
  'Magic Weapon','Lesser Restoration','Crusader’s Mantle','Aura of Vitality','Dispel Magic',
];
const pointCosts = [0,1,2,3,4,5,7,9];

function preset(spec:Spec,level:Level,c:Character):Build{
  const frost=spec==='Frost';
  const weapon=frost
    ? 'Épée courte (Vex) + cimeterre (Nick, rune Frost)'
    : 'Greatsword (Graze, rune '+spec+') ; maîtrise secondaire Maul (Topple)';
  return {
    spec, level, weapon, ac:18,
    identity:{
      ancestry:'Humain',background:'Noble (+2 FOR, +1 CHA)',faction:'Alliance',
      fightingStyle:frost?'Two-Weapon Fighting':'Great Weapon Fighting',
      skills:'Paladin : Athlétisme, Intuition. Noble : Histoire, Persuasion. Humain : Perception. Skilled : Intimidation, Investigation, Discrétion. Sauvegardes maîtrisées : SAG, CHA.',
      feats:'Skilled (Noble) et Tough (Humain).'+(level>=6?' Niveau 4 : '+(frost?'Dual Wielder':'Great Weapon Master')+' (+1 FOR).':'')+(level===10?' Niveau 8 : +2 FOR.':''),
    },
    abilities:{FOR:level===10?20:level===6?18:17,DEX:8,CON:14,INT:8,SAG:10,CHA:16},
    maxhp:12+(level-1)*8+2*level,
    equipment:{...c.equipment, Armure:'Armure de plaques', Arme:weapon},
    maxSlots:[...slotsByLevel[level]],
    prepared:legacyChoices.slice(0,preparationLimit[level]),
    channelMax:2,
  };
}

function snapshot(c:Character):Build{const {level,spec,maxhp,ac,abilities,weapon,equipment,maxSlots,prepared,channelMax,identity}=c;return {level,spec,maxhp,ac,abilities,weapon,equipment,maxSlots,prepared,channelMax,identity}}
type Saved={name:string;build:Build};
function load():Saved[]{try{const x=JSON.parse(localStorage.getItem('mordrim-builds-v1')||'[]');return Array.isArray(x)?x.filter(v=>typeof v.name==='string'&&v.build&&Array.isArray(v.build.maxSlots)):[]}catch{return []}}
export default function Forge({character,locked,onApply}:{character:Character;locked:boolean;onApply:(b:Build)=>void}){
const [spec,setSpec]=useState<Spec>(character.spec),[level,setLevel]=useState<Level>(3),[saved,setSaved]=useState(load),[name,setName]=useState(''),[preview,setPreview]=useState<Build|null>(null);
const [base,setBase]=useState<Record<Ability,number>>({FOR:15,DEX:8,CON:14,INT:8,SAG:10,CHA:15});
const points=Object.values(base).reduce((total,score)=>total+pointCosts[score-8],0);
const b=preset(spec,level,character);

function previewPointBuy(){
  const {level}=character;
  setPreview({...snapshot(character),abilities:{
    ...base,
    FOR:Math.min(20,base.FOR+2+Number(level>=4)+2*Number(level>=8)),
    CHA:Math.min(20,base.CHA+1+2*Number(level>=12)+2*Number(level>=16)),
  }});
}
function persist(v:Saved[]){setSaved(v);localStorage.setItem('mordrim-builds-v1',JSON.stringify(v))}
return <section className="forge"><small>ᚱ CONFIGURATION DU PERSONNAGE</small><h2>Forge runique</h2><p>Presets historiques de la V2. Vérifie l’armure, les dons et les règles de campagne avec le MJ avant application.</p><div className="specs">{(Object.keys(labels) as Spec[]).map(s=><button key={s} aria-pressed={spec===s} onClick={()=>setSpec(s)}>{labels[s]}</button>)}</div><div className="row">{([3,6,10] as Level[]).map(n=><button key={n} aria-pressed={level===n} onClick={()=>setLevel(n)}>Niveau {n}</button>)}</div><p>{labels[spec]} · {b.maxhp} PV max · CA {b.ac} · Attaque +{proficiency(level)+mod(b.abilities.FOR)}</p><p>Sorts suggérés : {b.prepared.join(' · ')}</p><button className="primary" onClick={()=>setPreview(b)}>Comparer le preset</button><details><summary>Point Buy</summary>
  <div className="fields">{(Object.keys(base) as Ability[]).map(ability=><label key={ability}>
    {ability}<select value={base[ability]} onChange={event=>setBase({...base,[ability]:Number(event.target.value)})}>
      {pointCosts.map((cost,index)=><option key={index} value={index+8}>{index+8} ({cost} pts)</option>)}
    </select>
  </label>)}</div>
  <p>{points} / 27 points. L’aperçu applique le bonus historique Noble (+2 FOR, +1 CHA) et la progression historique selon le niveau. Ajuste les PV maximum si nécessaire.</p>
  <button disabled={points>27} onClick={previewPointBuy}>Comparer le Point Buy</button>
</details><BuildComparison current={character} candidate={b} label={labels[spec]+' - niveau '+level}/><h3>Builds personnels</h3><div className="row"><input aria-label="Nom du build" value={name} onChange={e=>setName(e.target.value)} placeholder="Nom du build"/><button disabled={!name.trim()} onClick={()=>{persist([...saved,{name:name.trim(),build:snapshot(character)}]);setName('')}}>Enregistrer</button></div>{saved.map((s,i)=><div className="entry" key={i}><strong>{s.name}</strong><p>{labels[s.build.spec]} · Niveau {s.build.level}</p><div className="row"><button onClick={()=>setPreview(s.build)}>Comparer / charger</button><button onClick={()=>{if(confirm('Supprimer ce build enregistré ?'))persist(saved.filter((_,j)=>i!==j))}}>Supprimer</button></div></div>)}{preview&&<div className="shade" onClick={()=>setPreview(null)}><section className="dialog" role="dialog" aria-modal="true" onClick={e=>e.stopPropagation()}><h2>Comparer la configuration</h2><p>Niveau : {character.level} → {preview.level}</p><p>Spécialisation : {labels[character.spec]} → {labels[preview.spec]}</p><p>PV max : {character.maxhp} → {preview.maxhp} · CA : {character.ac} → {preview.ac}</p><p>FOR / DEX / CON / INT / SAG / CHA : {Object.values(character.abilities).join(' / ')} → {Object.values(preview.abilities).join(' / ')}</p>{preview.identity&&preview.identity!==character.identity&&<p>{preview.identity.background} · {preview.identity.fightingStyle}<br/>{preview.identity.feats}</p>}
<p>Arme : {character.weapon || '—'} → {preview.weapon || '—'}</p>
<p>Armure : {character.equipment.Armure || '—'} → {preview.equipment.Armure || '—'}</p>
<p>Une copie de la configuration précédente sera enregistrée. L’application conserve les ressources dépensées.</p><div className="row"><button onClick={()=>setPreview(null)}>Annuler</button><button className="primary" disabled={locked} onClick={()=>{persist([...saved,{name:'Avant modification · '+new Date().toLocaleString(),build:snapshot(character)}]);onApply(preview);setPreview(null)}}>Appliquer</button></div></section></div>}</section>
}
