import {equipmentStats} from './equipment';
import React,{useEffect,useRef,useState} from 'react';
import BuildComparison from './BuildComparison';
import {type Ability,type Character,type Spec} from './rules';
import {buildsKey,buildSnapshot,parseBuilds,type Build,type SavedBuild} from './buildStorage';
const labels={Blood:'Sang',Frost:'Givre',Unholy:'Impie'};
const levels=Array.from({length:18},(_,index)=>index+3);
const paladinProgression=[
  [4,3,0,0,0,0],[5,3,0,0,0,0],[6,4,2,0,0,0],[6,4,2,0,0,0],
  [7,4,3,0,0,0],[7,4,3,0,0,0],[9,4,3,2,0,0],[9,4,3,2,0,0],
  [10,4,3,3,0,0],[10,4,3,3,0,0],[11,4,3,3,1,0],[11,4,3,3,1,0],
  [12,4,3,3,2,0],[12,4,3,3,2,0],[14,4,3,3,3,1],
  [14,4,3,3,3,1],[15,4,3,3,3,2],[15,4,3,3,3,2],
];
const suggestedSpells=[
  ['Bless','Divine Favor','Cure Wounds','Command','Shield of Faith'],
  ['Aid','Magic Weapon','Lesser Restoration'],
  ['Crusader’s Mantle','Aura of Vitality','Dispel Magic'],
  ['Death Ward','Aura of Life'],
  ['Banishing Smite','Destructive Wave'],
];
const pointCosts = [0,1,2,3,4,5,7,9];

function preset(spec:Spec,level:number,c:Character):Build{
  const [preparationLimit,...slots]=paladinProgression[level-3];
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
      feats:'Skilled (Noble) et Tough (Humain).'+(level>=4?' Niveau 4 : '+(frost?'Dual Wielder':'Great Weapon Master')+' (+1 FOR).':'')+(level>=8?' Niveau 8 : +2 FOR.':'')+(level>=12?' Niveau 12 : +2 CHA.':'')+(level>=16?' Niveau 16 : +2 CHA.':'')+(level>=19?' Niveau 19 : don épique à choisir avec le MJ.':''),
    },
    abilities:{FOR:level>=8?20:level>=4?18:17,DEX:8,CON:14,INT:8,SAG:10,CHA:16+2*Number(level>=12)+2*Number(level>=16)},
    maxhp:12+(level-1)*8+2*level,
    equipment:{...c.equipment, Armure:'Armure de plaques', Arme:weapon},
    maxSlots:slots,
    prepared:suggestedSpells.flatMap((names,index)=>slots[index]>0?names:[]).slice(0,preparationLimit),
    channelMax:level>=11?3:2,
  };
}

function load(){
  try{
    const raw=localStorage.getItem(buildsKey);
    return {builds:raw===null?[]:parseBuilds(raw),invalid:false};
  }
  catch{return {builds:[],invalid:true}}
}
export default function Forge({character,locked,onApply}:{character:Character;locked:boolean;onApply:(b:Build)=>void}){
const [spec,setSpec]=useState<Spec>(character.spec),[level,setLevel]=useState(Math.max(3,Math.min(20,character.level))),[store,setStore]=useState(load),[name,setName]=useState(''),[preview,setPreview]=useState<Build|null>(null);
const dialogRef=useRef<HTMLElement>(null);
useEffect(()=>{
  if(!preview)return;
  const dialog=dialogRef.current;
  const previous=document.activeElement;
  dialog?.querySelector('button')?.focus();
  return ()=>{if(previous instanceof HTMLElement&&previous.isConnected)previous.focus()};
},[preview]);
const [error,setError]=useState('');
const {builds:saved,invalid}=store;
const [base,setBase]=useState<Record<Ability,number>>({FOR:15,DEX:8,CON:14,INT:8,SAG:10,CHA:15});
const points=Object.values(base).reduce((total,score)=>total+pointCosts[score-8],0);
const b=preset(spec,level,character);
const currentStats=equipmentStats(character);
const candidateStats=equipmentStats({...character,...b});
const previewStats=preview?equipmentStats({...character,...preview}):null;

function previewPointBuy(){
  const {level}=character;
  setPreview({...buildSnapshot(character),abilities:{
    ...base,
    FOR:Math.min(20,base.FOR+2+Number(level>=4)+2*Number(level>=8)),
    CHA:Math.min(20,base.CHA+1+2*Number(level>=12)+2*Number(level>=16)),
  }});
}
function persist(builds:SavedBuild[]){
  if(invalid)return false;
  try{
    localStorage.setItem(buildsKey,JSON.stringify(builds));
    setStore({builds,invalid:false});
    setError('');
    return true;
  }catch{
    setError('Impossible d’enregistrer la copie de secours. La configuration active est conservée.');
    return false;
  }
}
return <section className="forge"><small>ᚱ CONFIGURATION DU PERSONNAGE</small><h2>Forge runique</h2><p>Configurations Mordrim du niveau 3 au niveau 20. Les choix de campagne restent modifiables avec le MJ.</p><div className="specs">{(Object.keys(labels) as Spec[]).map(s=><button key={s} aria-pressed={spec===s} onClick={()=>setSpec(s)}>{labels[s]}</button>)}</div><label>Niveau du preset<select value={level} onChange={event=>setLevel(Number(event.target.value))}>{levels.map(n=><option key={n} value={n}>Niveau {n}</option>)}</select></label><p>{labels[spec]} · {b.maxhp} PV max · CA {candidateStats.ac} · Attaque {candidateStats.attack>=0?'+':''}{candidateStats.attack}</p><p>Sorts suggérés : {b.prepared.join(' · ')}</p><button className="primary" onClick={()=>setPreview(b)}>Comparer le preset</button><details><summary>Point Buy</summary>
  <div className="fields">{(Object.keys(base) as Ability[]).map(ability=><label key={ability}>
    {ability}<select value={base[ability]} onChange={event=>setBase({...base,[ability]:Number(event.target.value)})}>
      {pointCosts.map((cost,index)=><option key={index} value={index+8}>{index+8} ({cost} pts)</option>)}
    </select>
  </label>)}</div>
  <p>{points} / 27 points. L’aperçu applique le bonus historique Noble (+2 FOR, +1 CHA) et la progression historique selon le niveau. Ajuste les PV maximum si nécessaire.</p>
  <button disabled={points>27} onClick={previewPointBuy}>Comparer le Point Buy</button>
</details><BuildComparison current={character} candidate={{...character,...b}} label={labels[spec]+' - niveau '+level}/><h3>Builds personnels</h3>{invalid&&<p role="alert">Les builds sauvegardés sont illisibles. Ils restent conservés dans la sauvegarde portable.</p>}{error&&<p role="alert">{error}</p>}<div className="row"><input aria-label="Nom du build" value={name} onChange={e=>setName(e.target.value)} placeholder="Nom du build"/><button disabled={invalid||!name.trim()} onClick={()=>{if(persist([...saved,{name:name.trim(),build:buildSnapshot(character)}]))setName('')}}>Enregistrer</button></div>{saved.map((s,i)=><div className="entry" key={i}><strong>{s.name}</strong><p>{labels[s.build.spec]} · Niveau {s.build.level}</p><div className="row"><button onClick={()=>setPreview(s.build)}>Comparer / charger</button><button onClick={()=>{if(confirm('Supprimer ce build enregistré ?'))persist(saved.filter((_,j)=>i!==j))}}>Supprimer</button></div></div>)}{preview&&previewStats&&<div className="shade" onClick={()=>setPreview(null)}><section ref={dialogRef} className="dialog" role="dialog" aria-modal="true" aria-labelledby="forge-preview-heading" onClick={e=>e.stopPropagation()} onKeyDown={event=>{
  if(event.key==='Escape'){event.preventDefault();setPreview(null)}
  if(event.key==='Tab'){
    const buttons=event.currentTarget.querySelectorAll('button:not(:disabled)');
    const first=buttons[0] as HTMLElement,last=buttons[buttons.length-1] as HTMLElement;
    if((event.shiftKey&&document.activeElement===first)||(!event.shiftKey&&document.activeElement===last)){
      event.preventDefault();
      (event.shiftKey?last:first).focus();
    }
  }
}}><h2 id="forge-preview-heading">Comparer la configuration</h2><p>Niveau : {character.level} → {preview.level}</p><p>Spécialisation : {labels[character.spec]} → {labels[preview.spec]}</p><p>PV max : {character.maxhp} → {preview.maxhp} · CA : {currentStats.ac} → {previewStats.ac}</p><p>FOR / DEX / CON / INT / SAG / CHA : {Object.values(character.abilities).join(' / ')} → {Object.values(preview.abilities).join(' / ')}</p>{preview.identity&&preview.identity!==character.identity&&<p>{preview.identity.background} · {preview.identity.fightingStyle}<br/>{preview.identity.feats}</p>}
<p>Attaque : {currentStats.attack} → {previewStats.attack} · DD : {currentStats.dc} → {previewStats.dc}</p>
<p>Emplacements maximum : {character.maxSlots.join(' / ')} → {preview.maxSlots.join(' / ')}</p>
<p>Arme : {character.weapon || '—'} → {preview.weapon || '—'}</p>
<p>Armure : {character.equipment.Armure || '—'} → {preview.equipment.Armure || '—'}</p>
<p>Une copie de la configuration précédente sera enregistrée. L’application conserve les ressources dépensées.</p><div className="row"><button onClick={()=>setPreview(null)}>Annuler</button><button className="primary" disabled={locked||invalid} onClick={()=>{if(persist([...saved,{name:'Avant modification · '+new Date().toLocaleString(),build:buildSnapshot(character)}])){onApply(preview);setPreview(null)}}}>Appliquer</button></div></section></div>}</section>
}
