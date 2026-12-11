import HealthControl from './HealthControl';
import {adjustCurrentHealth} from './vitalityRules';
import RuleHint from './RuleHint';
import {androidFiles,shareTextFile} from './androidFiles';
import {downloadJson} from './portableBackup';
import {version} from '../package.json';
import {advanceCombat,initiativeOrder,initiativePosition} from './initiativeOrder';
import {decayHitBonus,resolveAreaSpell} from './areaSpells';
import Rest from './Rest';
import {equipmentStats} from './equipment';
import React,{lazy,Suspense,useEffect,useState,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {initial,health,maxHealth,completeShortRest,longRest,roll,rollWithMode,mod,proficiency,signed,clamp,type RollMode,type Character,type Spec,type Ability} from './rules';
import './style.css';
import {permanentlyPrepared} from './warcraftSpells';
import {readCharacterImport} from './legacyCharacter';
import {characterKey,readCharacter,restoreCharacter} from './characterStorage';
const Library=lazy(()=>import('./Library'));
import Forge from './Forge';
import Profiles from './Profiles';
import CharacterDetails from './CharacterDetails';
import {changeProfile,profileKey,readLegacyProfiles,readProfiles,type Vault} from './profileStorage';
import DiceStage from './DiceStage';
import AbilityCheck from './AbilityCheck';
import Initiative from './Initiative';
import Vitality from './Vitality';
import RuneStrike,{DeathCoil} from './RuneStrike';
import {concentrationSave,endConcentration} from './concentration';
import {resolveTargetedSpell,type SpellTarget} from './targetedSpells';
import {deathCoil,runeStrike,runicPower,spendSpell,type SpellCast} from './runicCombat';
import Spellbook,{type SpellbookView} from './Spellbook';
import Biography,{OriginalChapter} from './Biography';
import catalog from './legacy-catalog.json';
import {Collection} from './Collections';
import Campaign from './Campaign';
import GameGuide from './GameGuide';
import Inventory,{type CatalogView} from './Inventory';
import DataTransfer from './DataTransfer';
import RecoveryHistory from './RecoveryHistory';
import {saveRecovery} from './automaticBackup';
import PdfExport from './PdfExport';
const pages=['Personnage','Combat','Grimoire','Inventaire','Repos','Lore','Campagne','Paramètres','Bibliothèque'] as const;
type Page=typeof pages[number];
const glyph=['ᛟ','⚔','ᚱ','◇','☾','ᛉ','✧','⚙','▤'];
import {chapters} from './lore';
function App(){
const [boot]=useState(()=>readCharacter(localStorage));
const [training,setTraining]=useState<Character|null>(null);
const [vault,setVault]=useState(()=>{
  try{return readProfiles(localStorage,boot.character)}
  catch{return null}
});
const locked=vault?.profiles.find(profile=>profile.id===vault.active)?.locked??false;
const [protectedSave,setProtectedSave]=useState(boot.protectedSave),[storageMessage,setStorageMessage]=useState('');
const [c,setC]=useState(boot.character),[page,setPage]=useState<Page>('Personnage'),[more,setMore]=useState(false),[rail,setRail]=useState(()=>localStorage.getItem('mordrim-rail')==='compact'),[chapter,setChapter]=useState(0),[die,setDie]=useState(20),[count,setCount]=useState(1),[bonus,setBonus]=useState(0),[amount,setAmount]=useState(5),[modal,setModal]=useState<{title:string;body:string;run:()=>void|Promise<void>}|null>(null),[summon,setSummon]=useState(''),[toast,setToast]=useState(''),[rolling,setRolling]=useState(false),[mode,setMode]=useState<RollMode>('normal'),[sequence,setSequence]=useState(0),[visual,setVisual]=useState({sides:20,value:1});
const [modalBusy,setModalBusy]=useState(false);
useEffect(()=>{
  if(!modal||modalBusy)return;
  const previous=document.activeElement instanceof HTMLElement?document.activeElement:null;
  function onKey(event:KeyboardEvent){
    if(event.key==='Escape'){
      setModal(null);
      return;
    }
    if(event.key!=='Tab')return;
    const dialog=document.querySelector('[data-app-dialog]');
    const controls=dialog?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)');
    if(!controls?.length)return;
    const first=controls[0],last=controls[controls.length-1];
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
  }
  window.addEventListener('keydown',onKey);
  return ()=>{
    window.removeEventListener('keydown',onKey);
    if(previous?.isConnected)previous.focus();
  };
},[modal,modalBusy]);
const [healSource,setHealSource]=useState(''),[saveResult,setSaveResult]=useState(10),[tempGrant,setTempGrant]=useState(0);
const [utherMissing,setUtherMissing]=useState(false),[libraryPage,setLibraryPage]=useState(10);
const catalogView=useRef<CatalogView|null>(null);
const spellbookView=useRef<SpellbookView|null>(null);
const combatSpellbookView=useRef<SpellbookView|null>(null);
const [combatSpellbook,setCombatSpellbook]=useState(false);
const viewScroll=useRef<Partial<Record<Page,number>>>({});
const pendingScroll=useRef(0);
const patch=(p:Partial<Character>)=>setC(o=>({...o,...p}));
const go=(next:Page,fromCombat=false)=>{
  if(page===next&&combatSpellbook===fromCombat){setMore(false);return}
  if(page==='Inventaire'||(page==='Grimoire'&&!combatSpellbook))viewScroll.current[page]=window.scrollY;
  pendingScroll.current=fromCombat?0:viewScroll.current[next]??0;
  if(fromCombat)combatSpellbookView.current=null;
  setCombatSpellbook(next==='Grimoire'&&fromCombat);
  setPage(next);
  setMore(false);
};
useEffect(()=>{window.scrollTo({top:pendingScroll.current,behavior:'instant'});},[page,combatSpellbook]);
useEffect(()=>{
  if(page==='Combat'||!c.motion||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const transition=document.querySelector('#main-content')?.animate([{opacity:0.87},{opacity:1}],{duration:130});
  return ()=>transition?.cancel();
},[page,c.motion]);
const returnToCombatFocus=useRef(false);
useEffect(()=>{
  if(page==='Combat'&&returnToCombatFocus.current){
    returnToCombatFocus.current=false;
    document.getElementById('combat-cast-shortcut')?.focus();
  }
},[page]);
function returnFromSpellbook(){
  returnToCombatFocus.current=true;
  go('Combat');
}

useEffect(()=>{
  if(protectedSave||training)return;
  try{localStorage.setItem(characterKey,JSON.stringify(c));}
  catch{setStorageMessage('La fiche n’a pas pu être enregistrée. Exporte-la avant de fermer l’application.')}
},[c,protectedSave,training]);

function saveProfiles(updated:Vault){
  try{
    localStorage.setItem(profileKey,JSON.stringify(updated));
    setVault(updated);
  }catch{setToast('Impossible d’enregistrer les profils.')}
}

function switchProfile(id:string){
  if(!vault||protectedSave||training)return;
  try{
    const updated=changeProfile(localStorage,vault,c,id);
    setVault(updated.vault);
    setC(updated.character);
    setSummon('');
    setHealSource('');
  }catch{setToast('Impossible de changer de profil.')}
}

async function importLegacyProfiles(file:File){
  if(!vault)return;
  try{
    if(file.size>5_000_000)throw new Error();
    const updated=readLegacyProfiles(await file.text(),vault);
    const count=updated.profiles.length-vault.profiles.length;
    setModal({title:'Importer le coffre V4',body:count+' profil(s) à ajouter. Le profil actif reste identique.',run:()=>saveProfiles(updated)});
  }catch{setToast('Import refusé. Vérifie le format, la taille et les archives déjà importées.')}
}

useEffect(()=>{
  if(protectedSave||training)return;
  const save=()=>{void saveRecovery(localStorage).catch(()=>{})};
  save();
  const timer=window.setInterval(save,60_000);
  const onHide=()=>{if(document.visibilityState==='hidden')save()};
  document.addEventListener('visibilitychange',onHide);
  return ()=>{
    window.clearInterval(timer);
    document.removeEventListener('visibilitychange',onHide);
  };
},[protectedSave,training]);

async function exportCharacter(){
  const filename='mordrim-'+version+'.json';
  const data=JSON.stringify(c,null,2);
  setStorageMessage('');
  try{
    if(androidFiles)await shareTextFile(data,filename);
    else downloadJson(data,filename);
  }catch{setStorageMessage('Impossible d’exporter la fiche JSON.')}
}
async function importCharacter(file:File){
  if(locked||training)return;
  try{
    if(file.size>10_000_000)throw new Error('Fichier trop volumineux.');
    const raw=await file.text();
    const {character,legacy}=readCharacterImport(raw);
    setModal({
      title:'Restaurer la fiche',
      body:'Charger la fiche de '+character.name+' ? La sauvegarde précédente sera copiée sur cet appareil.'+(legacy?' Import historique partiel : les données source sont conservées. Vérifie l’inventaire, le mouvement et les dés de vie.':''),
      run:()=>{
        try{
          restoreCharacter(localStorage,character,legacy?raw:undefined);
          setProtectedSave(false);
          setStorageMessage('');
          setC(character);
        }catch{setStorageMessage('Restauration impossible. La fiche active est conservée.')}
      },
    });
  }catch{setStorageMessage('Import refusé. Sélectionne un export JSON Mordrim compatible.')}
}
useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(''),2500);return()=>clearTimeout(t)},[toast]);
function toggleTraining(){
  if(training){
    setC(training);
    setTraining(null);
    setSummon('');
    setHealSource('');
  }else if(!protectedSave){
    setTraining(c);
    go('Combat');
  }
}
function feedback(){if(c.vibration)navigator.vibrate?.(20);if(c.sound)try{const a=new AudioContext(),o=a.createOscillator(),g=a.createGain();o.connect(g);g.connect(a.destination);o.frequency.value=440;g.gain.value=.035;o.start();o.stop(a.currentTime+.12);o.onended=()=>{void a.close()}}catch{}}
function dice(label:string,n=count,sides=die,m=bonus){const r=rollWithMode(n,sides,m,mode);setVisual({sides,value:r.dice[0]});setSequence(s=>s+1);setC(o=>({...o,rolls:[{label,...r},...o.rolls].slice(0,50)}));setRolling(true);setTimeout(()=>setRolling(false),1100);feedback()}
function cast(spell:SpellCast,slot:number,target?:SpellTarget|SpellTarget[]){
  if(!c.prepared.includes(spell.name)&&!permanentlyPrepared(spell.name,c))return;
  if(spendSpell(c,spell,slot)===c){
    setToast(c.spellSlotSpent?'Un emplacement a déjà été dépensé ce tour.':'Action ou emplacement indisponible.');
    return;
  }
  const targetSummary=Array.isArray(target)
    ? target.length+' cible(s) dans la zone. '
    : target
      ? 'Cible : '+target.name+'. '+(target.hit?(target.critical?'Touche critique. ':'Touche confirmée. '):'')+
        (spell.name==='Leeching Strike'?'':'Sauvegarde '+(target.saved?'réussie':'ratée')+'. ')
      : '';
  setModal({
    title:spell.name,
    body:targetSummary+spell.summary+' Emplacement de niveau '+slot+'.'+(spell.concentration&&c.concentration?' Remplace la concentration actuelle.':''),
    run:()=>setC(current=>Array.isArray(target)?resolveAreaSpell(current,spell,slot,target):target?resolveTargetedSpell(current,spell,slot,target):spendSpell(current,spell,slot)),
  });
}
function applyHealing(){
  if(healSource==='group'){
    setModal({
      title:'Exception de campagne',
      body:'Mordrim refuse normalement les soins du groupe. Confirme ce soin uniquement si le MJ accorde une exception.',
      run:()=>setC(o=>health(o,amount)),
    });
    return;
  }
  if(healSource==='self')setC(o=>health(o,amount));
}
const order=page==='Combat'?initiativeOrder(c):[];
const decayCurses=page==='Combat'?c.effects.filter(effect=>effect.value>0&&effect.spellEffect?.startsWith('Death and Decay / ')):[];
const turn=initiativePosition(c,order.length);
const pb=proficiency(c.level),{ac,attack,dc}=equipmentStats(c);
const last=c.rolls[0];
function art(i:number){return './lore/chapter-'+String(i+1).padStart(2,'0')+'.webp'}
function imageError(e:React.SyntheticEvent<HTMLImageElement>){e.currentTarget.hidden=true}
return <div className={'app '+(c.motion?'':'quiet')} data-spec={c.spec} data-rail={rail?'compact':'full'}><a className="skip-link" href="#main-content">Aller au contenu</a><aside className="sidebar"><div className="brand"><span>ᚱ</span><strong>EBON BLADE</strong><small>ETERNAL COMPANION · {version}</small></div><button className="rail-toggle" aria-label={rail?"Déployer le menu":"Rétracter le menu"} aria-expanded={!rail} onClick={()=>{localStorage.setItem("mordrim-rail",rail?"full":"compact");setRail(!rail)}}>{rail?"»":"«"}</button><nav>{pages.map((p,i)=><button key={p} title={p} aria-label={p} aria-current={page===p?'page':undefined} onClick={()=>go(p)}><i>{glyph[i]}</i><span className="rail-label">{p}</span></button>)}</nav><div className="sidefoot"><img src="./lore/sidebar-fortress.webp" alt=""/><span>ᛟ · ᚱ · ᛉ</span></div></aside><header className="hud"><div className="identity"><span className="crest"><img src={art(4)} alt="" onError={imageError}/></span><div><strong>{c.name}</strong><small>Niv. {c.level} · {c.spec}</small></div></div><HealthControl character={c} onApply={value=>setC(current=>adjustCurrentHealth(current,value))}/><div className="hudstat">CA <b>{ac}</b></div><div className="hudstat extra-stat">ATQ <b>{signed(attack)}</b></div><div className="hudstat extra-stat">DD <b>{dc}</b></div><div className="hudstat extra-stat">INIT <b>{signed(mod(c.abilities.DEX))}</b></div><button aria-label="Paramètres" onClick={()=>go('Paramètres')}>⚙</button></header><main id="main-content" tabIndex={-1} data-page={page}>{training&&<div className="training-banner" role="status"><strong>Mode entraînement</strong><button onClick={toggleTraining}>Quitter l’entraînement</button></div>}{protectedSave&&<p role="alert">La sauvegarde locale est illisible. Elle reste intacte. Restaure un export valide depuis les paramètres pour reprendre l’enregistrement.</p>}<div className="heading"><h1>{page==='Lore'?'Codex des souvenirs':page==='Repos'?'Le sanctuaire':page}</h1></div>
{page==='Personnage'&&<><section className="hero"><img src={art(4)} alt="Mordrim, commandant de la Lame d’ébène" onError={imageError}/><div><small>COMMANDANT DE LA LAME D’ÉBÈNE</small><h2>{c.name}</h2><p>Gardien de la Forge des Âmes</p><div className="specs">{(['Blood','Frost','Unholy'] as Spec[]).map(s=><button key={s} aria-pressed={c.spec===s} disabled={locked} onClick={()=>patch({spec:s})}>{s==='Blood'?'ᛒ Sang':s==='Frost'?'ᛁ Givre':'ᛉ Impie'}</button>)}</div><div className="stats">{[['PV',c.hp],['CA',ac],['ATQ',signed(attack)],['DD',dc],['INIT',signed(mod(c.abilities.DEX))]].map(([k,v])=><div key={k}><small>{k}</small><b>{v}</b></div>)}</div><button className="primary" onClick={()=>go('Combat')}>⚔ Entrer en combat</button><button onClick={()=>go('Repos')}>Se reposer</button></div></section><section><h2>Fiche du personnage</h2><details className="sheet-edit"><summary>Modifier la fiche</summary><fieldset disabled={locked} className="fields"><label>Nom<input value={c.name} onChange={e=>patch({name:e.target.value})}/></label><label>Niveau<input type="number" min="1" max="20" value={c.level} onChange={e=>patch({level:clamp(+e.target.value,1,20)})}/></label><label>PV maximum<input type="number" min="1" value={c.maxhp} onChange={e=>{const n=Math.max(1,+e.target.value);patch({maxhp:n,hp:Math.min(c.hp,maxHealth({...c,maxhp:n}))})}}/></label><label>Classe d’armure de base<input type="number" min="0" value={c.ac} onChange={e=>patch({ac:Math.max(0,+e.target.value)})}/></label>{Object.entries(c.abilities).map(([k,v])=><label key={k}>{k} · {signed(mod(v))}<input type="number" min="1" max="30" value={v} onChange={e=>patch({abilities:{...c.abilities,[k as Ability]:clamp(+e.target.value,1,30)}})}/></label>)}</fieldset></details></section></>}
{page==='Personnage'&&<CharacterDetails character={c} locked={locked} onChange={identity=>patch({identity})}/>}
{page==='Personnage'&&vault&&!protectedSave&&!training&&<Profiles vault={vault} character={c} onSwitch={switchProfile} onChange={saveProfiles} onLegacyImport={file=>void importLegacyProfiles(file)}/>}
{page==='Personnage'&&vault===null&&<p role="alert">Le coffre de profils est illisible. Il reste intact.</p>}
{page==='Personnage'&&!training&&<Forge key={vault?.active} character={c} locked={locked} onApply={b=>setC(o=>({...o,...b,hp:Math.min(o.hp,maxHealth({...o,maxhp:b.maxhp})),slots:b.maxSlots.map((n,i)=>Math.min(n,o.slots[i]||0)),channel:Math.min(o.channel,b.channelMax),hitDice:Math.min(o.hitDice,b.level)}))}/>}
{page==='Combat'&&<div className="columns"><section><div className="sectiontop"><h2>Tour de combat</h2><small>ROUND {c.round}</small></div><div className="turn">{(['action','bonus','reaction'] as const).map((k,i)=><button key={k} aria-pressed={c[k]} onClick={()=>patch({[k]:!c[k]})}>{c[k]?'✓':'◇'} {['Action','Bonus','Réaction'][i]}</button>)}</div><label>Déplacement restant : {c.movement} ft<input type="range" min="0" max={c.speed} step="5" value={c.movement} onChange={e=>patch({movement:+e.target.value})}/></label>{order.length>0&&<p role="status">En cours : <strong>{order[turn].name}</strong> · Ensuite : {order[(turn+1)%order.length].name}</p>}<button className="primary" onClick={()=>{setC(advanceCombat);feedback()}}>{order.length?'Tour suivant':'Nouveau tour'}</button><button onClick={()=>go('Repos')}>Se reposer</button><div className="actionbar" aria-label="Actions rapides de combat">
  <button onClick={()=>dice(c.weapon,1,20,attack)}><i aria-hidden="true">⚔</i>Attaquer</button>
  <button id="combat-cast-shortcut" onClick={()=>go('Grimoire',true)}><i aria-hidden="true">✦</i>Lancer un sort</button>
  <button onClick={()=>document.getElementById('combat-damage')?.focus()}><i aria-hidden="true">−</i>Subir des dégâts</button>
  <button onClick={()=>document.getElementById('combat-heal-source')?.focus()}><i aria-hidden="true">+</i>Se soigner</button>
</div><h3>Vitalité</h3>
<Vitality character={c} amount={amount} onAmountChange={setAmount} onChange={setC} onCorrect={()=>setModal({
  title:'Intervention du MJ',body:'Annuler le suivi de la mort et rétablir Mordrim à 1 PV ?',
  run:()=>patch({hp:1,death:initial().death}),
})}/>
<div className="combat-vitality-row"><label>Source du soin<select id="combat-heal-source" value={healSource} onChange={event=>setHealSource(event.target.value)}>
  <option value="">Choisir</option><option value="self">Soin personnel</option><option value="group">Membre du groupe</option>
</select></label>
<button disabled={!healSource||!amount||c.death.dead} onClick={applyHealing}>Appliquer le soin</button></div>
<RuleHint rule="turn"/>
<fieldset className="fields">
  <legend>{c.tempHp} PV temporaires</legend>
  <label>Nouveau total temporaire<input type="number" min="0" step="1" value={tempGrant} onChange={event=>setTempGrant(Math.max(0,Math.floor(+event.target.value)))}/></label>
  <button onClick={()=>setModal({title:'Points de vie temporaires',body:'Remplacer le total de '+c.tempHp+' par '+tempGrant+' PV temporaires ?',run:()=>patch({tempHp:tempGrant})})}>Remplacer les PV temporaires</button>
</fieldset>
<p>Concentration : {c.concentration||'Aucune'}</p>{c.concentration&&<button onClick={()=>setC(endConcentration)}>Terminer la concentration</button>}
{c.concentrationChecks.length>0&&<div className="entry">
  <p>Sauvegarde de Constitution ? DD {c.concentrationChecks[0]} ({c.concentrationChecks.length} en attente)</p>
  <label>Résultat du jet<input type="number" value={saveResult} onChange={event=>setSaveResult(+event.target.value)}/></label>
  <button onClick={()=>setC(character=>concentrationSave(character,saveResult))}>Appliquer la sauvegarde</button>
</div>}<h3>Ressources runiques</h3><div className="rune-bank">{Array.from({length:Math.min(12,c.channelMax)},(_,i)=><button key={i} aria-label={'Rune '+(i+1)} aria-pressed={i<c.channel} onClick={()=>patch({channel:i<c.channel?i:i+1})}>ᚱ</button>)}</div><div className="row"><button onClick={()=>patch({channel:Math.max(0,c.channel-1)})}>Dépenser</button><button onClick={()=>patch({channel:Math.min(c.channelMax,c.channel+1)})}>Restaurer</button></div><h3>Arsenal runique</h3><RuneStrike character={c} onConfirm={source=>{setC(runeStrike(c,source));feedback()}} onPower={damage=>{setC(runicPower(c,damage));feedback()}}/><DeathCoil character={c} onConfirm={(count,target)=>{setC(deathCoil(c,count,target));feedback()}}/></section><section><h2>Dés runiques</h2><DiceStage sides={visual.sides} value={visual.value} sequence={sequence} material={c.diceMaterial} motion={c.motion}/><div className="dice-total">{last?.total??'ᚱ'}</div><div className="fields"><label>Matériau<select value={c.diceMaterial} onChange={e=>patch({diceMaterial:e.target.value})}>{['Auréombre','Blood','Frost','Unholy','Main d’argent','Obsidienne'].map(s=><option key={s}>{s}</option>)}</select></label><label>Mode<select value={mode} onChange={e=>setMode(e.target.value as RollMode)}><option value="normal">Normal</option><option value="adv">Avantage (1d20)</option><option value="dis">Désavantage (1d20)</option></select></label></div><p className="center" role="status">{last?last.label+' : '+last.dice.join(' + ')+' '+signed(last.modifier):'Prêt à lancer'}</p><div className="dicebar">{[4,6,8,10,12,20,100].map(d=><button key={d} aria-pressed={d===die} onClick={()=>setDie(d)}>d{d}</button>)}</div><div className="fields"><label>Nombre<input type="number" min="1" max="100" value={count} onChange={e=>setCount(clamp(+e.target.value,1,100))}/></label><label>Modificateur<input type="number" value={bonus} onChange={e=>setBonus(+e.target.value)}/></label></div><button className="primary" disabled={rolling} onClick={()=>dice('Jet manuel')}>Lancer {count}d{die}</button><AbilityCheck character={c} onRoll={(label,bonus)=>dice(label,1,20,bonus)}/><h3>Historique</h3>{c.rolls.slice(0,6).map((r,i)=><p key={i} className="log">{r.label}<b>{r.total}</b></p>)}</section><section><h2>Invocations</h2><div className="row"><input placeholder="Nom" value={summon} onChange={e=>setSummon(e.target.value)}/><button onClick={()=>{if(summon.trim()){patch({summons:[...c.summons,{name:summon,hp:10,max:10,ac:10}]});setSummon('')}}}>Ajouter</button></div>{c.summons.map((s,i)=><div className="entry" key={i}><strong>{s.name}</strong><div className="fields">{(['hp','max','ac'] as const).map(k=><label key={k}>{k==='hp'?'PV':k==='max'?'PV max':'CA'}<input type="number" min="0" value={s[k]} onChange={e=>patch({summons:c.summons.map((x,j)=>i===j?{...x,[k]:Math.max(0,+e.target.value)}:x)})}/></label>)}</div><button onClick={()=>patch({summons:c.summons.filter((_,j)=>i!==j)})}>Retirer</button></div>)}</section><Collection title="Effets actifs" entries={c.effects} onChange={effects=>patch({effects})} numeric="Tours restants"/>{decayCurses.length>0&&<section><h2>Cibles maudites</h2><p>Ajoute le dé nécrotique après une attaque de Mordrim qui a infligé des dégâts à la cible.</p><div className="row">{decayCurses.map(curse=><button key={curse.spellEffect} onClick={()=>setModal({title:'Attaque sur une cible maudite',body:'Confirmer que l’attaque a infligé des dégâts ? '+curse.name,run:()=>setC(current=>decayHitBonus(current,curse.spellEffect!))})}>{curse.name}</button>)}</div></section>}{c.combatLog.length>0&&<section><h2>Résolutions de combat</h2>{c.combatLog.slice(0,8).map((event,index)=><p key={index}><small>Tour {event.round}</small> {event.text}</p>)}</section>}<Initiative character={c} onChange={fighters=>patch({fighters,initiativeCursor:0})}/></div>}
{page==='Repos'&&<Rest character={c} original={catalog}
  spendHitDie={()=>setModal({title:'Repos court',body:'Dépenser un dé de vie si disponible ?',run:()=>{if(c.hitDice>0){const r=roll(1,10,mod(c.abilities.CON));setC(o=>{const rested=health(o,Math.max(0,r.total));return {...rested,hitDice:o.hitDice-1,rolls:[{label:'Dé de vie',...r},...rested.rolls]}})}}})}
  shortRest={()=>setModal({title:'Repos court',body:'Confirmer la fin du repos court et récupérer une utilisation du Conduit divin ?',run:()=>setC(completeShortRest)})}
  longRest={()=>setModal({title:'Repos long',body:c.hp===0?'À 0 PV, confirmer uniquement avec autorisation du MJ.':'Restaurer les ressources du personnage ?',run:()=>setC(longRest)})}
  prepare={(name,checked)=>setC(o=>({...o,prepared:checked?[...new Set([...o.prepared,name])]:o.prepared.filter(n=>n!==name)}))} openSpellbook={()=>go('Grimoire')}/>}
{page==='Grimoire'&&<><details className="entry spell-slots"><summary>Ajuster les emplacements de sorts</summary><div className="stats">{c.maxSlots.map((n,i)=><div key={i}><small>NIVEAU {i+1}</small><b>{c.slots[i]} / {n}</b><button aria-label={'Dépenser emplacement '+(i+1)} disabled={!c.slots[i]} onClick={()=>patch({slots:c.slots.map((v,j)=>i===j?Math.max(0,v-1):v)})}>−</button><button aria-label={'Restaurer emplacement '+(i+1)} disabled={c.slots[i]>=n} onClick={()=>patch({slots:c.slots.map((v,j)=>i===j?Math.min(n,v+1):v)})}>+</button></div>)}</div></details><Spellbook key={String(combatSpellbook)} bookmark={combatSpellbook?combatSpellbookView:spellbookView} initialTab={combatSpellbook?'prepared':'all'} returnToCombat={combatSpellbook?returnFromSpellbook:undefined} character={c} original={catalog} favorite={name=>setC(o=>({...o,favoriteSpells:o.favoriteSpells.includes(name)?o.favoriteSpells.filter(favorite=>favorite!==name):[...o.favoriteSpells,name]}))} openSource={n=>{setLibraryPage(n);go('Bibliothèque')}} openRest={()=>go('Repos')} cast={cast}/></>}
{page==='Grimoire'&&<Collection title="Capacités personnalisées" entries={c.abilitiesCustom} onChange={abilitiesCustom=>patch({abilitiesCustom})} numeric="Charges"/>}
{page==='Campagne'&&<><Campaign character={c} onChange={patch} confirmDelete={(title,run)=>setModal({title:'Supprimer la chronique',body:title,run})}/><GameGuide character={c} onChange={sessionZero=>patch({sessionZero})} openLibrary={()=>go('Bibliothèque')}/></>}
{page==='Inventaire'&&<Inventory catalogView={catalogView} character={c} locked={locked} onChange={patch}/>}
{page==='Lore'&&<><div className="codex"><nav aria-label="Chapitres"><h2 className="codex-title"><span aria-hidden="true">✦</span> Codex des souvenirs</h2>{chapters.map(([t],i)=><button key={t} aria-current={i===chapter?'page':undefined} onClick={()=>setChapter(i)}><img src={art(i)} alt="" onError={imageError}/><span><strong>{['I','II','III','IV','V','VI','VII','VIII'][i]} · {t}</strong><small>{chapters[i][2]}</small></span></button>)}</nav><article key={chapter}><img className="chapter" src={chapter===0&&!utherMissing?'./lore/uther.webp':art(chapter)} alt={chapter===0&&!utherMissing?'Mordrim et Uther avant leur mort':chapters[chapter][0]} onError={event=>{
  if(chapter===0&&!utherMissing)setUtherMissing(true);else imageError(event);
}}/><div className="chapterbody"><small>CHAPITRE {String(chapter+1).padStart(2,'0')} / {chapters.length} · {chapters[chapter][2]}</small><h2>{chapters[chapter][0]}</h2><div className="runes">ᚱ ─── ◇ ─── ᛟ</div><OriginalChapter index={chapter}/><div className="memory-note"><strong>✧ Souvenirs du gardien</strong><span>Les détails encore inconnus sont réservés aux révélations du maître du jeu.</span></div>{chapter===0&&utherMissing&&<p>Illustration du souvenir d’Uther indisponible.</p>}<div className="row chapter-controls"><button disabled={chapter===0} onClick={()=>setChapter(i=>i-1)}>← Précédent</button><button disabled={chapter===7} onClick={()=>setChapter(i=>i+1)}>Suivant →</button></div><div className="filmstrip" aria-label="Galerie des souvenirs">{chapters.map(([t],i)=><button key={t} aria-pressed={i===chapter} aria-label={'Souvenir : '+t} onClick={()=>setChapter(i)}><img src={art(i)} alt="" onError={imageError}/><small>{String(i+1).padStart(2,'0')}</small></button>)}</div></div></article></div><Biography relicName={c.relicName||'Auréombre, le Vœu Éternel'} onRelicName={relicName=>patch({relicName})}/></>}
{page==='Paramètres'&&<nav className="section-links" aria-label="Rubriques des paramètres"><a href="#settings-preferences">Préférences</a><a href="#settings-transfer">Sauvegardes et transfert</a><a href="#settings-tools">Outils de campagne</a></nav>}
{page==='Paramètres'&&<><section id="settings-preferences" tabIndex={-1}><h2>Préférences</h2><p className="app-version"><small>Version {version}</small></p>{(['motion','sound','vibration'] as const).map((k,i)=><label className="check" key={k}><input type="checkbox" checked={c[k]} onChange={e=>patch({[k]:e.target.checked})}/>{['Animations','Sons','Vibrations'][i]}</label>)}</section><section id="settings-tools" tabIndex={-1}><h2>Outils de campagne</h2><button disabled={protectedSave||!!training} onClick={toggleTraining}>Démarrer l’entraînement</button><h3>Ressources manuelles</h3><label>Charges runiques maximales<input type="number" min="0" max="12" value={c.channelMax} onChange={e=>{const n=clamp(+e.target.value,0,12);patch({channelMax:n,channel:Math.min(n,c.channel)})}}/></label><div className="fields">{c.maxSlots.map((n,i)=><label key={i}>Emplacements niv. {i+1}<input type="number" min="0" value={n} onChange={e=>{const v=Math.max(0,+e.target.value);patch({maxSlots:c.maxSlots.map((x,j)=>i===j?v:x),slots:c.slots.map((x,j)=>i===j?Math.min(x,v):x)})}}/></label>)}</div><button disabled={!!training} onClick={()=>void exportCharacter()}>Exporter la fiche</button><PdfExport character={c} disabled={!!training}/><label>Importer une fiche JSON<input type="file" accept=".json,application/json" disabled={locked||!!training} onChange={event=>{
  const file=event.currentTarget.files?.[0];
  event.currentTarget.value='';
  if(file)void importCharacter(file);
}}/></label><p role="status">{storageMessage}</p><button disabled={protectedSave||locked||!!training} onClick={()=>setModal({title:'Nouvelle fiche',body:'Réinitialiser les données de cette version uniquement ?',run:()=>setC(initial())})}>Réinitialiser la fiche</button><p>Import des fiches React V11/V12 et transfert partiel des fiches historiques V2.</p></section></>}
{page==='Paramètres'&&<DataTransfer disabled={locked||!!training} confirmRestore={(description,run)=>setModal({title:'Restaurer la sauvegarde portable',body:description+' Les fiches, builds et profils actuels seront remplacés après création d’une copie de secours.',run})}/>}
{page==='Paramètres'&&<RecoveryHistory disabled={locked||!!training} confirmRestore={run=>setModal({title:'Restaurer une copie automatique',body:'La fiche actuelle sera conservée dans une copie locale avant restauration.',run})}/>}
{page==='Bibliothèque'&&<Suspense fallback={<p role="status">Ouverture de la bibliothèque…</p>}><Library initialPage={libraryPage}/></Suspense>}</main><nav className="bottom" aria-label="Navigation principale">{[0,1,2,3,6].map(i=><button key={i} aria-current={page===pages[i]?'page':undefined} onClick={()=>go(pages[i])}><i aria-hidden="true">{glyph[i]}</i>{pages[i]}</button>)}<button onClick={()=>setMore(!more)} aria-expanded={more} aria-controls="mobile-additional-navigation"><i aria-hidden="true">☰</i>Plus</button></nav>{more&&<nav id="mobile-additional-navigation" aria-label="Autres rubriques" className="more">{[4,5,7,8].map(i=><button key={i} aria-current={page===pages[i]?'page':undefined} onClick={()=>go(pages[i])}><i aria-hidden="true">{glyph[i]}</i> {pages[i]}</button>)}</nav>}{modal&&<div className="shade" onClick={()=>{if(!modalBusy)setModal(null)}}><section data-app-dialog role="dialog" aria-modal="true" aria-labelledby="modal-heading" className="dialog" onClick={e=>e.stopPropagation()}><small>ᚱ EBON BLADE</small><h2 id="modal-heading">{modal.title}</h2><p>{modal.body}</p><div className="row"><button autoFocus disabled={modalBusy} onClick={()=>setModal(null)}>Annuler</button><button className="primary" disabled={modalBusy} onClick={async()=>{
  setModalBusy(true);
  try{await modal.run();setModal(null);feedback()}
  finally{setModalBusy(false)}
}}>Confirmer</button></div></section></div>}{toast&&<div role="status" className="toast">{toast}</div>}</div>}
createRoot(document.getElementById('root')!).render(<App/>);
