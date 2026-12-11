import RuleHint from './RuleHint';
import {areaSpells} from './areaSpells';
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {spells,type Character} from './rules';
import {permanentlyPrepared,warcraftSpells} from './warcraftSpells';
import {meleeHitSpells,resolvedSpells,type SpellTarget} from './targetedSpells';
import type {SpellCast} from './runicCombat';
type Original={name:string;level:number;original:(string|number|boolean)[]};
const roman=['I','II','III','IV','V','VI'];
const special=new Map(warcraftSpells.map(spell=>[spell.name,spell]));
export type SpellbookView={search:string;tab:string;level:string;spread:number;compact:boolean};
export default function Spellbook({character,cast,original,openSource,openRest,favorite,initialTab,returnToCombat,bookmark}:{character:Character;cast:(s:SpellCast,slot:number,target?:SpellTarget|SpellTarget[])=>void;favorite:(name:string)=>void;openRest:()=>void;initialTab:'all'|'prepared';bookmark:{current:SpellbookView|null};returnToCombat?:()=>void;original:Original[];openSource:(page:number)=>void}){
 const saved=bookmark.current;
 const [search,setSearch]=useState(saved?.search??''),[tab,setTab]=useState(saved?.tab??initialTab),[level,setLevel]=useState(saved?.level??'all'),[spread,setSpread]=useState(saved?.spread??0),[direction,setDirection]=useState('next'),[turning,setTurning]=useState(false),[mobile,setMobile]=useState(()=>matchMedia('(max-width:700px)').matches);
 const [compact,setCompact]=useState(saved?.compact??Boolean(returnToCombat));
 const [opened,setOpened]=useState<string|null>(null);
 const listPosition=useRef(0);
 const indexRef=useRef<HTMLUListElement>(null);
 const detailHeading=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{
   if(mobile&&compact&&opened)detailHeading.current?.focus();
 },[mobile,compact,opened]);
 const [areas,setAreas]=useState<Record<string,{name:string;saved:boolean|null}[]>>({});
 const [targets,setTargets]=useState<Record<string,{name:string;saved:boolean|null;hit?:boolean;critical?:boolean}>>({});
 const [chosenSlots,setChosenSlots]=useState<Record<string,number>>({});
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null),touch=useRef<number|null>(null);
 useEffect(()=>{const q=matchMedia('(max-width:700px)'),onChange=()=>{setMobile(q.matches);setSpread(0)};q.addEventListener('change',onChange);return()=>q.removeEventListener('change',onChange)},[]);
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current)},[]);
 const entries=useMemo(()=>{
   const known=new Map(spells.map(spell=>[spell.name.toLowerCase(),spell]));
   const mapped=original.map(row=>({name:row.name,level:row.level,details:row.original,engine:known.get(row.name.toLowerCase())}));
   const names=new Set(mapped.map(spell=>spell.name.toLowerCase()));
   for(const spell of warcraftSpells){
     if(!names.has(spell.name.toLowerCase()))mapped.push({name:spell.name,level:spell.level,details:[],engine:undefined});
   }
   for(const spell of spells){
     if(!special.has(spell.name)&&!names.has(spell.name.toLowerCase()))mapped.push({name:spell.name,level:spell.level,details:[],engine:spell});
   }
   return mapped.sort((a,b)=>a.level-b.level||a.name.localeCompare(b.name));
 },[original]);
 const prepared=(name:string)=>permanentlyPrepared(name,character)||(!special.has(name)&&character.prepared.includes(name));
 const filtered=entries.filter(s=>(level==='all'||s.level===+level)&&(tab==='all'||tab==='prepared'&&prepared(s.name)||tab==='runes'&&special.has(s.name)||tab==='favorites'&&character.favoriteSpells.includes(s.name))&&(s.name+' '+s.details.join(' ')+' '+(special.get(s.name)?.summary??'')).toLowerCase().includes(search.toLowerCase()));
 const perPage=mobile?1:2,pages=Math.max(1,Math.ceil(filtered.length/perPage)),index=Math.min(spread,pages-1);
 useEffect(()=>{bookmark.current={search,tab,level,spread,compact};},[bookmark,search,tab,level,spread,compact]);
 function flip(next:number){if(next<0||next>=pages||next===index||turning)return;setDirection(next>index?'next':'prev');if(!character.motion||matchMedia('(prefers-reduced-motion: reduce)').matches){setSpread(next);return}setTurning(true);timer.current=setTimeout(()=>{setSpread(next);setTurning(false);timer.current=null},420)}
 const listMode=mobile&&compact;
 const display=listMode?filtered.filter(entry=>entry.name===opened):filtered.slice(index*perPage,index*perPage+perPage);
 function backToList(){
   setOpened(null);
   requestAnimationFrame(()=>{
     const buttons=indexRef.current?.querySelectorAll('button');
     const row=filtered.findIndex(entry=>entry.name===opened);
     buttons?.[row]?.focus({preventScroll:true});
     window.scrollTo({top:listPosition.current,behavior:'instant'});
   });
 }
 return <section className="spellbook-shell" aria-label="Grimoire interactif"><header className="book-heading"><div><small>✦ ARCHIVES DE LA LAME D’ÉBÈNE ✦</small><h2>Liber Mortis</h2><p>Grimoire de Mordrim · {entries.length} entrées</p></div><div className="row">{returnToCombat&&<button onClick={returnToCombat}>Revenir au combat</button>}<button onClick={openRest}>Préparer au Repos</button></div></header><RuleHint rule="spellSlots"/><div className="book-filters"><input aria-label="Rechercher un sort" placeholder="Rechercher un sort…" value={search} onChange={e=>{setSearch(e.target.value);setSpread(0);setOpened(null)}}/><label>Niveau<select value={level} onChange={e=>{setLevel(e.target.value);setSpread(0);setOpened(null)}}><option value="all">Tous les niveaux</option>{Array.from(new Set(entries.map(s=>s.level))).filter(Number.isFinite).sort((a,b)=>a-b).map(n=><option key={n} value={n}>{n===0?'Mineur':n}</option>)}</select></label></div><div className="book-tabs">{[['all','Tous les sorts'],['prepared','Préparés'],['runes','Runes'],['favorites','Favoris']].map(([key,title])=><button key={key} aria-pressed={tab===key} onClick={()=>{setTab(key);setSpread(0);setOpened(null)}}>{title}</button>)}</div>{mobile&&<div className="book-view-switch row">
   <button type="button" aria-pressed={!compact} onClick={()=>{setCompact(false);setOpened(null)}}>Livre</button>
   <button type="button" aria-pressed={compact} onClick={()=>{setCompact(true);setOpened(null)}}>Liste des sorts</button>
 </div>}{listMode&&!opened?<ul ref={indexRef} className="spell-index" aria-label="Sorts filtrés">
   {filtered.map(entry=><li key={entry.name}><button type="button" onClick={()=>{
     listPosition.current=window.scrollY;
     setOpened(entry.name);
   }}><strong>{entry.name}</strong><small>{entry.level===0?'Mineur':'Niveau '+entry.level}{prepared(entry.name)?' · Préparé':''}</small></button></li>)}
   {filtered.length===0&&<li>Aucun sort trouvé.</li>}
 </ul>:<>{listMode&&<button type="button" onClick={backToList}>Retour à la liste</button>}
 <div className={'book-cover '+(turning?'turning '+direction:'')} onTouchStart={e=>{touch.current=e.touches[0].clientX}} onTouchEnd={e=>{if(touch.current===null)return;const d=e.changedTouches[0].clientX-touch.current;touch.current=null;if(!listMode&&Math.abs(d)>65)flip(index+(d<0?1:-1))}}><div className="book-spread" key={index}>{display.length===0?<article className="book-leaf"><h3>Aucun sort trouvé</h3><p>Modifie la recherche ou les filtres.</p></article>:display.map((s,i)=>{
 const source=special.get(s.name), permanent=permanentlyPrepared(s.name,character);
 const slots=character.maxSlots.flatMap((maximum,i)=>maximum>0&&i+1>=s.level?[i+1]:[]);
 const slot=chosenSlots[s.name]??slots.find(n=>character.slots[n-1]>0)??slots[0]??s.level;
 const starred=character.favoriteSpells.includes(s.name);
 const manual=source&&source.name!=='Rune Strike'?{
   name:source.name,level:source.level,action:source.action==='Action bonus'?'Bonus':'Action',
   concentration:source.duration.startsWith('Concentration'),
   summary:source.name==='Vampiric Blood'?source.summary:'Confirme les conditions de lancement et applique les effets avec le MJ. '+source.summary,
 }:undefined;
 const castable=manual??s.engine;
 const area=areaSpells.has(s.name);
 const targeted=!area&&resolvedSpells.has(s.name);
 const rows=areas[s.name]??(s.name==='Bonestorm'?[]:[{name:'',saved:null}]);
 const names=rows.map(row=>row.name.trim().toLowerCase());
 const validZone=(rows.length>0||s.name==='Bonestorm')&&rows.every(row=>row.name.trim()&&row.saved!==null)&&new Set(names).size===rows.length;
 const updateZone=(updated:typeof rows)=>setAreas(previous=>({...previous,[s.name]:updated}));
 const blocked=!prepared(s.name)?'Ce sort doit être préparé pour cette configuration.':
   character.spellSlotSpent?'Un emplacement a déjà été dépensé ce tour.':
   castable&&(castable.action==='Bonus'?character.bonus:character.action)?(castable.action==='Bonus'?'Action bonus déjà utilisée.':'Action déjà utilisée.'):
   !character.slots[slot-1]?'Aucun emplacement disponible à ce niveau.':
   area&&!validZone?'Indique un nom et le jet de sauvegarde pour chaque cible.':'';
 const choice=targets[s.name]??{name:'',saved:null};
 const leeching=s.name==='Leeching Strike';
 const meleeHit=meleeHitSpells.has(s.name);
 const targetIncomplete=targeted&&(!choice.name.trim()||meleeHit&&!choice.hit||!leeching&&choice.saved===null);

 return <article className="book-leaf" key={s.name}><div className="leaf-ornament">◇ ───── ᚱ ───── ◇</div><small>ARCANE {roman[Math.max(0,Math.min(5,s.level-1))]} · {s.level===0?'Mineur':'Niveau '+s.level}</small><h3 ref={listMode?detailHeading:undefined} tabIndex={listMode?-1:undefined}>{s.name}</h3><button className="spell-favorite" aria-label={'Favori : '+s.name} aria-pressed={starred} onClick={()=>favorite(s.name)}>{starred?'★':'☆'}</button><div className="spell-sigil" aria-hidden="true">{s.engine?.concentration?'✧':special.has(s.name)?'ᚱ':'✦'}</div>{source&&<>
<p className="spell-meta">{source.school} · {source.action} · {source.range}</p>
<p>{source.duration} · Composante verbale</p><p>{source.summary}</p>{source.upcast&&<p>{source.upcast}</p>}
<button onClick={()=>openSource(source.page-1)}>Livre Warcraft, p. {source.page}</button>
</>}{s.engine&&!source&&<><p className="spell-meta">{s.engine.action}{s.engine.concentration?' · Concentration':''}</p><p>{s.engine.summary}</p></>}{!source&&s.details.length>0&&<div className="original-spell">{s.details.slice(2).filter(v=>v!==''&&v!==null).map((v,j)=><p key={j}>{String(v)}</p>)}</div>}<div className="leaf-actions"><small>{permanent?'Toujours préparé':prepared(s.name)?'Préparé':'Non préparé'}</small>{castable?<>
   <label>Emplacement<select value={slot} disabled={slots.length===0} onChange={event=>setChosenSlots({...chosenSlots,[s.name]:Number(event.target.value)})}>
     {(slots.length?slots:[s.level]).map(n=><option key={n} value={n} disabled={!character.slots[n-1]}>Niveau {n} ({character.slots[n-1]??0} disponibles)</option>)}
   </select></label>
   {targeted&&<>
     <label>Cible<input value={choice.name} onChange={event=>setTargets({...targets,[s.name]:{...choice,name:event.target.value}})}/></label>
     {meleeHit&&<><label className="check"><input type="checkbox" checked={!!choice.hit} onChange={event=>setTargets({...targets,[s.name]:{...choice,hit:event.target.checked}})}/> Confirmer la touche de mêlée</label>
     <label className="check"><input type="checkbox" disabled={!choice.hit} checked={!!choice.critical} onChange={event=>setTargets({...targets,[s.name]:{...choice,critical:event.target.checked}})}/> Coup critique</label></>}
     {!leeching&&<label>Jet de sauvegarde<select value={choice.saved===null?'':String(choice.saved)} onChange={event=>setTargets({
       ...targets,[s.name]:{...choice,saved:event.target.value===''?null:event.target.value==='true'},
     })}>
       <option value="">Résultat du jet</option><option value="true">Réussi</option><option value="false">Raté</option>
     </select></label>}
   </>}
   {area&&<fieldset className="area-targets">
     <legend>Cibles dans la zone</legend>
     {rows.map((row,index)=><div className="fields" key={index}>
       <label>Cible {index+1}<input value={row.name} onChange={event=>updateZone(rows.map((entry,i)=>i===index?{...row,name:event.target.value}:entry))}/></label>
       <label>Sauvegarde {index+1}<select value={row.saved===null?'':String(row.saved)} onChange={event=>updateZone(rows.map((entry,i)=>i===index?{...row,saved:event.target.value===''?null:event.target.value==='true'}:entry))}>
         <option value="">Résultat du jet</option><option value="true">Réussi</option><option value="false">Raté</option>
       </select></label>
       <button aria-label={'Retirer la cible '+(index+1)} onClick={()=>updateZone(rows.filter((_,i)=>i!==index))}>Retirer</button>
     </div>)}
     <button disabled={rows.length>=12} onClick={()=>updateZone([...rows,{name:'',saved:null}])}>Ajouter une cible</button>
     {new Set(names.filter(Boolean)).size<names.filter(Boolean).length&&<p role="status">Donne un nom distinct à chaque cible.</p>}
   </fieldset>}
   {(blocked||targetIncomplete)&&<p className="spell-blocked">{blocked||(meleeHit&&!choice.hit?'Indique la cible et confirme la touche.':'Indique la cible et son jet de sauvegarde.')}</p>}
   <button disabled={!!blocked||targetIncomplete}
     onClick={()=>cast(castable,slot,area?rows.map(row=>({name:row.name,saved:row.saved===true})):targeted?{...choice,saved:choice.saved===true}:undefined)}>
       {area?'Résoudre la zone':targeted?'Résoudre sur la cible':manual&&source?.name!=='Vampiric Blood'?'Consommer et résoudre avec le MJ':'Invoquer le sort'}
   </button>
 </>:<small>{source?.name==='Rune Strike'?'Lancer depuis Arsenal runique en Combat.':'Résolution manuelle selon les règles du MJ.'}</small>}</div>{!listMode&&<div className="leaf-number">{index*perPage+i+1}</div>}</article>})}{!mobile&&display.length===1&&<article className="book-leaf blank-leaf" aria-hidden="true"><span>ᛟ</span><p>Les runes gardent le silence.</p></article>}</div>{turning&&<div className="turn-sheet" aria-hidden="true"><span>ᚱ</span></div>}</div>{!listMode&&<footer className="book-controls"><button aria-label="Page précédente" disabled={index===0||turning} onClick={()=>flip(index-1)}>❮ Précédent</button><span aria-live="polite">Page {index+1} / {pages}</span><button aria-label="Page suivante" disabled={index>=pages-1||turning} onClick={()=>flip(index+1)}>Suivant ❯</button></footer>}</>}</section>
}
